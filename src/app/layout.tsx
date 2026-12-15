import type { Metadata, Viewport } from 'next'
import React from 'react'
import './globals.css'
import { Providers } from '@/components/providers'
import ScrollToTop from '@/components/ScrollToTop'
import ChatWidget from '@/components/chat/ChatWidget'
import { ChunkErrorHandler } from '@/components/ChunkErrorHandler'
import HideOnPanels from '@/components/HideOnPanels'

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://naf.ltdestacio.com.br'
const DESCRIPTION =
  'Núcleo de Apoio Contábil e Fiscal da Estácio Florianópolis: orientação gratuita sobre imposto de renda, MEI, CPF e outras questões fiscais, com atendimento feito por estudantes de Ciências Contábeis.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'NAF - Núcleo de Apoio Contábil Fiscal',
    template: '%s · NAF Estácio'
  },
  description: DESCRIPTION,
  applicationName: 'NAF Estácio',
  keywords: ['NAF', 'Estácio', 'Florianópolis', 'imposto de renda', 'MEI', 'CPF', 'Receita Federal', 'apoio contábil gratuito'],
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: SITE_URL,
    siteName: 'NAF Estácio Florianópolis',
    title: 'NAF - Núcleo de Apoio Contábil Fiscal',
    description: DESCRIPTION
  },
  twitter: { card: 'summary', title: 'NAF - Núcleo de Apoio Contábil Fiscal', description: DESCRIPTION },
  robots: { index: true, follow: true }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0b0b' }
  ]
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="font-sans antialiased bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100" suppressHydrationWarning>
        <Providers>
          <div className="min-h-screen flex flex-col">
            <ChunkErrorHandler />
            <div className="flex-1 flex flex-col">
              {children}
            </div>
          </div>
          <HideOnPanels>
            <ChatWidget />
            <ScrollToTop />
          </HideOnPanels>
        </Providers>
      </body>
    </html>
  )
}
