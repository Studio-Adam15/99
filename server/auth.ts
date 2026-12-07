import crypto from 'crypto';
import type {NextFunction, Request, Response} from 'express';
import {getSavedAdminHash, saveInitialAdminHashIfEmpty} from './db.ts';

const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32);

function getSigningSecret(): Buffer {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret) {
    return crypto.createHash('sha256').update(envSecret).digest();
  }
  return EPHEMERAL_FALLBACK_SECRET;
}

function getEnvAdminPassword(): string | null {
  const val = process.env.ADMIN_PASSWORD?.trim();
  return val && val.length > 0 ? val : null;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, hexHash] = parts;
  const expected = Buffer.from(hexHash, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (derived.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expected);
}

function verifyEnvPassword(candidate: string, envPassword: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(envPassword).digest();
  return crypto.timingSafeEqual(a, b);
}

export function issueSessionToken(): {token: string; expiresAt: string} {
  const expiresMs = Date.now() + 1000 * 60 * 60 * 12; // 12 hours
  const payload = Buffer.from(
    JSON.stringify({
      sub: '99grill-owner',
      exp: expiresMs,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
  return {
    token: `${payload}.${sig}`,
    expiresAt: new Date(expiresMs).toISOString(),
  };
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    return decoded.sub === '99grill-owner' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export function extractBearerToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return undefined;
  }
  return authHeader.slice('Bearer '.length).trim();
}

export function getAuthStatus(req: Request): {
  configured: boolean;
  mode: 'env' | 'claimed' | 'setup-required';
  authenticated: boolean;
} {
  const envPw = getEnvAdminPassword();
  const savedHash = getSavedAdminHash();
  const configured = Boolean(envPw || savedHash);
  const mode = envPw ? 'env' : savedHash ? 'claimed' : 'setup-required';
  const authenticated = verifySessionToken(extractBearerToken(req));
  return {configured, mode, authenticated};
}

export function handleInitialSetup(password: string): {ok: true; token: string; expiresAt: string} | {ok: false; error: string; status: number} {
  if (getEnvAdminPassword()) {
    return {
      ok: false,
      error: 'Admin password is managed by server environment configuration.',
      status: 403,
    };
  }
  if (getSavedAdminHash()) {
    return {
      ok: false,
      error: 'Owner password has already been claimed. Sign in instead.',
      status: 409,
    };
  }
  if (password.length < 8) {
    return {
      ok: false,
      error: 'Choose a password with at least 8 characters.',
      status: 400,
    };
  }

  const hash = hashPassword(password);
  const saved = saveInitialAdminHashIfEmpty(hash);
  if (!saved) {
    return {
      ok: false,
      error: 'Owner password has already been claimed. Sign in instead.',
      status: 409,
    };
  }
  const session = issueSessionToken();
  return {ok: true, ...session};
}

export function handleAdminLogin(password: string): {ok: true; token: string; expiresAt: string} | {ok: false; error: string; status: number} {
  const envPw = getEnvAdminPassword();
  if (envPw) {
    if (!verifyEnvPassword(password, envPw)) {
      return {ok: false, error: 'Incorrect admin password.', status: 401};
    }
    const session = issueSessionToken();
    return {ok: true, ...session};
  }

  const savedHash = getSavedAdminHash();
  if (!savedHash) {
    return {
      ok: false,
      error: 'No owner password configured yet. Complete first-run setup.',
      status: 403,
    };
  }

  if (!verifyPasswordHash(password, savedHash)) {
    return {ok: false, error: 'Incorrect admin password.', status: 401};
  }

  const session = issueSessionToken();
  return {ok: true, ...session};
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifySessionToken(token)) {
    res.status(401).json({error: 'Admin authentication required.'});
    return;
  }
  next();
}
