import crypto from 'node:crypto';

function getSigningSecret(): string {
  return (
    process.env.THEME_SIGNING_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    'rank-it-ephemeral-dev-secret-set-THEME_SIGNING_SECRET'
  );
}

export function getExpectedPremiumTestCode(): string {
  return (process.env.PREMIUM_TEST_CODE?.trim() || 'RANKITTEST').toLowerCase();
}

export function matchPremiumTestCode(inputCode: string): boolean {
  const normalized = inputCode.trim().toLowerCase();
  const expected = getExpectedPremiumTestCode();
  if (!normalized || !expected) return false;
  const a = Buffer.from(normalized, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function signPremiumToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ tier: 'premium', iat: Date.now() }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}
