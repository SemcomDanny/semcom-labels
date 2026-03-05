const express = require('express');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const basicAuth = require('express-basic-auth');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Auth ──────────────────────────────────────────────
const AUTH_USER = process.env.AUTH_USER || 'semcom';
const AUTH_PASS = process.env.AUTH_PASS || 'labels2025';

app.use(basicAuth({
  users: { [AUTH_USER]: AUTH_PASS },
  challenge: true,
  realm: 'Semcom Label Generator'
}));

// ── Static ────────────────────────────────────────────
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Upload dirs ───────────────────────────────────────
const DIRS = {
  logos:       path.join(__dirname, 'uploads', 'logos'),
  images:      path.join(__dirname, 'uploads', 'images'),
  footerlogo:  path.join(__dirname, 'uploads', 'footerlogo'),
};
Object.values(DIRS).forEach(d => fs.mkdirSync(d, { recursive: true }));

// ── Multer factory ────────────────────────────────────
function storage(dest) {
  return multer.diskStorage({
    destination: (_, __, cb) => cb(null, dest),
    filename: (_, file, cb) => {
      const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
      cb(null, safe);
    }
  });
}

const upLogos      = multer({ storage: storage(DIRS.logos),      limits: { fileSize: 10 * 1024 * 1024 } });
const upImages     = multer({ storage: storage(DIRS.images),     limits: { fileSize: 20 * 1024 * 1024 } });
const upFooterLogo = multer({ storage: storage(DIRS.footerlogo), limits: { fileSize: 10 * 1024 * 1024 } });

// ── Helpers ───────────────────────────────────────────
const IMG_EXTS = ['.png','.jpg','.jpeg','.gif','.webp','.svg',
                  '.PNG','.JPG','.JPEG','.GIF','.WEBP','.SVG'];

function listDir(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => IMG_EXTS.some(e => f.endsWith(e)))
    .map(f => {
      const folder = path.basename(dir);
      return {
        name:      f,
        nameNoExt: f.replace(/\.[^.]+$/, ''),
        url:       `/uploads/${folder}/${f}`,
        size:      fs.statSync(path.join(dir, f)).size
      };
    });
}

function delFile(dir, filename) {
  const fp = path.join(dir, path.basename(filename)); // prevent traversal
  if (fs.existsSync(fp)) { fs.unlinkSync(fp); return true; }
  return false;
}

// ── LOGO routes ───────────────────────────────────────
app.get('/api/logos', (_, res) => res.json(listDir(DIRS.logos)));

app.post('/api/logos', upLogos.array('files', 100), (req, res) => {
  res.json({ ok: true, files: req.files.map(f => ({
    name: f.filename, nameNoExt: f.filename.replace(/\.[^.]+$/,''),
    url: `/uploads/logos/${f.filename}`, size: f.size
  }))});
});

app.delete('/api/logos/:filename', (req, res) => {
  delFile(DIRS.logos, req.params.filename)
    ? res.json({ ok: true })
    : res.status(404).json({ error: 'Not found' });
});

// ── PRODUCT IMAGE routes ──────────────────────────────
app.get('/api/images', (_, res) => res.json(listDir(DIRS.images)));

app.post('/api/images', upImages.array('files', 500), (req, res) => {
  res.json({ ok: true, files: req.files.map(f => ({
    name: f.filename, nameNoExt: f.filename.replace(/\.[^.]+$/,''),
    url: `/uploads/images/${f.filename}`, size: f.size
  }))});
});

app.delete('/api/images/:filename', (req, res) => {
  delFile(DIRS.images, req.params.filename)
    ? res.json({ ok: true })
    : res.status(404).json({ error: 'Not found' });
});

// ── FOOTER LOGO routes ────────────────────────────────
// Only one footer logo is kept at a time.
app.get('/api/footerlogo', (_, res) => {
  const files = listDir(DIRS.footerlogo);
  res.json(files.length ? files[0] : null);
});

app.post('/api/footerlogo', upFooterLogo.single('file'), (req, res) => {
  // Remove any previous footer logo first
  fs.readdirSync(DIRS.footerlogo).forEach(f =>
    fs.unlinkSync(path.join(DIRS.footerlogo, f))
  );
  const f = req.file;
  res.json({
    name: f.filename, nameNoExt: f.filename.replace(/\.[^.]+$/,''),
    url: `/uploads/footerlogo/${f.filename}`, size: f.size
  });
});

app.delete('/api/footerlogo', (_, res) => {
  fs.readdirSync(DIRS.footerlogo).forEach(f =>
    fs.unlinkSync(path.join(DIRS.footerlogo, f))
  );
  res.json({ ok: true });
});

// ── Health ────────────────────────────────────────────
app.get('/api/health', (_, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`\n🏷️  Semcom Label Generator`);
  console.log(`   http://localhost:${PORT}`);
  console.log(`   Login: ${AUTH_USER} / ${AUTH_PASS}`);
  console.log(`   Set AUTH_USER / AUTH_PASS env vars to change credentials\n`);
});
