import { NextRequest, NextResponse } from 'next/server'
import { verifyRegistrationResponse } from '@simplewebauthn/server'
import { isoBase64URL } from '@simplewebauthn/server/helpers'
import { recoveryForFirstFactor, requireCoordinator } from '@/lib/coordinator-mfa-guard'
import { db, logMfa, readFlow, relyingParty } from '@/lib/coordinator-mfa'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  const me = requireCoordinator(request)
  if (!me) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 })
  const { challengeToken, response, name } = await request.json().catch(() => ({}))
  const flow = readFlow<{ ch: string; kind: 'security_key' | 'biometric' }>(challengeToken, 'webauthn-reg')
  if (!flow || flow.sub !== me.userId) return NextResponse.json({ message: 'Cadastro expirado. Tente de novo.' }, { status: 400 })
  const rp = relyingParty(request)
  if (!rp) return NextResponse.json({ message: 'Origem não permitida.' }, { status: 400 })

  try {
    const v = await verifyRegistrationResponse({
      response,
      expectedChallenge: flow.ch,
      expectedOrigin: rp.origin,
      expectedRPID: rp.rpID,
      requireUserVerification: flow.kind === 'biometric',
    })
    if (!v.verified || !v.registrationInfo) throw new Error('não verificado')
    const { credential, credentialDeviceType, credentialBackedUp } = v.registrationInfo
    const fallback = flow.kind === 'biometric' ? 'Biometria deste aparelho' : 'Chave de segurança'
    const { error } = await db().from('coordinator_mfa_factors').insert({
      coordinator_id: me.userId,
      kind: flow.kind,
      name: String(name || fallback).slice(0, 60),
      credential_id: credential.id,
      public_key: isoBase64URL.fromBuffer(credential.publicKey),
      counter: credential.counter,
      transports: credential.transports || response?.response?.transports || null,
      device_type: credentialDeviceType,
      backed_up: credentialBackedUp,
      confirmed: true,
    })
    if (error) throw new Error(error.message)
    await logMfa(request, me.userId, 'fator_adicionado', fallback)
    return NextResponse.json({ ok: true, recoveryCodes: await recoveryForFirstFactor(me.userId) })
  } catch (e) {
    await logMfa(request, me.userId, 'cadastro_webauthn_falhou', String((e as Error).message).slice(0, 200))
    return NextResponse.json({ message: 'O aparelho não confirmou o cadastro. Tente de novo.' }, { status: 400 })
  }
}
