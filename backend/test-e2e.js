/**
 * End-to-end exercise of the Postgres backend.
 * Looks specifically for the failure modes a missing `await` produces:
 * Promises leaking into JSON, counts arriving as strings, nulls where rows
 * were expected.
 */
const BASE = 'http://localhost:3000';
const { io } = require('socket.io-client');

let pass = 0, fail = 0;
const problems = [];

function check(name, cond, detail) {
  if (cond) { pass++; console.log('  PASS  ' + name); }
  else { fail++; problems.push(name + (detail ? ' -> ' + detail : '')); console.log('  FAIL  ' + name + (detail ? '  ' + detail : '')); }
}

// A serialised Promise becomes {} ; that is the tell-tale of a missing await.
function looksLikePromise(v) {
  return v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0;
}

async function api(method, path, { token, body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  let json = null;
  try { json = await res.json(); } catch (e) { /* no body */ }
  return { status: res.status, json };
}

const stamp = Date.now();
const A = { email: `a${stamp}@t.local`, username: `alice${stamp}`, password: 'testpass123' };
const B = { email: `b${stamp}@t.local`, username: `bob${stamp}`, password: 'testpass123' };
const C = { email: `c${stamp}@t.local`, username: `carol${stamp}`, password: 'testpass123' };

(async () => {
  console.log('\n-- auth --');
  const rA = await api('POST', '/api/auth/register', { body: A });
  check('register A -> 201', rA.status === 201, 'status ' + rA.status);
  check('register A returns numeric id', typeof rA.json?.user?.id === 'number', JSON.stringify(rA.json?.user?.id));
  check('register A created_at is ISO Z', /^\d{4}-\d{2}-\d{2}T.*Z$/.test(rA.json?.user?.created_at || ''), rA.json?.user?.created_at);
  const tokenA = rA.json?.token;

  const rB = await api('POST', '/api/auth/register', { body: B });
  const tokenB = rB.json?.token;
  const rC = await api('POST', '/api/auth/register', { body: C });
  const tokenC = rC.json?.token;
  check('register B and C', !!tokenB && !!tokenC);

  const dup = await api('POST', '/api/auth/register', { body: A });
  check('duplicate register rejected', dup.status >= 400, 'status ' + dup.status);

  const login = await api('POST', '/api/auth/login', { body: { email: A.email, password: A.password } });
  check('login by email -> 200', login.status === 200, 'status ' + login.status);
  const loginU = await api('POST', '/api/auth/login', { body: { email: A.username, password: A.password } });
  check('login by username -> 200', loginU.status === 200, 'status ' + loginU.status);
  const badLogin = await api('POST', '/api/auth/login', { body: { email: A.email, password: 'wrong' } });
  check('wrong password rejected', badLogin.status >= 400, 'status ' + badLogin.status);

  const me = await api('GET', '/api/auth/me', { token: tokenA });
  check('auth/me -> 200', me.status === 200, 'status ' + me.status);
  check('auth/me not a bare Promise', !looksLikePromise(me.json?.user));

  console.log('\n-- user search (ILIKE case-insensitivity) --');
  const s1 = await api('GET', `/api/users/search?username=${B.username}`, { token: tokenA });
  check('search exact -> finds B', (s1.json?.users || []).some(u => u.username === B.username), JSON.stringify(s1.json).slice(0, 160));
  const s2 = await api('GET', `/api/users/search?username=${B.username.toUpperCase()}`, { token: tokenA });
  check('search UPPERCASE still finds B (ILIKE)', (s2.json?.users || []).some(u => u.username === B.username), JSON.stringify(s2.json).slice(0, 160));

  console.log('\n-- private chat --');
  const chat = await api('POST', '/api/chats/private', { token: tokenA, body: { username: B.username } });
  check('create private chat -> 2xx', chat.status < 400, 'status ' + chat.status);
  const chatId = chat.json?.chat?.id;
  check('chat id is numeric', typeof chatId === 'number', String(chatId));
  check('is_group is boolean false', chat.json?.chat?.is_group === false, String(chat.json?.chat?.is_group));
  check('created_at is ISO Z', /Z$/.test(chat.json?.chat?.created_at || ''), chat.json?.chat?.created_at);
  check('members is a populated array', Array.isArray(chat.json?.chat?.members) && chat.json.chat.members.length === 2, JSON.stringify(chat.json?.chat?.members));

  const again = await api('POST', '/api/chats/private', { token: tokenA, body: { username: B.username } });
  check('re-creating returns the same chat', again.json?.chat?.id === chatId, String(again.json?.chat?.id));

  console.log('\n-- messaging over socket --');
  const sockA = io(BASE, { auth: { token: tokenA }, transports: ['websocket'] });
  const sockB = io(BASE, { auth: { token: tokenB }, transports: ['websocket'] });
  const received = [];
  await new Promise((resolve, reject) => {
    let ready = 0;
    const t = setTimeout(() => reject(new Error('socket timeout')), 15000);
    const onReady = () => { if (++ready === 2) { clearTimeout(t); resolve(); } };
    sockA.on('connect', () => sockA.emit('join_chat', { chatId }));
    sockB.on('connect', () => sockB.emit('join_chat', { chatId }));
    sockA.on('joined_chat', onReady);
    sockB.on('joined_chat', onReady);
    sockA.on('connect_error', reject);
    sockB.on('connect_error', reject);
  });
  check('both sockets authenticated and joined', true);

  sockB.on('receive_message', (m) => received.push(m));
  sockA.emit('send_message', { chatId, content: 'hello from A' });
  await new Promise(r => setTimeout(r, 2500));
  check('B received A\'s message', received.some(m => m.content === 'hello from A'), JSON.stringify(received).slice(0, 200));
  const got = received.find(m => m.content === 'hello from A');
  check('broadcast timestamp is ISO Z', /Z$/.test(got?.timestamp || ''), got?.timestamp);
  check('broadcast sender is populated', typeof got?.sender?.username === 'string', JSON.stringify(got?.sender));

  console.log('\n-- history and counts --');
  // unread must be checked BEFORE GET /messages, which marks the chat read
  const preRead = await api('GET', '/api/chats', { token: tokenB });
  const pre = (preRead.json?.chats || [])[0];
  check('unread_count is a NUMBER not a string', typeof pre?.unread_count === 'number', JSON.stringify(pre?.unread_count) + ' (' + typeof pre?.unread_count + ')');
  check('unread_count is 1 for B before reading', pre?.unread_count === 1, String(pre?.unread_count));

  const msgs = await api('GET', `/api/messages/${chatId}`, { token: tokenB });
  check('get messages -> 200', msgs.status === 200, 'status ' + msgs.status);
  check('history contains the message', (msgs.json?.messages || []).some(m => m.content === 'hello from A'), JSON.stringify(msgs.json).slice(0, 200));
  const hm = (msgs.json?.messages || [])[0];
  check('history timestamp is ISO Z (not naive)', /^\d{4}-\d{2}-\d{2}T.*Z$/.test(hm?.timestamp || ''), hm?.timestamp);

  const chatsB = await api('GET', '/api/chats', { token: tokenB });
  check('get chats -> 200', chatsB.status === 200, 'status ' + chatsB.status);
  const cb = (chatsB.json?.chats || [])[0];
  check('chat list is enriched, not Promises', !looksLikePromise(cb), JSON.stringify(cb).slice(0, 120));
  check('unread_count is 0 after GET /messages marked it read', cb?.unread_count === 0, String(cb?.unread_count));
  check('last_message populated', typeof cb?.last_message?.content === 'string', JSON.stringify(cb?.last_message));
  check('other_participant populated', typeof cb?.other_participant?.username === 'string', JSON.stringify(cb?.other_participant));

  const read = await api('POST', `/api/messages/${chatId}/read`, { token: tokenB });
  check('mark as read -> 2xx', read.status < 400, 'status ' + read.status);
  const chatsB2 = await api('GET', '/api/chats', { token: tokenB });
  check('unread_count back to 0 after read', (chatsB2.json?.chats || [])[0]?.unread_count === 0, String((chatsB2.json?.chats || [])[0]?.unread_count));

  console.log('\n-- groups --');
  const grp = await api('POST', '/api/chats/group', { token: tokenA, body: { name: 'Test Group', usernames: [B.username] } });
  check('create group -> 2xx', grp.status < 400, 'status ' + grp.status + ' ' + JSON.stringify(grp.json).slice(0, 160));
  const gid = grp.json?.chat?.id;
  check('group has 2 members', (grp.json?.chat?.members || []).length === 2, JSON.stringify(grp.json?.chat?.members));
  check('added_users recorded', (grp.json?.added_users || []).includes(B.username), JSON.stringify(grp.json?.added_users));

  const add = await api('POST', `/api/chats/${gid}/add-user`, { token: tokenA, body: { username: C.username } });
  check('admin can add user -> 2xx', add.status < 400, 'status ' + add.status + ' ' + JSON.stringify(add.json).slice(0, 160));
  check('group now has 3 members', add.json?.member_count === 3, JSON.stringify(add.json).slice(0, 200));

  const addByNonAdmin = await api('POST', `/api/chats/${gid}/add-user`, { token: tokenB, body: { username: A.username } });
  check('non-admin blocked from adding (getAdminCount/isUserAdmin work)', addByNonAdmin.status >= 400, 'status ' + addByNonAdmin.status);

  const rename = await api('PUT', `/api/chats/${gid}/rename`, { token: tokenA, body: { name: 'Renamed Group' } });
  check('rename group -> 2xx', rename.status < 400, 'status ' + rename.status + ' ' + JSON.stringify(rename.json).slice(0, 160));

  const remove = await api('POST', `/api/chats/${gid}/remove-user`, { token: tokenA, body: { username: C.username } });
  check('remove user -> 2xx', remove.status < 400, 'status ' + remove.status + ' ' + JSON.stringify(remove.json).slice(0, 160));

  const leave = await api('POST', `/api/chats/${gid}/leave`, { token: tokenB });
  check('leave group -> 2xx', leave.status < 400, 'status ' + leave.status + ' ' + JSON.stringify(leave.json).slice(0, 160));

  console.log('\n-- online status --');
  const st = await api('GET', `/api/users/online-status?userIds=${rA.json.user.id},${rB.json.user.id}`, { token: tokenA });
  check('online-status -> 200', st.status === 200, 'status ' + st.status);
  check('statuses is a resolved array (Promise.all)', Array.isArray(st.json?.statuses) && st.json.statuses.length === 2, JSON.stringify(st.json).slice(0, 200));
  check('statuses entries not empty objects', !(st.json?.statuses || []).some(looksLikePromise), JSON.stringify(st.json?.statuses || null).slice(0, 200));

  sockA.close(); sockB.close();

  console.log('\n================ RESULT ================');
  console.log('passed: ' + pass + '   failed: ' + fail);
  if (problems.length) {
    console.log('\nFAILURES:');
    problems.forEach(p => console.log('  - ' + p));
  }
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('\nHARNESS ERROR:', e.message); process.exit(2); });
