import { NextResponse, type NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

/**
 * Controle de acesso do coordenador.
 * O login (/api/coordinator/auth/login e /api/naf/auth/login) grava o cookie HttpOnly
 * `naf_coord_session` com um JWT assinado por NEXTAUTH_SECRET. Aqui ele é validado
 * antes de qualquer página ou API de administração.
 */
const COOKIE = 'naf_coord_session'

// Páginas do coordenador: sem sessão, vão para o login.
const COORD_PAGES = [/^\/coordinator-dashboard(\/|$)/, /^\/coordenador(\/|$)/, /^\/dashboard(\/|$)/, /^\/monitor(\/|$)/, /^\/naf-management(\/|$)/]

// APIs só de coordenador (qualquer método).
const COORD_API = [
  /^\/api\/coordinator\/(?!auth\/(login|mfa\/options|mfa\/verify)$)/,
  /^\/api\/naf\/management(\/|$)/,
  /^\/api\/backup(\/|$)/,
  /^\/api\/system(\/|$)/,
  /^\/api\/automation(\/|$)/,
  /^\/api\/users(\/|$)/,
  /^\/api\/reports(\/|$)/,
  /^\/api\/dashboard(\/|$)/,
  /^\/api\/powerbi(\/|$)/,
  /^\/api\/stats(\/|$)/,
  /^\/api\/diagnostic(\/|$)/,
  /^\/api\/appointments\/history$/,
  /^\/api\/students\/(list|remove|graduation)(\/|$)/,
  /^\/api\/students\/\[?[0-9a-f-]{36}\]?\/profile$/,
  /^\/api\/chat\/(accept-chat|accept-chat-simple|accepted-chats|end-chat|generate-link|notifications|transfer-chat|available-students)$/,
  /^\/api\/scheduling\/settings$/,
  /^\/api\/services\/manage$/
]

// APIs públicas para leitura/criação, mas cuja listagem/edição é do coordenador.
const COORD_API_BY_METHOD: { re: RegExp; methods: string[] }[] = [
  { re: /^\/api\/fiscal-appointments$/, methods: ['GET', 'PUT', 'PATCH', 'DELETE'] },
  { re: /^\/api\/fiscal-appointments\/transfer$/, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] },
  { re: /^\/api\/scheduling\/availability$/, methods: ['POST', 'PUT', 'PATCH', 'DELETE'] },
  { re: /^\/api\/naf-services$/, methods: ['POST', 'PUT', 'PATCH', 'DELETE'] },
  { re: /^\/api\/external-courses(\/|$)/, methods: ['POST', 'PUT', 'PATCH', 'DELETE'] },
  { re: /^\/api\/services$/, methods: ['POST', 'PUT', 'PATCH', 'DELETE'] }
]

async function isCoordinator(req: NextRequest): Promise<boolean> {
  const secret = process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET
  const token = req.cookies.get(COOKIE)?.value
  if (!secret || !token) return false
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ['HS256'] })
    return payload.role === 'coordinator' && typeof payload.userId === 'string'
  } catch {
    return false
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const method = req.method.toUpperCase()

  // Já tem sessão válida? Vai direto para o painel, sem passar pela tela de login.
  if (pathname === '/coordinator-login') {
    if (await isCoordinator(req)) {
      const n = req.nextUrl.searchParams.get('next') || ''
      const url = req.nextUrl.clone()
      url.pathname = n.startsWith('/') && !n.startsWith('//') ? n : '/coordinator-dashboard'
      url.search = ''
      return NextResponse.redirect(url)
    }
    return NextResponse.next()
  }

  const isPage = COORD_PAGES.some((re) => re.test(pathname))
  const isApi =
    COORD_API.some((re) => re.test(pathname)) ||
    COORD_API_BY_METHOD.some((r) => r.re.test(pathname) && r.methods.includes(method))

  if (!isPage && !isApi) return NextResponse.next()
  if (await isCoordinator(req)) return NextResponse.next()

  if (isApi) {
    return NextResponse.json({ error: 'Não autorizado. Entre como coordenador.' }, { status: 401 })
  }
  const url = req.nextUrl.clone()
  url.pathname = '/coordinator-login'
  url.search = `?next=${encodeURIComponent(pathname)}`
  return NextResponse.redirect(url)
}

export const config = {
  matcher: [
    '/coordinator-dashboard/:path*', '/coordenador/:path*', '/dashboard/:path*', '/monitor/:path*', '/naf-management/:path*',
    '/coordinator-login',
    '/api/:path*'
  ]
}
