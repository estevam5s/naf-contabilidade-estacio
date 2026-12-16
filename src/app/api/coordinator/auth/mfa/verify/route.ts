import { NextRequest, NextResponse } from 'next/server'
import { verifyAuthenticationResponse } from '@simplewebauthn/server'
import { isoBase64URL } from '@simplewebauthn/server/helpers'
import { rateLimit, clientIp } from '@/lib/rate-limit'
import { issueCoordinatorSession, logFailedLogin } from '@/lib/coordinator-issue-session'
import { checkTotp, db, decryptSecret, hashRecovery, listFactors, logMfa, readFlow, relyingParty } from '@/lib/coordinator-mfa'

export const dynamic = 'force-dynamic'

const fail = (message: string, status = 401) => NextResponse.json({ message }, { status })

/** 2ª etapa do login: código do app, chave/biometria (WebAuthn) ou código de recuperação. */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}))
  const flow = readFlow(body.mfaToken, 'mfa-login')
  if (!flow?.sub) return fail('Etapa expirada. Entre com a senha de novo.')
  const userId = flow.sub

  const rl = await rateLimit(`coord-mfa:${userId}:${clientIp(request)}`, 8, 5 * 60_000)
  if (!rl.ok) return fail('Muitas tentativas. Aguarde alguns minutos.', 429)

  const sb = db()
  const { data: user } = await sb.from('coordinator_users').select('id, email, last_login, is_active').eq('id', userId).single()
  if (!user || user.is_active === false) return fail('Conta inativa.')

  const factors = await listFactors(userId)
  const method = String(body.method || '')

  if (method === 'totp') {
    for (const f of factors.filter((x) => x.kind === 'totp' && x.totp_secret_enc)) {
      if (checkTotp(decryptSecret(f.totp_secret_enc!), body.code)) {
        await sb.from('coordinator_mfa_factors').update({ last_used_at: new Date().toISOString() }).eq('id', f.id)
        await logMfa(request, userId, 'login_totp', f.name)
        return issueCoordinatorSession(request, user, 'otp')
      }
    }
    await logFailedLogin(request, userId, 'Código do autenticador inválido')
    await logMfa(request, userId, 'login_totp_falhou')
    return fail('Código inválido ou expirado. Confira a hora do celular e tente o código atual.')
  }

  if (method === 'webauthn') {
    const ch = readFlow<{ ch: string }>(body.challengeToken, 'webauthn-auth')
    if (!ch || ch.sub !== userId) return fail('Desafio expirado. Tente de novo.')
    const rp = relyingParty(request)
    if (!rp) return fail('Origem não permitida.', 400)
    const resp = body.response
    const f = factors.find((x) => x.credential_id && x.credential_id === resp?.id)
    if (!f) return fail('Esta chave não está cadastrada nesta conta.')
    try {
      const v = await verifyAuthenticationResponse({
        response: resp,
        expectedChallenge: ch.ch,
        expectedOrigin: rp.origin,
        expectedRPID: rp.rpID,
        requireUserVerification: f.kind === 'biometric',
        credential: {
          id: f.credential_id!,
          publicKey: isoBase64URL.toBuffer(f.public_key!),
          counter: Number(f.counter || 0),
          transports: (f.transports || undefined) as any,
        },
      })
      if (!v.verified) throw new Error('não verificado')
      await sb
        .from('coordinator_mfa_factors')
        .update({ counter: v.authenticationInfo.newCounter, last_used_at: new Date().toISOString() })
        .eq('id', f.id)
      await logMfa(request, userId, f.kind === 'biometric' ? 'login_biometria' : 'login_chave', f.name)
      return issueCoordinatorSession(request, user, f.kind === 'biometric' ? 'bio' : 'hwk')
    } catch (e) {
      await logFailedLogin(request, userId, 'Chave de segurança recusada')
      await logMfa(request, userId, 'login_webauthn_falhou', String((e as Error).message).slice(0, 200))
      return fail('A chave não foi aceita. Tente de novo.')
    }
  }

  if (method === 'recovery') {
    const hash = hashRecovery(body.code)
    const { data: row } = await sb
      .from('coordinator_mfa_recovery_codes')
      .select('id')
      .eq('coordinator_id', userId)
      .eq('code_hash', hash)
      .is('used_at', null)
      .maybeSingle()
    if (!row) {
      await logFailedLogin(request, userId, 'Código de recuperação inválido')
      return fail('Código de recuperação inválido ou já usado.')
    }
    // marca como usado só se ainda estiver livre (evita uso duplo simultâneo)
    const { data: used } = await sb
      .from('coordinator_mfa_recovery_codes')
      .update({ used_at: new Date().toISOString() })
      .eq('id', row.id)
      .is('used_at', null)
      .select('id')
    if (!used?.length) return fail('Código de recuperação já usado.')
    await logMfa(request, userId, 'login_recuperacao')
    return issueCoordinatorSession(request, user, 'rec')
  }

  return fail('Método inválido.', 400)
}
