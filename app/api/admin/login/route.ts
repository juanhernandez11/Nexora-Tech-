import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';

/**
 * POST /api/admin/login
 *
 * Body: { password: string }
 *
 * Si la contraseña coincide con ADMIN_PASSWORD (variable de entorno),
 * emite la cookie "admin_session" con el token ADMIN_SESSION_TOKEN.
 * El middleware verifica esa cookie antes de renderizar cualquier ruta /admin/*.
 *
 * Variables de entorno requeridas:
 *   ADMIN_PASSWORD       — contraseña que escribe el admin en el login
 *   ADMIN_SESSION_TOKEN  — token opaco (UUID v4 o random bytes en base64)
 *                          que se almacena en la cookie HttpOnly
 */
export async function POST(req: NextRequest) {
  const { password } = await req.json().catch(() => ({}));

  const expectedPassword = process.env.ADMIN_PASSWORD ?? '';
  const sessionToken     = process.env.ADMIN_SESSION_TOKEN ?? '';

  if (!expectedPassword || !sessionToken) {
    return NextResponse.json(
      { success: false, message: 'Admin auth not configured.' },
      { status: 503 }
    );
  }

  const a = Buffer.from(typeof password === 'string' ? password : '');
  const b = Buffer.from(expectedPassword);
  const valid =
    a.length === b.length && timingSafeEqual(a, b);

  if (!valid) {
    // Mismo status para contraseña incorrecta y ausente → no revela información
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  const res = NextResponse.json({ success: true });

  res.cookies.set('admin_session', sessionToken, {
    httpOnly: true,
    // En local (http) secure:true impide que el navegador guarde la cookie
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8,
  });

  return res;
}
