import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { db } from './db.ts';

export type AdminRole = 'super_admin' | 'editor' | 'academic_manager';

export interface AdminUserRecord {
  id: number;
  username: string;
  full_name: string;
  role: AdminRole;
  is_active: number;
  created_at: string;
  last_login_at: string | null;
}

export interface AuthRequest extends Request {
  adminUser?: AdminUserRecord;
  tokenId?: string;
}

// Keep session secret strictly in server-side env with secure in-memory random fallback
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function signPayload(payloadB64: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
}

export function createSessionToken(userId: number): { token: string; tokenId: string; expiresAt: number } {
  const tokenId = crypto.randomUUID();
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  db.prepare('INSERT INTO admin_sessions (token_id, user_id, expires_at) VALUES (?, ?, ?)').run(
    tokenId,
    userId,
    expiresAt
  );
  const payload = JSON.stringify({ tid: tokenId, uid: userId, exp: expiresAt });
  const payloadB64 = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = signPayload(payloadB64);
  return { token: `${payloadB64}.${sig}`, tokenId, expiresAt };
}

export function revokeSessionToken(tokenId: string): void {
  db.prepare('DELETE FROM admin_sessions WHERE token_id = ?').run(tokenId);
}

export function isBootstrapEnvPasswordActive(): boolean {
  return Boolean(process.env.ADMIN_BOOTSTRAP_PASSWORD && process.env.ADMIN_BOOTSTRAP_PASSWORD.trim().length >= 6);
}

export function getAdminUserCount(): number {
  const row = db.prepare('SELECT COUNT(*) AS cnt FROM admin_users').get() as { cnt: number };
  return row.cnt;
}

export function logAudit(
  userId: number | null,
  username: string,
  action: string,
  entityType: string,
  entityId = '',
  details = ''
): void {
  db.prepare(
    'INSERT INTO audit_logs (user_id, username, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(userId, username, action, entityType, entityId, details);
}

export function requireAdminAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'احراز هویت الزامی است. لطفاً وارد پنل مدیریت شوید.' });
    return;
  }

  const rawToken = authHeader.slice('Bearer '.length).trim();
  const dotIdx = rawToken.indexOf('.');
  if (dotIdx <= 0) {
    res.status(401).json({ error: 'نشست کاربری نامعتبر است.' });
    return;
  }

  const payloadB64 = rawToken.slice(0, dotIdx);
  const providedSig = rawToken.slice(dotIdx + 1);
  const expectedSig = signPayload(payloadB64);

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    res.status(401).json({ error: 'امضای نشست معتبر نیست.' });
    return;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      tid: string;
      uid: number;
      exp: number;
    };

    if (!parsed.tid || !parsed.uid || Date.now() > parsed.exp) {
      res.status(401).json({ error: 'مدت زمان نشست شما به پایان رسیده است. لطفاً مجدداً وارد شوید.' });
      return;
    }

    const sessionRow = db
      .prepare('SELECT token_id, user_id, expires_at FROM admin_sessions WHERE token_id = ?')
      .get(parsed.tid) as { token_id: string; user_id: number; expires_at: number } | undefined;

    if (!sessionRow || sessionRow.user_id !== parsed.uid || Date.now() > sessionRow.expires_at) {
      res.status(401).json({ error: 'نشست کاربری منقضی یا لغو شده است.' });
      return;
    }

    const userRow = db
      .prepare(
        'SELECT id, username, full_name, role, is_active, created_at, last_login_at FROM admin_users WHERE id = ?'
      )
      .get(parsed.uid) as AdminUserRecord | undefined;

    if (!userRow || userRow.is_active !== 1) {
      res.status(403).json({ error: 'حساب کاربری غیرفعال است یا دسترسی ندارد.' });
      return;
    }

    req.adminUser = userRow;
    req.tokenId = parsed.tid;
    next();
  } catch {
    res.status(401).json({ error: 'توکن نشست نامعتبر است.' });
  }
}

export function requireRole(allowedRoles: AdminRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.adminUser) {
      res.status(401).json({ error: 'احراز هویت الزامی است.' });
      return;
    }
    if (!allowedRoles.includes(req.adminUser.role)) {
      res.status(403).json({ error: 'شما مجوز انجام این عملیات را ندارید.' });
      return;
    }
    next();
  };
}
