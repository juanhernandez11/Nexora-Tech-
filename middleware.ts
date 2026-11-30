import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';

// ─── next-intl middleware ───────────────────────────────────────────────────
const intlMiddleware = createMiddleware({
  locales: ['es', 'en'],
  defaultLocale: 'es',
  localePrefix: 'as-needed',
  localeDetection: false,
});

// ─── Protección del panel admin ────────────────────────────────────────────
// Cookie "admin_session" emitida por POST /api/admin/login.
// /admin/login queda público; el resto de /admin/* exige sesión válida.
const ADMIN_COOKIE = 'admin_session';

function isAdminRoute(pathname: string): boolean {
  return /^(\/[a-z]{2})?\/admin(\/|$)/.test(pathname);
}

function isAdminLoginRoute(pathname: string): boolean {
  return /^(\/[a-z]{2})?\/admin\/login\/?$/.test(pathname);
}

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (isAdminRoute(pathname) && !isAdminLoginRoute(pathname)) {
    const session = req.cookies.get(ADMIN_COOKIE);
    const expectedToken = process.env.ADMIN_SESSION_TOKEN;

    const authorized =
      !!expectedToken &&
      !!session?.value &&
      session.value === expectedToken;

    if (!authorized) {
      const loginUrl = req.nextUrl.clone();
      loginUrl.pathname = '/admin/login';
      loginUrl.search = '';
      return NextResponse.redirect(loginUrl);
    }
  }

  return intlMiddleware(req);
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
