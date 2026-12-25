import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { getHiddenThemeById } from '@/themes/hiddenRegistry.server';
import { GameRoom } from '@/types/game';

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code')?.trim() ?? '';
  if (!code) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const { data } = await supabase
    .from('rooms')
    .select('data')
    .eq('code', code)
    .maybeSingle();

  const room = data?.data as GameRoom | undefined;
  const themeId = room?.themeId;
  if (!themeId) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const theme = getHiddenThemeById(themeId);
  if (!theme) {
    return NextResponse.json({
      ok: true,
      themeId,
    });
  }

  const hydratedTheme = {
    ...theme,
    brandLogoUrl: theme.brandLogoUrl
      ? `${theme.brandLogoUrl}&room=${encodeURIComponent(code)}`
      : undefined,
  };

  return NextResponse.json({
    ok: true,
    themeId: theme.id,
    theme: hydratedTheme,
  });
}
