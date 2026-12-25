import { NextRequest, NextResponse } from 'next/server';
import {
  checkRateLimit,
  matchThemeCode,
  signThemeToken,
} from '@/lib/themeSecurity.server';
import { getHiddenThemeById } from '@/themes/hiddenRegistry.server';

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`theme-unlock:${ip}`, 5, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: 'rate_limited' },
      {
        status: 429,
        headers: { 'Retry-After': String(limit.retryAfterSeconds) },
      }
    );
  }

  let code = '';
  try {
    const body = (await req.json()) as { code?: unknown };
    code = typeof body.code === 'string' ? body.code : '';
  } catch {
    return NextResponse.json(
      { ok: false, error: 'invalid_code' },
      { status: 400 }
    );
  }

  const matchedId = matchThemeCode(code);
  const theme = matchedId ? getHiddenThemeById(matchedId) : undefined;

  if (!matchedId || !theme) {
    return NextResponse.json(
      { ok: false, error: 'invalid_code' },
      { status: 400 }
    );
  }

  const token = signThemeToken(theme.id);
  const hydratedTheme = {
    ...theme,
    brandLogoUrl: theme.brandLogoUrl
      ? `${theme.brandLogoUrl}&token=${encodeURIComponent(token)}`
      : undefined,
  };

  return NextResponse.json({
    ok: true,
    token,
    theme: hydratedTheme,
  });
}
