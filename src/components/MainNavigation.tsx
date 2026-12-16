'use client'

import { useEffect, useRef, useState, type ComponentType } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import {
  BarChart3,
  BookOpen,
  Building2,
  Calendar,
  ChevronDown,
  FileText,
  GraduationCap,
  Home,
  HelpCircle,
  LogIn,
  Phone,
  Laptop,
  Menu,
  Moon,
  Sun,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react'

interface MainNavigationProps {
  showBrand?: boolean
}

type NavItem = { href: string; label: string; description: string; icon: ComponentType<{ className?: string }>; badge?: string }
type MenuKey = 'services' | 'access'

/** Links diretos da barra (sem submenu). */
const DIRECT: NavItem[] = [
  { href: '/', label: 'Início', description: '', icon: Home },
  { href: '/fiscal-guides', label: 'Guias Fiscais', description: '', icon: BookOpen },
  { href: '/about-naf', label: 'Sobre', description: '', icon: Building2 },
]

const MENUS: Record<MenuKey, { label: string; icon: ComponentType<{ className?: string }>; align: 'left' | 'right'; items: NavItem[] }> = {
  services: {
    label: 'Serviços',
    icon: FileText,
    align: 'left',
    items: [
      { href: '/naf-scheduling', label: 'Agendar atendimento', description: 'Escolha o serviço, dia e período', icon: Calendar },
      { href: '/services', label: 'Todos os serviços', description: 'CPF, MEI, IRPF, ITR e outros', icon: FileText },
      { href: '/eligibility', label: 'Verificar elegibilidade', description: 'Veja se o NAF pode te atender', icon: UserCheck },
      { href: '/faq', label: 'Perguntas frequentes', description: 'Dúvidas mais comuns', icon: HelpCircle },
      { href: '/contact', label: 'Contato', description: 'Telefone, e-mail e endereço', icon: Phone },
    ],
  },
  access: {
    label: 'Entrar',
    icon: LogIn,
    align: 'right',
    items: [
      { href: '/student-login-simple', label: 'Portal do Estudante', description: 'Atendimentos, treinamentos e desempenho', icon: GraduationCap, badge: 'Estudante' },
      { href: '/coordinator-dashboard', label: 'Painel da Coordenação', description: 'Fila, indicadores e relatórios', icon: BarChart3, badge: 'Coordenação' },
      { href: '/student-register', label: 'Criar conta de estudante', description: 'Cadastro no portal', icon: UserPlus },
    ],
  },
}

const THEMES = [
  { id: 'light', label: 'Claro', icon: Sun },
  { id: 'dark', label: 'Escuro', icon: Moon },
  { id: 'system', label: 'Sistema', icon: Laptop },
] as const

/** Alterna claro/escuro com um clique; o menu ao lado permite seguir o sistema. */
function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const isDark = mounted && resolvedTheme === 'dark'

  if (compact) {
    return (
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800" role="radiogroup" aria-label="Tema">
        {THEMES.map((t) => {
          const on = mounted && theme === t.id
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setTheme(t.id)}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium transition-colors ${
                on ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}
      title={isDark ? 'Tema claro' : 'Tema escuro'}
      className="grid h-9 w-9 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
    >
      {/* antes de montar, mostra um ícone neutro para não divergir do HTML do servidor */}
      {!mounted ? <Sun className="h-[18px] w-[18px] opacity-0" /> : isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  )
}

const MainNavigation = ({ showBrand = true }: MainNavigationProps) => {
  const [open, setOpen] = useState<MenuKey | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const pathname = usePathname() || '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // fecha ao clicar fora ou com Esc
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(null); setMobileOpen(false) }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey) }
  }, [])

  // troca de página fecha tudo
  useEffect(() => { setOpen(null); setMobileOpen(false) }, [pathname])

  // menu do celular aberto: trava a rolagem do fundo
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))

  const linkBase = 'inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600'
  const linkIdle = 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
  const linkOn = 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'

  return (
    <nav
      ref={navRef}
      aria-label="Navegação principal"
      className={`sticky top-0 z-[100] w-full border-b transition-[background-color,box-shadow] duration-200 ${
        scrolled
          ? 'border-slate-200 bg-white/95 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95'
          : 'border-slate-200/70 bg-white/85 backdrop-blur-md dark:border-slate-800/70 dark:bg-slate-950/85'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className={`flex h-16 items-center gap-4 ${showBrand ? 'justify-between' : 'justify-center'}`}>
          {showBrand && (
            <Link href="/" className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600">
              <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                <img src="/brand/estacio-mark.svg" alt="" width={26} height={26} />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-base font-bold text-slate-900 dark:text-white sm:text-lg">NAF Estácio<span className="hidden sm:inline"> Florianópolis</span></span>
                <span className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">Núcleo de Apoio Contábil e Fiscal</span>
              </span>
            </Link>
          )}

          {/* desktop */}
          <div className="hidden items-center gap-1 lg:flex">
            {DIRECT.map((item) => (
              <Link key={item.href} href={item.href} className={`${linkBase} ${isActive(item.href) ? linkOn : linkIdle}`} aria-current={isActive(item.href) ? 'page' : undefined}>
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
            {(Object.keys(MENUS) as MenuKey[]).map((key) => {
              const menu = MENUS[key]
              const expanded = open === key
              const anyActive = menu.items.some((i) => isActive(i.href))
              return (
                <div key={key} className="relative">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-haspopup="true"
                    aria-controls={`nav-menu-${key}`}
                    onClick={() => setOpen(expanded ? null : key)}
                    className={`${linkBase} ${expanded || anyActive ? linkOn : linkIdle}`}
                  >
                    <menu.icon className="h-4 w-4" />
                    {menu.label}
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                  </button>
                  {expanded && (
                    <div
                      id={`nav-menu-${key}`}
                      className={`absolute top-[calc(100%+8px)] ${menu.align === 'right' ? 'right-0' : 'left-0'} w-[340px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/40`}
                    >
                      {menu.items.map((item) => {
                        const on = isActive(item.href)
                        return (
                          <Link
                            key={item.href + item.label}
                            href={item.href}
                            onClick={() => setOpen(null)}
                            aria-current={on ? 'page' : undefined}
                            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                              on ? 'bg-cyan-50 dark:bg-cyan-950/50' : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`}
                          >
                            <span className={`grid h-9 w-9 flex-none place-items-center rounded-lg ${on ? 'bg-cyan-700 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                              <item.icon className="h-[18px] w-[18px]" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold text-slate-900 dark:text-white">{item.label}</span>
                              <span className="block text-xs text-slate-500 dark:text-slate-400">{item.description}</span>
                            </span>
                            {item.badge && (
                              <span className="flex-none rounded-full border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div className="flex flex-none items-center gap-1.5">
            <ThemeToggle />
            <Link
              href="/naf-scheduling"
              className="hidden h-9 items-center gap-2 rounded-lg bg-cyan-700 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-cyan-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 focus-visible:ring-offset-2 sm:inline-flex"
            >
              <Calendar className="h-4 w-4" />
              Agendar
            </Link>
            <button
              type="button"
              className="grid h-9 w-9 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
              onClick={() => setMobileOpen((o) => !o)}
              aria-expanded={mobileOpen}
              aria-controls="nav-mobile"
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* celular */}
      {mobileOpen && (
        <div id="nav-mobile" className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-slate-200 bg-white px-4 pb-6 pt-3 dark:border-slate-800 dark:bg-slate-950 lg:hidden">
          <Link
            href="/naf-scheduling"
            className="mb-3 flex h-11 items-center justify-center gap-2 rounded-xl bg-cyan-700 text-sm font-semibold text-white hover:bg-cyan-800"
          >
            <Calendar className="h-4 w-4" />
            Agendar atendimento
          </Link>
          {DIRECT.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? 'page' : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${isActive(item.href) ? linkOn : linkIdle}`}>
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
          {(Object.keys(MENUS) as MenuKey[]).map((key) => (
            <div key={key} className="mt-3">
              <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{MENUS[key].label}</p>
              {MENUS[key].items.map((item) => (
                <Link
                  key={item.href + item.label}
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${isActive(item.href) ? linkOn : linkIdle}`}
                >
                  <item.icon className="h-5 w-5 flex-none" />
                  <span className="min-w-0 flex-1">{item.label}</span>
                  {item.badge && <span className="rounded-full border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[11px]">{item.badge}</span>}
                </Link>
              ))}
            </div>
          ))}
          <div className="mt-4">
            <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Aparência</p>
            <ThemeToggle compact />
          </div>
        </div>
      )}
    </nav>
  )
}

export default MainNavigation
