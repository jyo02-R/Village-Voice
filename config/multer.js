const multer = require('multer');

// Store uploaded media in memory so it can be persisted in MongoDB
// (Render's local disk is ephemeral and resets on redeploys/restarts)
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 12 * 1024 * 1024 // 12 MB max per file
  }
});

module.exports = upload;
