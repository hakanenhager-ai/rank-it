import { NextRequest, NextResponse } from 'next/server';
import { verifyThemeToken } from '@/lib/themeSecurity.server';
import { getHiddenThemeById } from '@/themes/hiddenRegistry.server';

export async function POST(req: NextRequest) {
  let token = '';
  try {
    const body = (await req.json()) as { token?: unknown };
    token = typeof body.token === 'string' ? body.token : '';
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const verified = verifyThemeToken(token);
  if (!verified) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const theme = getHiddenThemeById(verified.themeId);
  if (!theme) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const hydratedTheme = {
    ...theme,
    brandLogoUrl: theme.brandLogoUrl
      ? `${theme.brandLogoUrl}&token=${encodeURIComponent(token)}`
      : undefined,
  };

  return NextResponse.json({
    ok: true,
    theme: hydratedTheme,
  });
}
