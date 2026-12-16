import { NextRequest, NextResponse } from 'next/server'
import { checkPassword, requireCoordinator } from '@/lib/coordinator-mfa-guard'
import { db, listFactors, logMfa } from '@/lib/coordinator-mfa'

export const dynamic = 'force-dynamic'

/** Renomear um método. */
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const me = requireCoordinator(request)
  if (!me) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 })
  const { name } = await request.json().catch(() => ({}))
  const clean = String(name || '').trim().slice(0, 60)
  if (!clean) return NextResponse.json({ message: 'Informe um nome.' }, { status: 400 })
  const { data } = await db().from('coordinator_mfa_factors').update({ name: clean }).eq('id', params.id).eq('coordinator_id', me.userId).select('id')
  if (!data?.length) return NextResponse.json({ message: 'Método não encontrado.' }, { status: 404 })
  return NextResponse.json({ ok: true })
}

/** Remover um método. Pede a senha; ao remover o último, os códigos de recuperação também saem. */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const me = requireCoordinator(request)
  if (!me) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 })
  const { password } = await request.json().catch(() => ({}))
  if (!(await checkPassword(me.userId, password))) return NextResponse.json({ message: 'Senha incorreta.' }, { status: 403 })
  const sb = db()
  const { data } = await sb.from('coordinator_mfa_factors').delete().eq('id', params.id).eq('coordinator_id', me.userId).select('name')
  if (!data?.length) return NextResponse.json({ message: 'Método não encontrado.' }, { status: 404 })
  const left = await listFactors(me.userId)
  if (!left.length) await sb.from('coordinator_mfa_recovery_codes').delete().eq('coordinator_id', me.userId)
  await logMfa(request, me.userId, 'fator_removido', data[0].name)
  return NextResponse.json({ ok: true, enabled: left.length > 0 })
}
