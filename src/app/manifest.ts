import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'NAF Estácio · Núcleo de Apoio Contábil Fiscal',
    short_name: 'NAF Estácio',
    description: 'Orientação fiscal gratuita do NAF Estácio Florianópolis.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#00c0f3',
    lang: 'pt-BR',
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/brand/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ]
  }
}
