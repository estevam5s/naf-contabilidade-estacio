import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { clearCoordinatorCookie, COORDINATOR_COOKIE } from '@/lib/coordinator-session'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  const token = request.cookies.get(COORDINATOR_COOKIE)?.value
  if (token) {
    await supabase.from('coordinator_sessions').delete().eq('token', token)
  }
  return clearCoordinatorCookie(NextResponse.json({ ok: true }))
}
