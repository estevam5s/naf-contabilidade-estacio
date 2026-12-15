import jwt from 'jsonwebtoken'
import type { NextRequest } from 'next/server'
import { getAuthSecret } from '@/lib/auth-secret'
import { COORDINATOR_COOKIE } from '@/lib/coordinator-session'

export interface CoordinatorClaims { userId: string; email: string; role: 'coordinator' }

/** Lê o token do cookie HttpOnly (ou Bearer) e valida a assinatura. Retorna null se inválido. */
export function readCoordinator(request: NextRequest): CoordinatorClaims | null {
  const header = request.headers.get('authorization')
  const token = request.cookies.get(COORDINATOR_COOKIE)?.value || (header?.startsWith('Bearer ') ? header.slice(7) : '')
  if (!token) return null
  try {
    const payload = jwt.verify(token, getAuthSecret(), { algorithms: ['HS256'] }) as Partial<CoordinatorClaims>
    if (payload.role !== 'coordinator' || !payload.userId) return null
    return { userId: payload.userId, email: payload.email || '', role: 'coordinator' }
  } catch {
    return null
  }
}
