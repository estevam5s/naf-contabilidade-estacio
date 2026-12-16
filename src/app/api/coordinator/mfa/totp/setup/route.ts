import { NextRequest, NextResponse } from 'next/server'
import QRCode from 'qrcode'
import { requireCoordinator } from '@/lib/coordinator-mfa-guard'
import { encryptSecret, newTotp, signFlow } from '@/lib/coordinator-mfa'

export const dynamic = 'force-dynamic'

/** Gera um segredo novo e o QR code. Nada é gravado até o coordenador confirmar um código. */
export async function POST(request: NextRequest) {
  const me = requireCoordinator(request)
  if (!me) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 })
  const { base32, uri } = newTotp(me.email || 'coordenacao')
  const qr = await QRCode.toDataURL(uri, { margin: 1, width: 220, errorCorrectionLevel: 'M' })
  const setupToken = signFlow('totp-setup', { sub: me.userId, s: encryptSecret(base32) }, 10)
  return NextResponse.json({ secret: base32, uri, qr, setupToken })
}
