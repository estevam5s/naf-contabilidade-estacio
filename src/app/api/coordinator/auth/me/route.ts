import { NextRequest, NextResponse } from 'next/server'
import { supabase as supabaseClient } from '@/lib/supabase'

// o cliente pode ser o mock em dev sem chave; aqui só usamos a API do PostgREST
const supabase = supabaseClient as any
import { readCoordinator } from '@/lib/coordinator-guard'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function GET(request: NextRequest) {
  const claims = readCoordinator(request)
  if (!claims) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const { data: user } = await supabase
    .from('coordinator_users')
    .select('id, email, last_login, created_at, is_active')
    .eq('id', claims.userId)
    .maybeSingle()

  if (!user || user.is_active === false) {
    return NextResponse.json({ error: 'Conta inativa ou inexistente' }, { status: 401 })
  }

  const local = String(user.email).split('@')[0] || 'Coordenação'
  const name = local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')

  return NextResponse.json({
    user: { id: user.id, email: user.email, name, role: 'coordinator', lastLogin: user.last_login, createdAt: user.created_at },
  })
}
