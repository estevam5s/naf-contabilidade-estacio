/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    dirs: ['src', 'pages', 'components', 'lib', 'utils'], // Especifica os diretórios para lint
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    serverComponentsExternalPackages: ['bcryptjs', '@sparticuz/chromium', 'playwright-core'],
    outputFileTracingIncludes: {
      'app/api/automation/run/route': [
        './node_modules/@sparticuz/chromium/bin/**'
      ]
    }
  },
  images: {
    domains: ['localhost', 'naf.ltdestacio.com.br'],
    unoptimized: true
  },
  trailingSlash: false,
  poweredByHeader: false,
  // painéis antigos (NextAuth/Prisma, sem banco) foram unificados no painel da coordenação
  async redirects() {
    return [
      { source: '/dashboard', destination: '/coordinator-dashboard', permanent: false },
      { source: '/dashboard/:path*', destination: '/coordinator-dashboard', permanent: false },
      { source: '/coordenador', destination: '/coordinator-dashboard', permanent: false },
      { source: '/monitor', destination: '/coordinator-dashboard', permanent: false },
      { source: '/naf-management', destination: '/coordinator-dashboard', permanent: false },
      { source: '/naf-login', destination: '/coordinator-login', permanent: false },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' }
        ]
      }
    ];
  }
};

module.exports = nextConfig;
