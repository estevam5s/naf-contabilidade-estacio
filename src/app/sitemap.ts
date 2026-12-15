import type { MetadataRoute } from 'next'

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://naf.ltdestacio.com.br'

const ROUTES: { path: string; priority: number; freq: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { path: '', priority: 1, freq: 'weekly' },
  { path: '/naf-services', priority: 0.9, freq: 'monthly' },
  { path: '/naf-scheduling', priority: 0.9, freq: 'weekly' },
  { path: '/schedule', priority: 0.8, freq: 'weekly' },
  { path: '/about-naf', priority: 0.7, freq: 'monthly' },
  { path: '/eligibility', priority: 0.7, freq: 'monthly' },
  { path: '/fiscal-guides', priority: 0.7, freq: 'monthly' },
  { path: '/guides', priority: 0.6, freq: 'monthly' },
  { path: '/services', priority: 0.6, freq: 'monthly' },
  { path: '/faq', priority: 0.6, freq: 'monthly' },
  { path: '/contact', priority: 0.6, freq: 'yearly' },
  { path: '/student-login-simple', priority: 0.4, freq: 'yearly' },
  { path: '/student-register', priority: 0.4, freq: 'yearly' },
  { path: '/privacy-policy', priority: 0.2, freq: 'yearly' },
  { path: '/terms-of-service', priority: 0.2, freq: 'yearly' }
]

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  return ROUTES.map((r) => ({ url: `${SITE_URL}${r.path}`, lastModified: now, changeFrequency: r.freq, priority: r.priority }))
}
