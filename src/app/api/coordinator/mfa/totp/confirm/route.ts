import { NextRequest, NextResponse } from 'next/server'
import { recoveryForFirstFactor, requireCoordinator } from '@/lib/coordinator-mfa-guard'
import { checkTotp, db, decryptSecret, logMfa, readFlow } from '@/lib/coordinator-mfa'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  const me = requireCoordinator(request)
  if (!me) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 })
  const { setupToken, code, name } = await request.json().catch(() => ({}))
  const flow = readFlow<{ s: string }>(setupToken, 'totp-setup')
  if (!flow || flow.sub !== me.userId) return NextResponse.json({ message: 'Configuração expirada. Gere um novo QR code.' }, { status: 400 })
  if (!checkTotp(decryptSecret(flow.s), code)) {
    return NextResponse.json({ message: 'Código não confere. Digite o código que aparece agora no aplicativo.' }, { status: 400 })
  }
  const { error } = await db().from('coordinator_mfa_factors').insert({
    coordinator_id: me.userId,
    kind: 'totp',
    name: String(name || 'Aplicativo autenticador').slice(0, 60),
    totp_secret_enc: flow.s,
    confirmed: true,
  })
  if (error) return NextResponse.json({ message: 'Não foi possível salvar.' }, { status: 500 })
  await logMfa(request, me.userId, 'fator_adicionado', 'Aplicativo autenticador')
  return NextResponse.json({ ok: true, recoveryCodes: await recoveryForFirstFactor(me.userId) })
}
