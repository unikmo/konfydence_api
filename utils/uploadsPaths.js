const fs = require('fs');
const path = require('path');
const os = require('os');

/**
 * Absolute directory that backs URL path /uploads/...
 * On Vercel, /var/task is read-only — use /tmp (ephemeral per instance).
 */
function uploadsRoot() {
  if (process.env.UPLOADS_DIR) {
    return path.resolve(process.env.UPLOADS_DIR);
  }
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), 'konfydence-uploads');
  }
  return path.join(process.cwd(), 'uploads');
}

function ensureUploadsRoot() {
  const root = uploadsRoot();
  if (!fs.existsSync(root)) {
    fs.mkdirSync(root, { recursive: true });
  }
  return root;
}

function ensureProfilesDir() {
  const profiles = path.join(ensureUploadsRoot(), 'profiles');
  if (!fs.existsSync(profiles)) {
    fs.mkdirSync(profiles, { recursive: true });
  }
  return profiles;
}

/** DB stores paths like /uploads/profiles/file.jpg — map to disk. */
function resolveStoredUploadPath(storedPath) {
  if (!storedPath) return null;
  const s = String(storedPath).replace(/^\//, '');
  const relative = s.startsWith('uploads/') ? s.slice('uploads/'.length) : s;
  return path.join(ensureUploadsRoot(), relative);
}

module.exports = {
  uploadsRoot,
  ensureUploadsRoot,
  ensureProfilesDir,
  resolveStoredUploadPath,
};
