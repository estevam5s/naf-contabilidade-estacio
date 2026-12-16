import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const fetchCache = 'force-no-store'

export const dynamic = 'force-dynamic'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/** Contagens das anotações, calculadas direto da tabela (a função SQL antiga não existe no banco). */
export async function GET(_request: NextRequest) {
  try {
    const { data, error } = await supabase
      .from('coordinator_notes')
      .select('status, is_pinned, is_favorite')
    if (error) throw error
    const rows = (data || []) as { status?: string | null; is_pinned?: boolean | null; is_favorite?: boolean | null }[]
    const st = (r: { status?: string | null }) => String(r.status || '').toUpperCase()
    const stats = {
      total_notes: rows.length,
      active_notes: rows.filter((r) => st(r) === 'ACTIVE').length,
      archived_notes: rows.filter((r) => st(r) === 'ARCHIVED').length,
      pinned_notes: rows.filter((r) => r.is_pinned).length,
      favorite_notes: rows.filter((r) => r.is_favorite).length,
    }
    return NextResponse.json({ stats })
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error)
    return NextResponse.json({ error: 'Erro ao buscar estatísticas' }, { status: 500 })
  }
}
