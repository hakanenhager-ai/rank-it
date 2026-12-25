import crypto from 'node:crypto';

interface RateLimitBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateLimitBucket>();

function getSigningSecret(): string {
  return (
    process.env.THEME_SIGNING_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    'rank-it-ephemeral-dev-secret-set-THEME_SIGNING_SECRET'
  );
}

export function parseThemeCodes(raw = process.env.THEME_CODES): Record<string, string> {
  if (!raw || !raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const normalized: Record<string, string> = {};
    for (const [themeId, code] of Object.entries(parsed)) {
      if (typeof code === 'string' && code.trim()) {
        normalized[themeId.trim().toLowerCase()] = code.trim().toLowerCase();
      }
    }
    return normalized;
  } catch {
    return {};
  }
}

export function matchThemeCode(
  inputCode: string,
  codesMap = parseThemeCodes()
): string | null {
  const normalized = inputCode.trim().toLowerCase();
  if (!normalized) return null;

  for (const [themeId, expected] of Object.entries(codesMap)) {
    const a = Buffer.from(normalized, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return themeId;
    }
  }
  return null;
}

export function signThemeToken(themeId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ themeId, iat: Date.now() }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyThemeToken(token: string): { themeId: string } | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    ) as { themeId?: unknown };
    if (typeof decoded.themeId === 'string' && decoded.themeId.trim()) {
      return { themeId: decoded.themeId.trim() };
    }
    return null;
  } catch {
    return null;
  }
}

export function checkRateLimit(
  clientKey: string,
  maxAttempts = 5,
  windowMs = 60_000,
  now = Date.now()
): { allowed: boolean; retryAfterSeconds: number } {
  const bucket = rateBuckets.get(clientKey) ?? { timestamps: [] };
  const recent = bucket.timestamps.filter((ts) => now - ts < windowMs);

  if (recent.length >= maxAttempts) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((windowMs - (now - oldest)) / 1000)
    );
    bucket.timestamps = recent;
    rateBuckets.set(clientKey, bucket);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  bucket.timestamps = recent;
  rateBuckets.set(clientKey, bucket);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function resetRateLimitsForTest(): void {
  rateBuckets.clear();
}
