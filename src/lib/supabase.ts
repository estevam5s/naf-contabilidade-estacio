import { createClient } from '@supabase/supabase-js'
import { mockSupabaseAdmin } from './mock-supabase'

// Configuração do Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

// Usar Supabase real se credenciais estiverem configuradas, senão usar mock
const USE_MOCK = !supabaseUrl || !supabaseServiceKey || supabaseUrl.trim() === '' || supabaseServiceKey.trim() === ''

// Log de debug para verificar configuração (apenas em desenvolvimento)
if (process.env.NODE_ENV === 'development') {
  console.log('🔧 Supabase config:', {
    hasUrl: !!supabaseUrl,
    urlPrefix: supabaseUrl ? supabaseUrl.substring(0, 30) + '...' : 'N/A',
    hasServiceKey: !!supabaseServiceKey,
    useMock: USE_MOCK,
    environment: process.env.NODE_ENV
  })
}

// Este módulo é exclusivo do servidor (rotas de API e Server Components).
// Com RLS ligado em todas as tabelas, só a chave secreta acessa os dados;
// o navegador nunca importa este arquivo.
if (typeof window !== 'undefined') {
  throw new Error('@/lib/supabase é server-only: use as rotas /api no cliente.')
}

const safeSupabaseAdmin = USE_MOCK
  ? mockSupabaseAdmin
  : createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      },
      // Sem isto, o Next guarda em cache as leituras feitas em rotas GET e devolve dado velho
      global: { fetch: (input: RequestInfo | URL, init?: RequestInit) => fetch(input, { ...init, cache: 'no-store' }) }
    })

export const supabase = safeSupabaseAdmin
export const supabaseAdmin = safeSupabaseAdmin

export interface CoordinatorUser {
  id: string
  email: string
  password: string
  created_at: string
  last_login?: string
  is_active: boolean
}

export interface CoordinatorSession {
  id: string
  user_id: string
  token: string
  expires_at: string
  created_at: string
}