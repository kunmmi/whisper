/**
 * Upload controller
 * Handles file uploads (images, videos, audio) to object storage.
 *
 * multer buffers each file in memory rather than writing it to disk, and the
 * buffer is then streamed to Supabase Storage. The response carries an
 * absolute URL; the frontend already distinguishes those from the old
 * relative /uploads paths, so stored messages keep working either way.
 */

const multer = require('multer');
const path = require('path');
const { uploadFile } = require('../config/storage');

// Files are held in memory only for as long as it takes to forward them on.
const memoryStorage = multer.memoryStorage();

// File filter - only allow images
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
  }
};

const upload = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: fileFilter
});

// Audio file filter
const audioFileFilter = (req, file, cb) => {
  const allowedTypes = /mp3|wav|ogg|m4a|aac|webm|opus/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = /audio/.test(file.mimetype);

  // Accept if it's an audio mimetype OR has an allowed extension
  // This handles cases where files are created from blobs
  if (mimetype || extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only audio files are allowed (mp3, wav, ogg, m4a, aac, webm, opus)'));
  }
};

const uploadAudio = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit for audio
  },
  fileFilter: audioFileFilter
});

// Video file filter
const videoFileFilter = (req, file, cb) => {
  const allowedTypes = /mp4|webm|mov|avi|mkv|flv|wmv|m4v/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = /video/.test(file.mimetype);

  // Accept if it's a video mimetype OR has an allowed extension
  // This handles cases where files are created from blobs
  if (mimetype || extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only video files are allowed (mp4, webm, mov, avi, mkv, flv, wmv, m4v)'));
  }
};

const uploadVideo = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit for videos
  },
  fileFilter: videoFileFilter
});

/**
 * Build a collision-resistant object name, preserving the extension so the
 * browser and Supabase both see a sensible type.
 * @param {string} prefix - 'image' | 'video' | 'audio'
 * @param {string} originalname
 */
function objectName(prefix, originalname) {
  const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
  const ext = path.extname(originalname || '') || '';
  return `${prefix}-${uniqueSuffix}${ext}`;
}

/**
 * Shared handler: push the buffered file to storage and return its URL.
 * @param {string} prefix - object name prefix
 * @param {string} label - human label used in messages
 */
function makeUploadHandler(prefix, label) {
  return async function handler(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: `No ${label} file uploaded` });
      }

      const filename = objectName(prefix, req.file.originalname);
      const url = await uploadFile(req.file.buffer, filename, req.file.mimetype);

      res.status(200).json({
        message: `${label.charAt(0).toUpperCase() + label.slice(1)} uploaded successfully`,
        url,
        filename
      });
    } catch (error) {
      console.error(`Upload error (${label}):`, error.message);
      res.status(500).json({ error: `Failed to upload ${label}` });
    }
  };
}

const uploadImage = makeUploadHandler('image', 'image');
const uploadVideoFile = makeUploadHandler('video', 'video');
const uploadAudioFile = makeUploadHandler('audio', 'audio');

module.exports = {
  uploadImage,
  upload: upload.single('image'), // Middleware for single image upload
  uploadVideoFile,
  uploadVideo: uploadVideo.single('video'), // Middleware for single video upload
  uploadAudioFile,
  uploadAudio: uploadAudio.single('audio') // Middleware for single audio upload
};
