import { NextRequest, NextResponse } from 'next/server'
import { checkPassword, requireCoordinator, rotateRecoveryCodes } from '@/lib/coordinator-mfa-guard'
import { listFactors, logMfa } from '@/lib/coordinator-mfa'

export const dynamic = 'force-dynamic'

/** Gera 10 códigos de recuperação novos (os antigos deixam de valer). Pede a senha. */
export async function POST(request: NextRequest) {
  const me = requireCoordinator(request)
  if (!me) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 })
  const { password } = await request.json().catch(() => ({}))
  if (!(await checkPassword(me.userId, password))) return NextResponse.json({ message: 'Senha incorreta.' }, { status: 403 })
  if (!(await listFactors(me.userId)).length) return NextResponse.json({ message: 'Ative um método antes.' }, { status: 400 })
  const codes = await rotateRecoveryCodes(me.userId)
  await logMfa(request, me.userId, 'codigos_recuperacao_gerados')
  return NextResponse.json({ recoveryCodes: codes })
}
