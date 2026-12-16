import { NextRequest, NextResponse } from 'next/server'
import { generateRegistrationOptions } from '@simplewebauthn/server'
import { requireCoordinator } from '@/lib/coordinator-mfa-guard'
import { RP_NAME, db, relyingParty, signFlow } from '@/lib/coordinator-mfa'

export const dynamic = 'force-dynamic'

/** kind=security_key: YubiKey ou outra chave USB/NFC. kind=biometric: Touch ID, Face ID, Windows Hello. */
export async function POST(request: NextRequest) {
  const me = requireCoordinator(request)
  if (!me) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 })
  const { kind } = await request.json().catch(() => ({}))
  if (kind !== 'security_key' && kind !== 'biometric') return NextResponse.json({ message: 'Tipo inválido' }, { status: 400 })
  const rp = relyingParty(request)
  if (!rp) return NextResponse.json({ message: 'Abra o painel pelo endereço oficial (https) para cadastrar.' }, { status: 400 })

  const { data: existing } = await db()
    .from('coordinator_mfa_factors')
    .select('credential_id, transports')
    .eq('coordinator_id', me.userId)
    .not('credential_id', 'is', null)

  const options = await generateRegistrationOptions({
    rpName: RP_NAME,
    rpID: rp.rpID,
    userID: new TextEncoder().encode(me.userId),
    userName: me.email || me.userId,
    userDisplayName: 'Coordenação NAF',
    attestationType: 'none',
    timeout: 120_000,
    excludeCredentials: (existing || []).map((c: any) => ({ id: c.credential_id, transports: c.transports || undefined })),
    authenticatorSelection:
      kind === 'biometric'
        ? { authenticatorAttachment: 'platform', residentKey: 'preferred', userVerification: 'required' }
        : { authenticatorAttachment: 'cross-platform', residentKey: 'discouraged', userVerification: 'preferred' },
  })
  const challengeToken = signFlow('webauthn-reg', { sub: me.userId, ch: options.challenge, kind }, 5)
  return NextResponse.json({ options, challengeToken })
}
