import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const isDev = process.env.NODE_ENV === 'development';

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    // Sin remotePatterns: este proyecto no carga imágenes de dominios externos.
    // Si en el futuro se necesita, listar explícitamente cada hostname permitido.
  },
  experimental: {
    serverComponentsExternalPackages: ['nodemailer'],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options',        value: 'nosniff' },
          { key: 'X-XSS-Protection',               value: '1; mode=block' },
          { key: 'X-Frame-Options',                value: 'DENY' },
          { key: 'Referrer-Policy',                value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',             value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security',      value: 'max-age=63072000; includeSubDomains; preload' },
          // CSP: 'unsafe-eval' solo se incluye en desarrollo porque el HMR de
          // webpack (react-refresh) lo necesita para source maps y hot-reload.
          // En producción (NODE_ENV=production / Netlify build) se omite.
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com https://pagead2.googlesyndication.com https://www.google-analytics.com`,
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: https:",
              "connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://stats.g.doubleclick.net https://region1.google-analytics.com",
              "frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com",
              "frame-ancestors 'none'",
            ].join('; '),
          },
        ],
      },
      // Cache-Control para assets estáticos — mejora LCP y reduce crawl de recursos
      {
        source: '/favicon.svg',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/og-image.jpg',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
