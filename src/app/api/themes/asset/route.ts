import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { verifyThemeToken } from '@/lib/themeSecurity.server';
import { GameRoom } from '@/types/game';

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id')?.trim() ?? '';
  const token = req.nextUrl.searchParams.get('token')?.trim() ?? '';
  const roomCode = req.nextUrl.searchParams.get('room')?.trim() ?? '';

  if (id !== 'cellmark') {
    return new NextResponse('Not found', { status: 404 });
  }

  let authorized = false;

  if (token) {
    const verified = verifyThemeToken(token);
    if (verified?.themeId === id) {
      authorized = true;
    }
  }

  if (!authorized && roomCode) {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data } = await supabase
        .from('rooms')
        .select('data')
        .eq('code', roomCode)
        .maybeSingle();
      const room = data?.data as GameRoom | undefined;
      if (room?.themeId === id) {
        authorized = true;
      }
    }
  }

  if (!authorized) {
    return new NextResponse('Forbidden', { status: 403 });
  }

  const assetPath = path.join(
    process.cwd(),
    'src',
    'themes',
    'private-assets',
    'cellmark-logo-color.png'
  );

  try {
    const bytes = await fs.readFile(assetPath);
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}
