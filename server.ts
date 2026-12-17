import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import {
  createSessionToken,
  getAdminUserCount,
  hashPassword,
  isBootstrapEnvPasswordActive,
  logAudit,
  requireAdminAuth,
  requireRole,
  revokeSessionToken,
  verifyPassword,
  type AdminRole,
  type AuthRequest,
} from './server/auth.ts';
import { db, initDatabase, UPLOADS_DIR } from './server/db.ts';

dotenv.config();
initDatabase();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '8mb' }));

// Security headers suitable for iframe preview and production
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Helper validators
function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isSafeUrlOrEmpty(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/src/assets/') || url.startsWith('/api/uploads/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function parseIntId(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

// Magic byte signature verification for safe file uploads
function detectExtensionFromMagicBytes(buf: Buffer, declaredMime: string): { ext: string; mime: string } | null {
  if (buf.length < 4) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: 'png', mime: 'image/png' };
  }
  // GIF: 47 49 46 38
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return { ext: 'gif', mime: 'image/gif' };
  }
  // WEBP: RIFF....WEBP
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  // PDF: %PDF
  if (buf.subarray(0, 4).toString('ascii') === '%PDF') {
    return { ext: 'pdf', mime: 'application/pdf' };
  }
  // MP3: ID3 or FF FB / FF F3 / FF F2
  if (
    buf.subarray(0, 3).toString('ascii') === 'ID3' ||
    (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0 && declaredMime.startsWith('audio/'))
  ) {
    return { ext: 'mp3', mime: 'audio/mpeg' };
  }
  // WAV: RIFF....WAVE
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WAVE'
  ) {
    return { ext: 'wav', mime: 'audio/wav' };
  }
  // OGG: OggS
  if (buf.subarray(0, 4).toString('ascii') === 'OggS') {
    return { ext: 'ogg', mime: 'audio/ogg' };
  }
  // MP4 video: ....ftyp
  if (buf.length >= 8 && buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    return { ext: 'mp4', mime: 'video/mp4' };
  }
  return null;
}

// ==================== PUBLIC FILE SERVING ====================

app.get('/api/uploads/:filename', (req, res) => {
  const filename = req.params.filename;
  if (!/^[a-f0-9-]+\.[a-z0-9]+$/.test(filename)) {
    res.status(400).json({ error: 'نام فایل نامعتبر است.' });
    return;
  }

  const resolvedPath = path.resolve(UPLOADS_DIR, filename);
  if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
    res.status(404).json({ error: 'فایل مورد نظر یافت نشد.' });
    return;
  }

  const meta = db
    .prepare('SELECT mime_type, original_name FROM uploaded_files WHERE stored_name = ?')
    .get(filename) as { mime_type: string; original_name: string } | undefined;

  if (meta?.mime_type) {
    res.setHeader('Content-Type', meta.mime_type);
  }
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.sendFile(resolvedPath);
});

// ==================== SEO: ROBOTS.TXT & SITEMAP.XML ====================

function resolveBaseUrl(req: express.Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && (envUrl.startsWith('https://') || envUrl.startsWith('http://'))) {
    return envUrl.replace(/\/+$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] === 'https' ? 'https' : req.protocol;
  const host = req.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
}

app.get('/robots.txt', (req, res) => {
  const baseUrl = resolveBaseUrl(req);
  res.type('text/plain; charset=utf-8');
  res.send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = resolveBaseUrl(req);
  const staticPaths = [
    '/',
    '/about',
    '/teachers',
    '/classes',
    '/classes/7',
    '/classes/8',
    '/classes/9',
    '/facilities',
    '/honors',
    '/news',
    '/gallery',
    '/calendar',
    '/faq',
    '/contact',
    '/privacy',
  ];

  const publishedNews = db
    .prepare(
      `SELECT id, updated_at FROM news
       WHERE status = 'published'
          OR (status = 'scheduled' AND scheduled_for IS NOT NULL AND datetime(scheduled_for) <= datetime('now'))
       ORDER BY id DESC`
    )
    .all() as Array<{ id: number; updated_at: string }>;

  const urls = [
    ...staticPaths.map((p) => `<url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`),
    ...publishedNews.map(
      (n) =>
        `<url><loc>${baseUrl}/news/${n.id}</loc><lastmod>${new Date(n.updated_at).toISOString().split('T')[0]}</lastmod></url>`
    ),
  ].join('\n  ');

  res.type('application/xml; charset=utf-8');
  res.send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${urls}\n</urlset>`
  );
});

// ==================== PUBLIC DATA ROUTES ====================

app.get('/api/public/bootstrap', (req, res) => {
  try {
    const settings = db.prepare('SELECT * FROM site_settings WHERE id = 1').get();
    const teachers = db
      .prepare('SELECT * FROM teachers ORDER BY is_leadership DESC, display_order ASC, id ASC')
      .all();
    const news = db
      .prepare(
        `SELECT * FROM news
         WHERE status = 'published'
            OR (status = 'scheduled' AND scheduled_for IS NOT NULL AND datetime(scheduled_for) <= datetime('now'))
         ORDER BY datetime(published_at) DESC, id DESC`
      )
      .all();
    const classes = db.prepare('SELECT * FROM classes ORDER BY grade ASC, id ASC').all();
    const resources = db.prepare('SELECT * FROM class_resources ORDER BY grade ASC, id DESC').all();
    const facilities = db.prepare('SELECT * FROM facilities ORDER BY display_order ASC, id ASC').all();
    const honors = db.prepare('SELECT * FROM honors ORDER BY id DESC').all();
    const gallery = db.prepare('SELECT * FROM gallery_items ORDER BY id DESC').all();
    const calendar = db.prepare('SELECT * FROM calendar_events ORDER BY event_date ASC, id ASC').all();
    const faqs = db.prepare('SELECT * FROM faqs ORDER BY display_order ASC, id ASC').all();

    res.json({
      settings,
      teachers,
      news,
      classes,
      resources,
      facilities,
      honors,
      gallery,
      calendar,
      faqs,
    });
  } catch (error) {
    console.error('Error loading public bootstrap data:', error);
    res.status(500).json({ error: 'خطا در بارگذاری اطلاعات سایت.' });
  }
});

app.get('/api/public/search', (req, res) => {
  const q = cleanString(req.query.q, 80);
  if (!q) {
    res.json({ news: [], teachers: [], facilities: [], classes: [], honors: [], faqs: [] });
    return;
  }
  const like = `%${q}%`;
  const news = db
    .prepare(
      `SELECT id, title, summary, category, published_at FROM news
       WHERE (status = 'published' OR (status = 'scheduled' AND scheduled_for IS NOT NULL AND datetime(scheduled_for) <= datetime('now')))
         AND (title LIKE ? OR summary LIKE ? OR content LIKE ? OR category LIKE ?)
       ORDER BY datetime(published_at) DESC LIMIT 10`
    )
    .all(like, like, like, like);
  const teachers = db
    .prepare(
      'SELECT id, full_name, subject, grades, leadership_role FROM teachers WHERE full_name LIKE ? OR subject LIKE ? OR bio LIKE ? LIMIT 10'
    )
    .all(like, like, like);
  const facilities = db
    .prepare('SELECT id, title, category, description FROM facilities WHERE title LIKE ? OR description LIKE ? LIMIT 8')
    .all(like, like);
  const classes = db
    .prepare('SELECT id, grade, class_name, description FROM classes WHERE class_name LIKE ? OR description LIKE ? OR subjects_json LIKE ? LIMIT 8')
    .all(like, like, like);
  const honors = db
    .prepare('SELECT id, title, category, recipient_name, rank_title FROM honors WHERE title LIKE ? OR recipient_name LIKE ? OR description LIKE ? LIMIT 8')
    .all(like, like, like);
  const faqs = db
    .prepare('SELECT id, question, answer FROM faqs WHERE question LIKE ? OR answer LIKE ? LIMIT 8')
    .all(like, like);

  res.json({ news, teachers, facilities, classes, honors, faqs });
});

app.post('/api/public/contact', (req, res) => {
  const sender_name = cleanString(req.body?.sender_name, 100);
  const sender_phone = cleanString(req.body?.sender_phone, 30);
  const sender_email = cleanString(req.body?.sender_email, 120);
  const subject = cleanString(req.body?.subject, 160);
  const message = cleanString(req.body?.message, 2500);

  if (!sender_name || !subject || !message) {
    res.status(400).json({ error: 'لطفاً نام، موضوع و متن پیام را کامل وارد نمایید.' });
    return;
  }

  db.prepare(
    'INSERT INTO contact_messages (sender_name, sender_phone, sender_email, subject, message) VALUES (?, ?, ?, ?, ?)'
  ).run(sender_name, sender_phone, sender_email, subject, message);

  res.status(201).json({ success: true, message: 'پیام شما با موفقیت ثبت و به دفتر مدرسه ارسال شد.' });
});

// ==================== AUTHENTICATION ROUTES ====================

app.get('/api/auth/status', (req: AuthRequest, res) => {
  const count = getAdminUserCount();
  const envPassActive = isBootstrapEnvPasswordActive();
  const setupRequired = count === 0 && !envPassActive;

  // Check optional bearer token without failing
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    requireAdminAuth(req, res, () => {
      res.json({ setupRequired: false, authenticated: true, user: req.adminUser });
    });
    return;
  }

  res.json({ setupRequired, authenticated: false, user: null });
});

app.post('/api/auth/setup', (req, res) => {
  if (getAdminUserCount() > 0 || isBootstrapEnvPasswordActive()) {
    res.status(403).json({ error: 'حساب مدیر ارشد قبلاً راه‌اندازی شده است.' });
    return;
  }

  const username = cleanString(req.body?.username, 50).toLowerCase();
  const full_name = cleanString(req.body?.full_name, 100);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!/^[a-z0-9_.-]{3,32}$/.test(username)) {
    res.status(400).json({ error: 'نام کاربری باید شامل ۳ تا ۳۲ کاراکتر انگلیسی، عدد یا _ باشد.' });
    return;
  }
  if (!full_name || password.length < 8) {
    res.status(400).json({ error: 'نام کامل و رمز عبور حداقل ۸ کاراکتری الزامی است.' });
    return;
  }

  const passwordHash = hashPassword(password);
  const result = db
    .prepare(
      "INSERT INTO admin_users (username, full_name, role, password_hash, last_login_at) VALUES (?, ?, 'super_admin', ?, datetime('now'))"
    )
    .run(username, full_name, passwordHash);

  const userId = Number(result.lastInsertRowid);
  const user = db
    .prepare('SELECT id, username, full_name, role, is_active, created_at, last_login_at FROM admin_users WHERE id = ?')
    .get(userId);
  const { token } = createSessionToken(userId);
  logAudit(userId, username, 'SETUP_ADMIN', 'admin_users', String(userId), 'راه‌اندازی اولیه مدیر ارشد');

  res.status(201).json({ token, user });
});

app.post('/api/auth/login', (req, res) => {
  const username = cleanString(req.body?.username, 50).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!username || !password) {
    res.status(400).json({ error: 'نام کاربری و رمز عبور را وارد نمایید.' });
    return;
  }

  const envPass = process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim();
  if (envPass && envPass.length >= 6 && username === 'admin') {
    const a = Buffer.from(password, 'utf8');
    const b = Buffer.from(envPass, 'utf8');
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      let adminUser = db.prepare('SELECT * FROM admin_users WHERE username = ?').get('admin') as
        | { id: number; username: string; full_name: string; role: AdminRole; is_active: number }
        | undefined;
      if (!adminUser) {
        const resInsert = db
          .prepare(
            "INSERT INTO admin_users (username, full_name, role, password_hash, last_login_at) VALUES ('admin', 'مدیر ارشد سامانه', 'super_admin', ?, datetime('now'))"
          )
          .run(hashPassword(envPass));
        adminUser = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(Number(resInsert.lastInsertRowid)) as {
          id: number;
          username: string;
          full_name: string;
          role: AdminRole;
          is_active: number;
        };
      }
      if (adminUser.is_active !== 1) {
        res.status(403).json({ error: 'حساب کاربری غیرفعال است.' });
        return;
      }
      db.prepare("UPDATE admin_users SET last_login_at = datetime('now') WHERE id = ?").run(adminUser.id);
      const { token } = createSessionToken(adminUser.id);
      logAudit(adminUser.id, adminUser.username, 'LOGIN', 'session', '', 'ورود به پنل مدیریت');
      const safeUser = db
        .prepare('SELECT id, username, full_name, role, is_active, created_at, last_login_at FROM admin_users WHERE id = ?')
        .get(adminUser.id);
      res.json({ token, user: safeUser });
      return;
    }
  }

  const user = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username) as
    | {
        id: number;
        username: string;
        full_name: string;
        role: AdminRole;
        password_hash: string;
        is_active: number;
      }
    | undefined;

  if (!user || !verifyPassword(password, user.password_hash)) {
    res.status(401).json({ error: 'نام کاربری یا رمز عبور نادرست است.' });
    return;
  }
  if (user.is_active !== 1) {
    res.status(403).json({ error: 'حساب کاربری شما غیرفعال شده است.' });
    return;
  }

  db.prepare("UPDATE admin_users SET last_login_at = datetime('now') WHERE id = ?").run(user.id);
  const { token } = createSessionToken(user.id);
  logAudit(user.id, user.username, 'LOGIN', 'session', '', 'ورود موفق به پنل مدیریت');
  const safeUser = db
    .prepare('SELECT id, username, full_name, role, is_active, created_at, last_login_at FROM admin_users WHERE id = ?')
    .get(user.id);

  res.json({ token, user: safeUser });
});

app.post('/api/auth/logout', requireAdminAuth, (req: AuthRequest, res) => {
  if (req.tokenId) {
    revokeSessionToken(req.tokenId);
  }
  if (req.adminUser) {
    logAudit(req.adminUser.id, req.adminUser.username, 'LOGOUT', 'session', '', 'خروج امن از پنل مدیریت');
  }
  res.json({ success: true });
});

app.post('/api/auth/change-password', requireAdminAuth, (req: AuthRequest, res) => {
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (newPassword.length < 8) {
    res.status(400).json({ error: 'رمز عبور جدید باید حداقل ۸ کاراکتر باشد.' });
    return;
  }

  const user = db.prepare('SELECT id, username, password_hash FROM admin_users WHERE id = ?').get(req.adminUser!.id) as
    | { id: number; username: string; password_hash: string }
    | undefined;

  if (!user || !verifyPassword(currentPassword, user.password_hash)) {
    res.status(400).json({ error: 'رمز عبور فعلی صحیح نیست.' });
    return;
  }

  db.prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), user.id);
  logAudit(user.id, user.username, 'CHANGE_PASSWORD', 'admin_users', String(user.id), 'تغییر رمز عبور');
  res.json({ success: true, message: 'رمز عبور با موفقیت تغییر یافت.' });
});

// ==================== ADMIN DASHBOARD & CRUD ROUTES ====================

app.get('/api/admin/overview', requireAdminAuth, (req: AuthRequest, res) => {
  const newsAll = db.prepare('SELECT * FROM news ORDER BY datetime(published_at) DESC, id DESC').all();
  const teachers = db.prepare('SELECT * FROM teachers ORDER BY is_leadership DESC, display_order ASC, id ASC').all();
  const classes = db.prepare('SELECT * FROM classes ORDER BY grade ASC, id ASC').all();
  const resources = db.prepare('SELECT * FROM class_resources ORDER BY id DESC').all();
  const facilities = db.prepare('SELECT * FROM facilities ORDER BY display_order ASC, id ASC').all();
  const honors = db.prepare('SELECT * FROM honors ORDER BY id DESC').all();
  const gallery = db.prepare('SELECT * FROM gallery_items ORDER BY id DESC').all();
  const calendar = db.prepare('SELECT * FROM calendar_events ORDER BY event_date ASC, id ASC').all();
  const faqs = db.prepare('SELECT * FROM faqs ORDER BY display_order ASC, id ASC').all();
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY id DESC LIMIT 100').all();
  const logs = db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 40').all();
  const settings = db.prepare('SELECT * FROM site_settings WHERE id = 1').get();
  const users =
    req.adminUser!.role === 'super_admin'
      ? db
          .prepare('SELECT id, username, full_name, role, is_active, created_at, last_login_at FROM admin_users ORDER BY id ASC')
          .all()
      : [];

  res.json({
    stats: {
      newsCount: newsAll.length,
      teachersCount: teachers.length,
      classesCount: classes.length,
      galleryCount: gallery.length,
      unreadMessages: (messages as Array<{ is_read: number }>).filter((m) => m.is_read === 0).length,
    },
    settings,
    news: newsAll,
    teachers,
    classes,
    resources,
    facilities,
    honors,
    gallery,
    calendar,
    faqs,
    messages,
    logs,
    users,
  });
});

// File Upload Endpoint (Magic-byte checked, UUID stored)
app.post('/api/admin/upload', requireAdminAuth, (req: AuthRequest, res) => {
  const originalName = cleanString(req.body?.filename, 160) || 'file';
  const declaredMime = cleanString(req.body?.mimeType, 100);
  const dataBase64 = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64 : '';

  if (!dataBase64) {
    res.status(400).json({ error: 'داده‌های فایل ارسال نشده است.' });
    return;
  }

  const base64Body = dataBase64.includes(',') ? dataBase64.split(',')[1] ?? '' : dataBase64;
  const buf = Buffer.from(base64Body, 'base64');

  if (buf.length === 0 || buf.length > 5 * 1024 * 1024) {
    res.status(400).json({ error: 'حجم فایل باید بین ۱ بایت تا ۵ مگابایت باشد.' });
    return;
  }

  const detected = detectExtensionFromMagicBytes(buf, declaredMime);
  if (!detected) {
    res.status(400).json({ error: 'فرمت فایل مجاز نیست. فرمت‌های مجاز: JPG, PNG, WEBP, PDF, MP3, WAV, OGG, MP4' });
    return;
  }

  const storedName = `${crypto.randomUUID()}.${detected.ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, storedName);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'مسیر ذخیره‌سازی نامعتبر است.' });
    return;
  }

  fs.writeFileSync(targetPath, buf);
  db.prepare(
    'INSERT INTO uploaded_files (stored_name, original_name, mime_type, size_bytes, uploaded_by) VALUES (?, ?, ?, ?, ?)'
  ).run(storedName, originalName, detected.mime, buf.length, req.adminUser!.username);

  logAudit(req.adminUser!.id, req.adminUser!.username, 'UPLOAD_FILE', 'uploaded_files', storedName, originalName);

  res.status(201).json({
    url: `/api/uploads/${storedName}`,
    fileName: originalName,
    mimeType: detected.mime,
    sizeBytes: buf.length,
  });
});

// Site Settings (Super Admin & Editor)
app.put('/api/admin/settings', requireAdminAuth, requireRole(['super_admin', 'editor']), (req: AuthRequest, res) => {
  const b = req.body ?? {};
  const heroImage = cleanString(b.hero_image, 500);
  const logoUrl = cleanString(b.logo_url, 500);
  const bgMusicUrl = cleanString(b.bg_music_url, 500);

  if (!isSafeUrlOrEmpty(heroImage) || !isSafeUrlOrEmpty(logoUrl) || !isSafeUrlOrEmpty(bgMusicUrl)) {
    res.status(400).json({ error: 'نشانی تصویر یا فایل صوتی نامعتبر است.' });
    return;
  }

  const valuesJson = Array.isArray(b.values) ? JSON.stringify(b.values.slice(0, 8)) : cleanString(b.values_json, 4000) || '[]';

  db.prepare(`
    UPDATE site_settings SET
      school_name = ?, school_subtitle = ?, motto = ?, logo_url = ?,
      hero_title = ?, hero_subtitle = ?, hero_image = ?, intro_text = ?,
      principal_name = ?, principal_title = ?, principal_message = ?,
      history_text = ?, vision_text = ?, mission_text = ?, values_json = ?,
      address = ?, phone = ?, email = ?, office_hours = ?,
      map_lat = ?, map_lng = ?, map_label = ?,
      social_eitaa = ?, social_bale = ?, social_shad = ?, social_instagram = ?,
      bg_music_url = ?, bg_music_title = ?, bg_music_enabled = ?,
      updated_at = datetime('now')
    WHERE id = 1
  `).run(
    cleanString(b.school_name, 140) || 'دبیرستان شهید بهشتی ناحیه دو ری',
    cleanString(b.school_subtitle, 200),
    cleanString(b.motto, 120) || 'دانش، تلاش، افتخار',
    logoUrl,
    cleanString(b.hero_title, 200),
    cleanString(b.hero_subtitle, 400),
    heroImage,
    cleanString(b.intro_text, 1500),
    cleanString(b.principal_name, 140),
    cleanString(b.principal_title, 140),
    cleanString(b.principal_message, 3000),
    cleanString(b.history_text, 4000),
    cleanString(b.vision_text, 2000),
    cleanString(b.mission_text, 2000),
    valuesJson,
    cleanString(b.address, 400),
    cleanString(b.phone, 120),
    cleanString(b.email, 140),
    cleanString(b.office_hours, 200),
    cleanString(b.map_lat, 30) || '35.5935',
    cleanString(b.map_lng, 30) || '51.4401',
    cleanString(b.map_label, 140),
    cleanString(b.social_eitaa, 300),
    cleanString(b.social_bale, 300),
    cleanString(b.social_shad, 300),
    cleanString(b.social_instagram, 300),
    bgMusicUrl,
    cleanString(b.bg_music_title, 140) || 'آوای آرام‌بخش مدرسه',
    b.bg_music_enabled ? 1 : 0
  );

  logAudit(req.adminUser!.id, req.adminUser!.username, 'UPDATE_SETTINGS', 'site_settings', '1', 'به‌روزرسانی تنظیمات و اطلاعات سایت');
  res.json({ success: true, settings: db.prepare('SELECT * FROM site_settings WHERE id = 1').get() });
});

// NEWS CRUD
app.post('/api/admin/news', requireAdminAuth, requireRole(['super_admin', 'editor']), (req: AuthRequest, res) => {
  const b = req.body ?? {};
  const title = cleanString(b.title, 220);
  const summary = cleanString(b.summary, 500);
  const content = cleanString(b.content, 12000);
  const category = cleanString(b.category, 80) || 'اخبار مدرسه';
  const featuredImage = cleanString(b.featured_image, 500);
  const status = ['published', 'draft', 'scheduled'].includes(b.status) ? b.status : 'published';
  const isAnnouncement = b.is_announcement ? 1 : 0;
  const scheduledFor = status === 'scheduled' ? cleanString(b.scheduled_for, 40) : null;
  const publishedAt = cleanString(b.published_at, 40) || new Date().toISOString();
  const authorName = cleanString(b.author_name, 100) || req.adminUser!.full_name;

  if (!title || !content || !isSafeUrlOrEmpty(featuredImage)) {
    res.status(400).json({ error: 'عنوان، متن خبر و تصویر معتبر الزامی است.' });
    return;
  }

  const r = db
    .prepare(
      'INSERT INTO news (title, summary, content, category, featured_image, status, is_announcement, published_at, scheduled_for, author_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .run(title, summary, content, category, featuredImage, status, isAnnouncement, publishedAt, scheduledFor, authorName);

  logAudit(req.adminUser!.id, req.adminUser!.username, 'CREATE_NEWS', 'news', String(r.lastInsertRowid), title);
  res.status(201).json(db.prepare('SELECT * FROM news WHERE id = ?').get(Number(r.lastInsertRowid)));
});

app.put('/api/admin/news/:id', requireAdminAuth, requireRole(['super_admin', 'editor']), (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'شناسه خبر نامعتبر است.' });
    return;
  }
  const b = req.body ?? {};
  const title = cleanString(b.title, 220);
  const summary = cleanString(b.summary, 500);
  const content = cleanString(b.content, 12000);
  const category = cleanString(b.category, 80) || 'اخبار مدرسه';
  const featuredImage = cleanString(b.featured_image, 500);
  const status = ['published', 'draft', 'scheduled'].includes(b.status) ? b.status : 'published';
  const isAnnouncement = b.is_announcement ? 1 : 0;
  const scheduledFor = status === 'scheduled' ? cleanString(b.scheduled_for, 40) : null;
  const publishedAt = cleanString(b.published_at, 40) || new Date().toISOString();

  if (!title || !content || !isSafeUrlOrEmpty(featuredImage)) {
    res.status(400).json({ error: 'عنوان و متن خبر الزامی است.' });
    return;
  }

  db.prepare(
    `UPDATE news SET title = ?, summary = ?, content = ?, category = ?, featured_image = ?, status = ?, is_announcement = ?, published_at = ?, scheduled_for = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(title, summary, content, category, featuredImage, status, isAnnouncement, publishedAt, scheduledFor, id);

  logAudit(req.adminUser!.id, req.adminUser!.username, 'UPDATE_NEWS', 'news', String(id), title);
  res.json(db.prepare('SELECT * FROM news WHERE id = ?').get(id));
});

app.delete('/api/admin/news/:id', requireAdminAuth, requireRole(['super_admin', 'editor']), (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'شناسه نامعتبر است.' });
    return;
  }
  db.prepare('DELETE FROM news WHERE id = ?').run(id);
  logAudit(req.adminUser!.id, req.adminUser!.username, 'DELETE_NEWS', 'news', String(id), 'حذف خبر');
  res.json({ success: true });
});

// TEACHERS CRUD
app.post('/api/admin/teachers', requireAdminAuth, requireRole(['super_admin', 'academic_manager']), (req: AuthRequest, res) => {
  const b = req.body ?? {};
  const fullName = cleanString(b.full_name, 140);
  const subject = cleanString(b.subject, 120);
  const grades = cleanString(b.grades, 120);
  const educationHistory = cleanString(b.education_history, 1000);
  const bio = cleanString(b.bio, 1500);
  const photoUrl = cleanString(b.photo_url, 500);
  const isLeadership = b.is_leadership ? 1 : 0;
  const leadershipRole = cleanString(b.leadership_role, 120);
  const displayOrder = Number(b.display_order) || 0;

  if (!fullName || !subject || !isSafeUrlOrEmpty(photoUrl)) {
    res.status(400).json({ error: 'نام دبیر و درس تدریسی الزامی است.' });
    return;
  }

  const r = db
    .prepare(
      'INSERT INTO teachers (full_name, subject, grades, education_history, bio, photo_url, is_leadership, leadership_role, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .run(fullName, subject, grades, educationHistory, bio, photoUrl, isLeadership, leadershipRole, displayOrder);

  logAudit(req.adminUser!.id, req.adminUser!.username, 'CREATE_TEACHER', 'teachers', String(r.lastInsertRowid), fullName);
  res.status(201).json(db.prepare('SELECT * FROM teachers WHERE id = ?').get(Number(r.lastInsertRowid)));
});

app.put('/api/admin/teachers/:id', requireAdminAuth, requireRole(['super_admin', 'academic_manager']), (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'شناسه دبیر نامعتبر است.' });
    return;
  }
  const b = req.body ?? {};
  const fullName = cleanString(b.full_name, 140);
  const subject = cleanString(b.subject, 120);
  const grades = cleanString(b.grades, 120);
  const educationHistory = cleanString(b.education_history, 1000);
  const bio = cleanString(b.bio, 1500);
  const photoUrl = cleanString(b.photo_url, 500);
  const isLeadership = b.is_leadership ? 1 : 0;
  const leadershipRole = cleanString(b.leadership_role, 120);
  const displayOrder = Number(b.display_order) || 0;

  if (!fullName || !subject || !isSafeUrlOrEmpty(photoUrl)) {
    res.status(400).json({ error: 'نام و درس تدریسی الزامی است.' });
    return;
  }

  db.prepare(
    `UPDATE teachers SET full_name = ?, subject = ?, grades = ?, education_history = ?, bio = ?, photo_url = ?, is_leadership = ?, leadership_role = ?, display_order = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(fullName, subject, grades, educationHistory, bio, photoUrl, isLeadership, leadershipRole, displayOrder, id);

  logAudit(req.adminUser!.id, req.adminUser!.username, 'UPDATE_TEACHER', 'teachers', String(id), fullName);
  res.json(db.prepare('SELECT * FROM teachers WHERE id = ?').get(id));
});

app.delete('/api/admin/teachers/:id', requireAdminAuth, requireRole(['super_admin', 'academic_manager']), (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'شناسه نامعتبر است.' });
    return;
  }
  db.prepare('DELETE FROM teachers WHERE id = ?').run(id);
  logAudit(req.adminUser!.id, req.adminUser!.username, 'DELETE_TEACHER', 'teachers', String(id), 'حذف دبیر');
  res.json({ success: true });
});

// CLASSES & RESOURCES CRUD
app.post('/api/admin/classes', requireAdminAuth, requireRole(['super_admin', 'academic_manager']), (req: AuthRequest, res) => {
  const b = req.body ?? {};
  const grade = Number(b.grade);
  const className = cleanString(b.class_name, 100);
  if (![7, 8, 9].includes(grade) || !className) {
    res.status(400).json({ error: 'پایه تحصیلی (۷، ۸ یا ۹) و نام کلاس الزامی است.' });
    return;
  }

  const r = db
    .prepare(
      'INSERT INTO classes (grade, class_name, room_number, homeroom_teacher, student_capacity, description, subjects_json, schedule_json, activities_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .run(
      grade,
      className,
      cleanString(b.room_number, 50),
      cleanString(b.homeroom_teacher, 120),
      Number(b.student_capacity) || 30,
      cleanString(b.description, 2000),
      JSON.stringify(Array.isArray(b.subjects) ? b.subjects : []),
      JSON.stringify(Array.isArray(b.schedule) ? b.schedule : []),
      JSON.stringify(Array.isArray(b.activities) ? b.activities : [])
    );

  logAudit(req.adminUser!.id, req.adminUser!.username, 'CREATE_CLASS', 'classes', String(r.lastInsertRowid), className);
  res.status(201).json(db.prepare('SELECT * FROM classes WHERE id = ?').get(Number(r.lastInsertRowid)));
});

app.put('/api/admin/classes/:id', requireAdminAuth, requireRole(['super_admin', 'academic_manager']), (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  const b = req.body ?? {};
  const grade = Number(b.grade);
  const className = cleanString(b.class_name, 100);
  if (!id || ![7, 8, 9].includes(grade) || !className) {
    res.status(400).json({ error: 'اطلاعات کلاس نامعتبر است.' });
    return;
  }

  db.prepare(
    `UPDATE classes SET grade = ?, class_name = ?, room_number = ?, homeroom_teacher = ?, student_capacity = ?, description = ?, subjects_json = ?, schedule_json = ?, activities_json = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(
    grade,
    className,
    cleanString(b.room_number, 50),
    cleanString(b.homeroom_teacher, 120),
    Number(b.student_capacity) || 30,
    cleanString(b.description, 2000),
    JSON.stringify(Array.isArray(b.subjects) ? b.subjects : []),
    JSON.stringify(Array.isArray(b.schedule) ? b.schedule : []),
    JSON.stringify(Array.isArray(b.activities) ? b.activities : []),
    id
  );

  logAudit(req.adminUser!.id, req.adminUser!.username, 'UPDATE_CLASS', 'classes', String(id), className);
  res.json(db.prepare('SELECT * FROM classes WHERE id = ?').get(id));
});

app.delete('/api/admin/classes/:id', requireAdminAuth, requireRole(['super_admin', 'academic_manager']), (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'شناسه کلاس نامعتبر است.' });
    return;
  }
  db.prepare('DELETE FROM classes WHERE id = ?').run(id);
  logAudit(req.adminUser!.id, req.adminUser!.username, 'DELETE_CLASS', 'classes', String(id), 'حذف کلاس');
  res.json({ success: true });
});

app.post('/api/admin/resources', requireAdminAuth, requireRole(['super_admin', 'academic_manager', 'editor']), (req: AuthRequest, res) => {
  const b = req.body ?? {};
  const grade = Number(b.grade);
  const title = cleanString(b.title, 180);
  const subject = cleanString(b.subject, 100);
  const fileUrl = cleanString(b.file_url, 500);
  const fileName = cleanString(b.file_name, 200);

  if (![7, 8, 9].includes(grade) || !title || !fileUrl || !isSafeUrlOrEmpty(fileUrl)) {
    res.status(400).json({ error: 'عنوان، پایه و فایل آموزشی معتبر الزامی است.' });
    return;
  }

  const r = db
    .prepare(
      'INSERT INTO class_resources (grade, class_id, title, subject, description, file_url, file_name, file_size) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .run(grade, b.class_id ? Number(b.class_id) : null, title, subject, cleanString(b.description, 500), fileUrl, fileName, Number(b.file_size) || 0);

  logAudit(req.adminUser!.id, req.adminUser!.username, 'CREATE_RESOURCE', 'class_resources', String(r.lastInsertRowid), title);
  res.status(201).json(db.prepare('SELECT * FROM class_resources WHERE id = ?').get(Number(r.lastInsertRowid)));
});

app.delete('/api/admin/resources/:id', requireAdminAuth, requireRole(['super_admin', 'academic_manager', 'editor']), (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'شناسه فایل نامعتبر است.' });
    return;
  }
  db.prepare('DELETE FROM class_resources WHERE id = ?').run(id);
  logAudit(req.adminUser!.id, req.adminUser!.username, 'DELETE_RESOURCE', 'class_resources', String(id), 'حذف فایل آموزشی');
  res.json({ success: true });
});

// FACILITIES CRUD
app.post('/api/admin/facilities', requireAdminAuth, requireRole(['super_admin', 'editor']), (req: AuthRequest, res) => {
  const b = req.body ?? {};
  const title = cleanString(b.title, 160);
  const category = cleanString(b.category, 100) || 'فضای آموزشی';
  const description = cleanString(b.description, 2000);
  const imageUrl = cleanString(b.image_url, 500);
  if (!title || !description || !isSafeUrlOrEmpty(imageUrl)) {
    res.status(400).json({ error: 'عنوان و توضیحات امکانات الزامی است.' });
    return;
  }
  const r = db
    .prepare('INSERT INTO facilities (title, category, description, image_url, capacity_note, display_order) VALUES (?, ?, ?, ?, ?, ?)')
    .run(title, category, description, imageUrl, cleanString(b.capacity_note, 200), Number(b.display_order) || 0);
  logAudit(req.adminUser!.id, req.adminUser!.username, 'CREATE_FACILITY', 'facilities', String(r.lastInsertRowid), title);
  res.status(201).json(db.prepare('SELECT * FROM facilities WHERE id = ?').get(Number(r.lastInsertRowid)));
});

app.put('/api/admin/facilities/:id', requireAdminAuth, requireRole(['super_admin', 'editor']), (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  const b = req.body ?? {};
  const title = cleanString(b.title, 160);
  const description = cleanString(b.description, 2000);
  const imageUrl = cleanString(b.image_url, 500);
  if (!id || !title || !description || !isSafeUrlOrEmpty(imageUrl)) {
    res.status(400).json({ error: 'اطلاعات امکانات نامعتبر است.' });
    return;
  }
  db.prepare(
    'UPDATE facilities SET title = ?, category = ?, description = ?, image_url = ?, capacity_note = ?, display_order = ? WHERE id = ?'
  ).run(title, cleanString(b.category, 100), description, imageUrl, cleanString(b.capacity_note, 200), Number(b.display_order) || 0, id);
  logAudit(req.adminUser!.id, req.adminUser!.username, 'UPDATE_FACILITY', 'facilities', String(id), title);
  res.json(db.prepare('SELECT * FROM facilities WHERE id = ?').get(id));
});

app.delete('/api/admin/facilities/:id', requireAdminAuth, requireRole(['super_admin', 'editor']), (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'شناسه نامعتبر است.' });
    return;
  }
  db.prepare('DELETE FROM facilities WHERE id = ?').run(id);
  logAudit(req.adminUser!.id, req.adminUser!.username, 'DELETE_FACILITY', 'facilities', String(id), 'حذف مورد امکانات');
  res.json({ success: true });
});

// HONORS CRUD
app.post('/api/admin/honors', requireAdminAuth, requireRole(['super_admin', 'editor', 'academic_manager']), (req: AuthRequest, res) => {
  const b = req.body ?? {};
  const title = cleanString(b.title, 200);
  const category = ['علمی', 'ورزشی', 'فرهنگی', 'جشنواره', 'دانش‌آموزان برتر'].includes(b.category) ? b.category : 'علمی';
  if (!title) {
    res.status(400).json({ error: 'عنوان افتخار الزامی است.' });
    return;
  }
  const r = db
    .prepare('INSERT INTO honors (title, category, recipient_name, grade, year_label, rank_title, description) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(
      title,
      category,
      cleanString(b.recipient_name, 160),
      cleanString(b.grade, 60),
      cleanString(b.year_label, 60),
      cleanString(b.rank_title, 120),
      cleanString(b.description, 1200)
    );
  logAudit(req.adminUser!.id, req.adminUser!.username, 'CREATE_HONOR', 'honors', String(r.lastInsertRowid), title);
  res.status(201).json(db.prepare('SELECT * FROM honors WHERE id = ?').get(Number(r.lastInsertRowid)));
});

app.delete('/api/admin/honors/:id', requireAdminAuth, requireRole(['super_admin', 'editor', 'academic_manager']), (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'شناسه نامعتبر است.' });
    return;
  }
  db.prepare('DELETE FROM honors WHERE id = ?').run(id);
  logAudit(req.adminUser!.id, req.adminUser!.username, 'DELETE_HONOR', 'honors', String(id), 'حذف افتخار');
  res.json({ success: true });
});

// GALLERY CRUD
app.post('/api/admin/gallery', requireAdminAuth, requireRole(['super_admin', 'editor']), (req: AuthRequest, res) => {
  const b = req.body ?? {};
  const title = cleanString(b.title, 180);
  const category = ['مدرسه', 'اردوها', 'مراسم‌ها', 'فعالیت‌های دانش‌آموزی', 'مسابقات', 'جشن‌ها و مناسبت‌ها'].includes(b.category)
    ? b.category
    : 'مدرسه';
  const mediaType = b.media_type === 'video' ? 'video' : 'image';
  const mediaUrl = cleanString(b.media_url, 500);

  if (!title || !mediaUrl || !isSafeUrlOrEmpty(mediaUrl)) {
    res.status(400).json({ error: 'عنوان و نشانی رسانه معتبر الزامی است.' });
    return;
  }
  const r = db
    .prepare('INSERT INTO gallery_items (title, category, media_type, media_url, caption, event_date) VALUES (?, ?, ?, ?, ?, ?)')
    .run(title, category, mediaType, mediaUrl, cleanString(b.caption, 400), cleanString(b.event_date, 40));

  logAudit(req.adminUser!.id, req.adminUser!.username, 'CREATE_GALLERY', 'gallery_items', String(r.lastInsertRowid), title);
  res.status(201).json(db.prepare('SELECT * FROM gallery_items WHERE id = ?').get(Number(r.lastInsertRowid)));
});

app.delete('/api/admin/gallery/:id', requireAdminAuth, requireRole(['super_admin', 'editor']), (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'شناسه نامعتبر است.' });
    return;
  }
  db.prepare('DELETE FROM gallery_items WHERE id = ?').run(id);
  logAudit(req.adminUser!.id, req.adminUser!.username, 'DELETE_GALLERY', 'gallery_items', String(id), 'حذف تصویر/ویدئو');
  res.json({ success: true });
});

// CALENDAR & FAQ CRUD
app.post('/api/admin/calendar', requireAdminAuth, requireRole(['super_admin', 'editor', 'academic_manager']), (req: AuthRequest, res) => {
  const b = req.body ?? {};
  const title = cleanString(b.title, 180);
  const eventDate = cleanString(b.event_date, 40);
  if (!title || !eventDate) {
    res.status(400).json({ error: 'عنوان و تاریخ رویداد الزامی است.' });
    return;
  }
  const r = db
    .prepare('INSERT INTO calendar_events (title, event_date, category, grade_scope, description) VALUES (?, ?, ?, ?, ?)')
    .run(title, eventDate, cleanString(b.category, 80) || 'عمومی', cleanString(b.grade_scope, 80) || 'همه پایه‌ها', cleanString(b.description, 600));
  logAudit(req.adminUser!.id, req.adminUser!.username, 'CREATE_EVENT', 'calendar_events', String(r.lastInsertRowid), title);
  res.status(201).json(db.prepare('SELECT * FROM calendar_events WHERE id = ?').get(Number(r.lastInsertRowid)));
});

app.delete('/api/admin/calendar/:id', requireAdminAuth, requireRole(['super_admin', 'editor', 'academic_manager']), (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'شناسه نامعتبر است.' });
    return;
  }
  db.prepare('DELETE FROM calendar_events WHERE id = ?').run(id);
  res.json({ success: true });
});

app.post('/api/admin/faqs', requireAdminAuth, requireRole(['super_admin', 'editor']), (req: AuthRequest, res) => {
  const b = req.body ?? {};
  const question = cleanString(b.question, 300);
  const answer = cleanString(b.answer, 2000);
  if (!question || !answer) {
    res.status(400).json({ error: 'متن پرسش و پاسخ الزامی است.' });
    return;
  }
  const r = db
    .prepare('INSERT INTO faqs (question, answer, category, display_order) VALUES (?, ?, ?, ?)')
    .run(question, answer, cleanString(b.category, 80) || 'عمومی', Number(b.display_order) || 0);
  res.status(201).json(db.prepare('SELECT * FROM faqs WHERE id = ?').get(Number(r.lastInsertRowid)));
});

app.delete('/api/admin/faqs/:id', requireAdminAuth, requireRole(['super_admin', 'editor']), (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'شناسه نامعتبر است.' });
    return;
  }
  db.prepare('DELETE FROM faqs WHERE id = ?').run(id);
  res.json({ success: true });
});

// CONTACT MESSAGES MANAGEMENT
app.patch('/api/admin/messages/:id/read', requireAdminAuth, (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'شناسه نامعتبر است.' });
    return;
  }
  db.prepare('UPDATE contact_messages SET is_read = 1 WHERE id = ?').run(id);
  res.json({ success: true });
});

app.delete('/api/admin/messages/:id', requireAdminAuth, requireRole(['super_admin', 'editor']), (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'شناسه نامعتبر است.' });
    return;
  }
  db.prepare('DELETE FROM contact_messages WHERE id = ?').run(id);
  res.json({ success: true });
});

// USER MANAGEMENT (Super Admin Only)
app.post('/api/admin/users', requireAdminAuth, requireRole(['super_admin']), (req: AuthRequest, res) => {
  const b = req.body ?? {};
  const username = cleanString(b.username, 50).toLowerCase();
  const fullName = cleanString(b.full_name, 100);
  const role: AdminRole = ['super_admin', 'editor', 'academic_manager'].includes(b.role) ? b.role : 'editor';
  const password = typeof b.password === 'string' ? b.password : '';

  if (!/^[a-z0-9_.-]{3,32}$/.test(username) || !fullName || password.length < 8) {
    res.status(400).json({ error: 'نام کاربری انگلیسی (۳ تا ۳۲ حرف)، نام کامل و رمز عبور حداقل ۸ کاراکتری الزامی است.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM admin_users WHERE username = ?').get(username);
  if (existing) {
    res.status(409).json({ error: 'این نام کاربری قبلاً ثبت شده است.' });
    return;
  }

  const r = db
    .prepare('INSERT INTO admin_users (username, full_name, role, password_hash) VALUES (?, ?, ?, ?)')
    .run(username, fullName, role, hashPassword(password));

  logAudit(req.adminUser!.id, req.adminUser!.username, 'CREATE_USER', 'admin_users', String(r.lastInsertRowid), `${username} (${role})`);
  res.status(201).json(
    db.prepare('SELECT id, username, full_name, role, is_active, created_at, last_login_at FROM admin_users WHERE id = ?').get(Number(r.lastInsertRowid))
  );
});

app.patch('/api/admin/users/:id', requireAdminAuth, requireRole(['super_admin']), (req: AuthRequest, res) => {
  const id = parseIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'شناسه کاربر نامعتبر است.' });
    return;
  }
  const b = req.body ?? {};
  const role = ['super_admin', 'editor', 'academic_manager'].includes(b.role) ? b.role : undefined;
  const isActive = typeof b.is_active === 'boolean' ? (b.is_active ? 1 : 0) : undefined;

  if (id === req.adminUser!.id && isActive === 0) {
    res.status(400).json({ error: 'نمی‌توانید حساب فعال خودتان را غیرفعال کنید.' });
    return;
  }

  if (role) {
    db.prepare('UPDATE admin_users SET role = ? WHERE id = ?').run(role, id);
  }
  if (isActive !== undefined) {
    db.prepare('UPDATE admin_users SET is_active = ? WHERE id = ?').run(isActive, id);
    if (isActive === 0) {
      db.prepare('DELETE FROM admin_sessions WHERE user_id = ?').run(id);
    }
  }
  logAudit(req.adminUser!.id, req.adminUser!.username, 'UPDATE_USER', 'admin_users', String(id), 'تغییر سطح دسترسی یا وضعیت کاربر');
  res.json(db.prepare('SELECT id, username, full_name, role, is_active, created_at, last_login_at FROM admin_users WHERE id = ?').get(id));
});

// ==================== VITE / STATIC SERVING ====================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Beheshti School Portal server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
