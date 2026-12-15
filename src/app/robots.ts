import type { MetadataRoute } from 'next'

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://naf.ltdestacio.com.br'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/coordinator-dashboard', '/coordenador', '/dashboard', '/monitor', '/naf-management', '/student-portal']
    }],
    sitemap: `${SITE_URL}/sitemap.xml`
  }
}
