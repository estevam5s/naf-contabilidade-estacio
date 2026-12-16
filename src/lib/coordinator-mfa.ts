import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import * as OTPAuth from 'otpauth'
import { createClient } from '@supabase/supabase-js'
import type { NextRequest } from 'next/server'
import { getAuthSecret } from '@/lib/auth-secret'

/**
 * Segundo fator do coordenador.
 * - Google Authenticator (TOTP, RFC 6238): segredo cifrado com AES-256-GCM no banco.
 * - Chave de segurança (YubiKey) e biometria do aparelho: WebAuthn/passkeys.
 * - Códigos de recuperação: 10 códigos de uso único, guardados só como hash.
 * Desafios do WebAuthn e a etapa "senha ok, falta o 2º fator" viajam em JWTs curtos,
 * assinados com o segredo da aplicação, então nada disso fica em memória do servidor.
 */

export type FactorKind = 'totp' | 'security_key' | 'biometric'

export interface FactorRow {
  id: string
  coordinator_id: string
  kind: FactorKind
  name: string
  totp_secret_enc: string | null
  credential_id: string | null
  public_key: string | null
  counter: number
  transports: string[] | null
  device_type: string | null
  backed_up: boolean | null
  confirmed: boolean
  created_at: string
  last_used_at: string | null
}

export const RP_NAME = 'NAF Estácio'
export const TOTP_ISSUER = 'NAF Estácio'

export function db() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input: RequestInfo | URL, init?: RequestInit) => fetch(input, { ...init, cache: 'no-store' }) },
  }) as any
}

/* ---------- cifra do segredo TOTP ---------- */

function encKey() {
  return crypto.createHash('sha256').update(`${getAuthSecret()}:coordinator-mfa:v1`).digest()
}

export function encryptSecret(plain: string): string {
  const iv = crypto.randomBytes(12)
  const c = crypto.createCipheriv('aes-256-gcm', encKey(), iv)
  const data = Buffer.concat([c.update(plain, 'utf8'), c.final()])
  return ['v1', iv.toString('base64url'), c.getAuthTag().toString('base64url'), data.toString('base64url')].join('.')
}

export function decryptSecret(enc: string): string {
  const [v, iv, tag, data] = enc.split('.')
  if (v !== 'v1') throw new Error('formato de segredo desconhecido')
  const d = crypto.createDecipheriv('aes-256-gcm', encKey(), Buffer.from(iv, 'base64url'))
  d.setAuthTag(Buffer.from(tag, 'base64url'))
  return Buffer.concat([d.update(Buffer.from(data, 'base64url')), d.final()]).toString('utf8')
}

/* ---------- TOTP ---------- */

export function newTotp(label: string) {
  const secret = new OTPAuth.Secret({ size: 20 })
  const totp = new OTPAuth.TOTP({ issuer: TOTP_ISSUER, label, algorithm: 'SHA1', digits: 6, period: 30, secret })
  return { base32: secret.base32, uri: totp.toString() }
}

/** Aceita o código atual e o vizinho (±30 s) para tolerar relógio um pouco fora. */
export function checkTotp(base32: string, code: string): boolean {
  const clean = String(code || '').replace(/\D/g, '')
  if (clean.length !== 6) return false
  const totp = new OTPAuth.TOTP({ algorithm: 'SHA1', digits: 6, period: 30, secret: OTPAuth.Secret.fromBase32(base32) })
  return totp.validate({ token: clean, window: 1 }) !== null
}

/* ---------- códigos de recuperação ---------- */

const RC_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function newRecoveryCodes(n = 10): string[] {
  return Array.from({ length: n }, () => {
    const raw = Array.from(crypto.randomBytes(8), (b) => RC_ALPHABET[b % RC_ALPHABET.length]).join('')
    return `${raw.slice(0, 4)}-${raw.slice(4)}`
  })
}

export function hashRecovery(code: string): string {
  const norm = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '')
  return crypto.createHmac('sha256', getAuthSecret()).update(`recovery:${norm}`).digest('hex')
}

/* ---------- tokens curtos de etapa ---------- */

type FlowPurpose = 'mfa-login' | 'webauthn-reg' | 'webauthn-auth' | 'totp-setup'

export function signFlow(purpose: FlowPurpose, data: Record<string, unknown>, minutes: number): string {
  return jwt.sign({ ...data, purpose }, getAuthSecret(), { algorithm: 'HS256', expiresIn: `${minutes}m` })
}

export function readFlow<T = Record<string, unknown>>(token: string | undefined, purpose: FlowPurpose): (T & { sub?: string }) | null {
  if (!token) return null
  try {
    const p = jwt.verify(token, getAuthSecret(), { algorithms: ['HS256'] }) as any
    return p.purpose === purpose ? p : null
  } catch {
    return null
  }
}

/* ---------- WebAuthn: origem e RP ID ---------- */

/** RP ID e origem esperada a partir do próprio pedido (funciona no domínio e em localhost). */
export function relyingParty(req: NextRequest): { rpID: string; origin: string } | null {
  const origin = req.headers.get('origin') || ''
  const host = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '').split(',')[0].trim()
  try {
    const u = new URL(origin)
    if (u.host !== host) return null
    if (u.protocol !== 'https:' && u.hostname !== 'localhost') return null
    return { rpID: u.hostname, origin: u.origin }
  } catch {
    return null
  }
}

/* ---------- consultas ---------- */

export async function listFactors(coordinatorId: string): Promise<FactorRow[]> {
  const { data } = await db()
    .from('coordinator_mfa_factors')
    .select('*')
    .eq('coordinator_id', coordinatorId)
    .eq('confirmed', true)
    .order('created_at', { ascending: true })
  return (data || []) as FactorRow[]
}

export async function recoveryLeft(coordinatorId: string): Promise<number> {
  const { count } = await db()
    .from('coordinator_mfa_recovery_codes')
    .select('id', { count: 'exact', head: true })
    .eq('coordinator_id', coordinatorId)
    .is('used_at', null)
  return count || 0
}

export async function logMfa(req: NextRequest, coordinatorId: string | null, event: string, detail?: string) {
  try {
    await db().from('coordinator_mfa_events').insert({
      coordinator_id: coordinatorId,
      event,
      detail: detail || null,
      ip: (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || null,
      user_agent: (req.headers.get('user-agent') || '').slice(0, 300) || null,
    })
  } catch {
    /* registro não pode derrubar o fluxo */
  }
}

/** Visão pública de um fator (sem segredo nem chave). */
export function publicFactor(f: FactorRow) {
  return {
    id: f.id,
    kind: f.kind,
    name: f.name,
    createdAt: f.created_at,
    lastUsedAt: f.last_used_at,
    deviceType: f.device_type,
    backedUp: f.backed_up,
    transports: f.transports || [],
  }
}
