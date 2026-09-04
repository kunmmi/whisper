/**
 * Storage configuration
 *
 * Uploaded media is written to disk. On a container platform the app
 * directory is ephemeral and wiped on every redeploy, so in production this
 * must point at a mounted volume -- otherwise every image, video and voice
 * note is lost on the next deploy.
 *
 * Set UPLOAD_DIR to the volume mount (e.g. /data/uploads). Left unset, it
 * falls back to backend/uploads, which is the right default for local work.
 */

const path = require('path');
const fs = require('fs');

const uploadsDir = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(__dirname, '../../uploads');

// Created on boot so multer never writes into a missing directory --
// a fresh clone, and a freshly mounted volume, both start out empty.
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

module.exports = { uploadsDir };
