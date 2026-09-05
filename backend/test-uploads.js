/**
 * Exercises the three upload endpoints against real object storage,
 * then fetches each returned URL back to prove the media is actually served.
 */
const BASE = 'http://localhost:3000';
let pass = 0, fail = 0;
const problems = [];

function check(name, cond, detail) {
  if (cond) { pass++; console.log('  PASS  ' + name); }
  else { fail++; problems.push(name); console.log('  FAIL  ' + name + (detail ? '  ' + detail : '')); }
}

// 1x1 transparent PNG
const PNG_HEX =
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489' +
  '0000000a49444154789c6360000002000100ffff0300000600055 7bfabd4'.replace(/ /g, '') +
  '0000000049454e44ae426082';
const PNG = Buffer.from(PNG_HEX, 'hex');

// Content of the video/audio files does not need to be a valid stream --
// storage keeps bytes. The filters accept by extension or mimetype.
const FAKE_VIDEO = Buffer.alloc(2048, 7);
const FAKE_AUDIO = Buffer.alloc(1024, 3);

async function register() {
  const stamp = Date.now();
  const res = await fetch(BASE + '/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `up${stamp}@t.local`,
      username: `up${stamp}`,
      password: 'testpass123'
    })
  });
  const json = await res.json();
  return json.token;
}

async function upload(token, endpoint, field, filename, buffer, type) {
  const form = new FormData();
  form.append(field, new Blob([buffer], { type }), filename);
  const res = await fetch(BASE + endpoint, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token },
    body: form
  });
  let json = null;
  try { json = await res.json(); } catch (e) { /* ignore */ }
  return { status: res.status, json };
}

(async () => {
  const token = await register();
  check('registered a user for the upload test', !!token);

  const cases = [
    ['image', '/api/upload/image', 'image', 'test.png', PNG, 'image/png'],
    ['video', '/api/upload/video', 'video', 'test.mp4', FAKE_VIDEO, 'video/mp4'],
    ['audio', '/api/upload/audio', 'audio', 'test.webm', FAKE_AUDIO, 'audio/webm']
  ];

  for (const [label, endpoint, field, filename, buffer, type] of cases) {
    console.log('\n-- ' + label + ' --');
    const r = await upload(token, endpoint, field, filename, buffer, type);
    check(label + ' upload -> 200', r.status === 200, 'status ' + r.status + ' ' + JSON.stringify(r.json));
    const url = r.json?.url;
    check(label + ' returns an absolute URL', typeof url === 'string' && url.startsWith('http'), String(url));
    check(label + ' URL points at supabase storage', /supabase\.co\/storage\//.test(url || ''), String(url));
    check(label + ' filename prefixed "' + label + '-"', (r.json?.filename || '').startsWith(label + '-'), r.json?.filename);

    if (url && url.startsWith('http')) {
      const got = await fetch(url);
      check(label + ' is publicly fetchable', got.status === 200, 'status ' + got.status);
      const bytes = Buffer.from(await got.arrayBuffer());
      check(label + ' round-trips byte-identical', bytes.length === buffer.length && bytes.equals(buffer),
            'sent ' + buffer.length + ' got ' + bytes.length);
      check(label + ' served with correct content-type', (got.headers.get('content-type') || '').includes(type.split('/')[1]),
            got.headers.get('content-type'));
    }
  }

  console.log('\n-- rejection still works --');
  const bad = await upload(token, '/api/upload/image', 'image', 'evil.exe', Buffer.alloc(16), 'application/x-msdownload');
  check('non-image rejected by filter', bad.status >= 400, 'status ' + bad.status);

  console.log('\n-- old static route is gone --');
  const stale = await fetch(BASE + '/uploads/anything.png');
  check('/uploads no longer served by the app', stale.status === 404, 'status ' + stale.status);

  console.log('\n================ RESULT ================');
  console.log('passed: ' + pass + '   failed: ' + fail);
  if (problems.length) { console.log('\nFAILURES:'); problems.forEach(p => console.log('  - ' + p)); }
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('\nHARNESS ERROR:', e); process.exit(2); });
