import { NextRequest, NextResponse } from 'next/server'
import { generateAuthenticationOptions } from '@simplewebauthn/server'
import { listFactors, readFlow, relyingParty, signFlow } from '@/lib/coordinator-mfa'

export const dynamic = 'force-dynamic'

/** Desafio WebAuthn para a 2ª etapa do login (YubiKey ou biometria). */
export async function POST(request: NextRequest) {
  const { mfaToken, kind } = await request.json().catch(() => ({}))
  const flow = readFlow(mfaToken, 'mfa-login')
  if (!flow?.sub) return NextResponse.json({ message: 'Etapa expirada. Entre com a senha de novo.' }, { status: 401 })
  const rp = relyingParty(request)
  if (!rp) return NextResponse.json({ message: 'Origem não permitida para chave de segurança.' }, { status: 400 })

  const creds = (await listFactors(flow.sub)).filter(
    (f) => f.credential_id && (kind ? f.kind === kind : f.kind !== 'totp')
  )
  if (!creds.length) return NextResponse.json({ message: 'Nenhuma chave cadastrada para este método.' }, { status: 404 })

  const options = await generateAuthenticationOptions({
    rpID: rp.rpID,
    userVerification: kind === 'biometric' ? 'required' : 'preferred',
    allowCredentials: creds.map((c) => ({ id: c.credential_id!, transports: (c.transports || undefined) as any })),
  })
  const challengeToken = signFlow('webauthn-auth', { sub: flow.sub, ch: options.challenge }, 5)
  return NextResponse.json({ options, challengeToken })
}
