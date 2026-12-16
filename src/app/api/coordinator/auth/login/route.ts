import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { supabase } from '@/lib/supabase'
import { rateLimit, clientIp } from '@/lib/rate-limit'
import { issueCoordinatorSession, logFailedLogin } from '@/lib/coordinator-issue-session'
import { listFactors, signFlow } from '@/lib/coordinator-mfa'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const rl = await rateLimit(`coord-login:${clientIp(request)}`, 10, 10 * 60_000)
    if (!rl.ok) {
      return NextResponse.json({ message: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.' }, { status: 429 })
    }

    const { email, password } = await request.json()
    if (!email || !password) {
      return NextResponse.json({ message: 'Email e senha são obrigatórios' }, { status: 400 })
    }

    const { data: user, error } = await (supabase as any)
      .from('coordinator_users')
      .select('*')
      .eq('email', String(email).trim().toLowerCase())
      .eq('is_active', true)
      .single()

    if (error || !user) {
      return NextResponse.json({ message: 'Credenciais inválidas' }, { status: 401 })
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash)
    if (!isValidPassword) {
      await logFailedLogin(request, user.id, 'Senha inválida')
      return NextResponse.json({ message: 'Credenciais inválidas' }, { status: 401 })
    }

    // Senha correta. Se houver segundo fator cadastrado, a sessão só sai depois dele.
    const factors = await listFactors(user.id)
    if (factors.length > 0) {
      const mfaToken = signFlow('mfa-login', { sub: user.id }, 5)
      return NextResponse.json({
        mfaRequired: true,
        mfaToken,
        methods: {
          totp: factors.some((f) => f.kind === 'totp'),
          securityKey: factors.some((f) => f.kind === 'security_key'),
          biometric: factors.some((f) => f.kind === 'biometric'),
        },
      })
    }

    return issueCoordinatorSession(request, user, 'pwd')
  } catch (error) {
    console.error('Erro no login:', error)
    return NextResponse.json({ message: 'Erro interno do servidor' }, { status: 500 })
  }
}
