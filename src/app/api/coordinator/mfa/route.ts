import { NextRequest, NextResponse } from 'next/server'
import { requireCoordinator } from '@/lib/coordinator-mfa-guard'
import { db, listFactors, publicFactor, recoveryLeft } from '@/lib/coordinator-mfa'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

/** Situação da verificação em duas etapas do coordenador logado. */
export async function GET(request: NextRequest) {
  const me = requireCoordinator(request)
  if (!me) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 })
  const factors = await listFactors(me.userId)
  const { data: events } = await db()
    .from('coordinator_mfa_events')
    .select('event, detail, ip, user_agent, created_at')
    .eq('coordinator_id', me.userId)
    .order('created_at', { ascending: false })
    .limit(15)
  return NextResponse.json({
    enabled: factors.length > 0,
    factors: factors.map(publicFactor),
    recoveryLeft: await recoveryLeft(me.userId),
    events: events || [],
  })
}
