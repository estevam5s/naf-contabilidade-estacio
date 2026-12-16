import jwt from 'jsonwebtoken'
import { NextResponse, type NextRequest } from 'next/server'
import { supabase } from '@/lib/supabase'
import { getAuthSecret } from '@/lib/auth-secret'
import { setCoordinatorCookie, COORDINATOR_SESSION_HOURS } from '@/lib/coordinator-session'

const ip = (req: NextRequest) => (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || '127.0.0.1'

/** Cria a sessão do coordenador (cookie HttpOnly) depois de todas as verificações. */
export async function issueCoordinatorSession(
  request: NextRequest,
  user: { id: string; email: string; last_login?: string | null },
  method: string
) {
  const token = jwt.sign({ userId: user.id, email: user.email, role: 'coordinator', amr: method }, getAuthSecret(), {
    expiresIn: `${COORDINATOR_SESSION_HOURS}h`,
    algorithm: 'HS256',
  })
  const expiresAt = new Date(Date.now() + COORDINATOR_SESSION_HOURS * 3600_000)
  const db = supabase as any
  await db.from('coordinator_sessions').insert({ user_id: user.id, token, expires_at: expiresAt.toISOString() })
  await db.from('coordinator_users').update({ last_login: new Date().toISOString() }).eq('id', user.id)
  await db.from('coordinator_login_logs').insert({
    user_id: user.id,
    success: true,
    ip_address: ip(request),
    user_agent: request.headers.get('user-agent') || '',
  })
  const res = NextResponse.json({
    message: 'Login realizado com sucesso',
    user: { id: user.id, email: user.email, lastLogin: user.last_login || null },
  })
  return setCoordinatorCookie(res, token)
}

export async function logFailedLogin(request: NextRequest, userId: string, reason: string) {
  await (supabase as any).from('coordinator_login_logs').insert({
    user_id: userId,
    success: false,
    failure_reason: reason,
    ip_address: ip(request),
    user_agent: request.headers.get('user-agent') || '',
  })
}
