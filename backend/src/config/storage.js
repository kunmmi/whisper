/**
 * Object storage configuration
 *
 * Uploaded media goes to Supabase Storage rather than the local filesystem.
 * A container's disk is wiped on every redeploy, so anything written there is
 * lost -- and requiring a persistent volume is what forced the app onto paid
 * hosting in the first place.
 *
 * The bucket is public: these URLs are embedded directly in chat messages and
 * loaded by <img>/<video> tags, exactly as the old /uploads static route was.
 */

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
const BUCKET = process.env.SUPABASE_BUCKET || 'media';

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error(
    'SUPABASE_URL and SUPABASE_SERVICE_KEY must be set.\n' +
    'Find both under Project Settings -> API in the Supabase dashboard.\n' +
    'Use the service_role key, not the anon key -- uploads are server-side.'
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: { persistSession: false }
});

/**
 * Create the media bucket if it does not exist yet, so a fresh project works
 * without any dashboard setup.
 */
async function ensureBucket() {
  const { data, error } = await supabase.storage.getBucket(BUCKET);

  if (data && !error) {
    console.log(`Storage bucket "${BUCKET}" ready`);
    return;
  }

  const { error: createError } = await supabase.storage.createBucket(BUCKET, {
    public: true
  });

  if (createError) {
    throw new Error(`Could not create storage bucket "${BUCKET}": ${createError.message}`);
  }

  console.log(`Storage bucket "${BUCKET}" created`);
}

/**
 * Upload a buffer and return its public URL.
 *
 * @param {Buffer} buffer - File contents
 * @param {string} filename - Object name within the bucket
 * @param {string} contentType - MIME type, so the browser renders rather than downloads
 * @returns {Promise<string>} Public URL
 */
async function uploadFile(buffer, filename, contentType) {
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filename, buffer, {
      contentType: contentType || 'application/octet-stream',
      upsert: false
    });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(filename);
  return data.publicUrl;
}

module.exports = { supabase, ensureBucket, uploadFile, BUCKET };
