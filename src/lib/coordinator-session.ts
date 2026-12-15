import type { NextResponse } from 'next/server'

/** Cookie HttpOnly com o JWT do coordenador. O middleware valida em toda rota de administração. */
export const COORDINATOR_COOKIE = 'naf_coord_session'
export const COORDINATOR_SESSION_HOURS = 8

export function setCoordinatorCookie(res: NextResponse, token: string) {
  res.cookies.set(COORDINATOR_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: COORDINATOR_SESSION_HOURS * 60 * 60
  })
  return res
}

export function clearCoordinatorCookie(res: NextResponse) {
  res.cookies.set(COORDINATOR_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 })
  return res
}
