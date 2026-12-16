import { NextRequest, NextResponse } from 'next/server'
import { supabase as supabaseClient } from '@/lib/supabase'

// o cliente pode ser o mock em dev sem chave; aqui só usamos a API do PostgREST
const supabase = supabaseClient as any
import { readCoordinator } from '@/lib/coordinator-guard'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

/**
 * Visão geral do painel do coordenador: tudo calculado a partir das tabelas
 * reais (fiscal_appointments, students, naf_services, chat_conversations).
 * Nenhum número é inventado; sem dados, a série volta zerada.
 */

type Appt = {
  id: string
  protocol: string | null
  client_name: string | null
  service_title: string | null
  service_type: string | null
  service_category: string | null
  urgency_level: string | null
  status: string | null
  preferred_date: string | null
  preferred_time: string | null
  preferred_period: string | null
  scheduled_at: string | null
  created_at: string
  completed_at: string | null
  client_satisfaction_rating: number | null
  assigned_student_id: string | null
}

const STATUS_ALIAS: Record<string, string> = {
  pendente: 'pending', agendado: 'scheduled', confirmado: 'confirmed', em_andamento: 'in_progress', em_atendimento: 'in_progress',
  remarcado: 'rescheduled', concluido: 'completed', 'concluído': 'completed', finalizado: 'completed', cancelado: 'cancelled',
  nao_compareceu: 'no_show', canceled: 'cancelled',
}
/** O banco mistura PENDENTE/pending etc.: tudo vira o código em inglês, minúsculo */
const normStatus = (s: string | null) => {
  const k = (s || 'pending').trim().toLowerCase().replace(/\s+/g, '_')
  return STATUS_ALIAS[k] || k
}
const isActive = (s: string | null | undefined) => ['active', 'ativo', 'ativa'].includes(String(s || 'active').toLowerCase())

const OPEN = new Set(['pending', 'scheduled', 'confirmed', 'in_progress', 'rescheduled'])
const PERIODS = ['Manhã', 'Tarde', 'Noite'] as const

function periodOf(a: Appt): number {
  const p = (a.preferred_period || '').toLowerCase()
  if (/manh|morning/.test(p)) return 0
  if (/tard|afternoon/.test(p)) return 1
  if (/noit|evening|night/.test(p)) return 2
  const t = a.preferred_time || (a.scheduled_at ? new Date(a.scheduled_at).toTimeString().slice(0, 5) : '')
  const h = Number(t.slice(0, 2))
  if (!Number.isFinite(h) || !t) {
    const c = new Date(a.created_at).getHours()
    return c < 12 ? 0 : c < 18 ? 1 : 2
  }
  return h < 12 ? 0 : h < 18 ? 1 : 2
}

/** segunda = 0 ... domingo = 6 */
function weekdayOf(a: Appt): number {
  const base = a.preferred_date ? new Date(`${a.preferred_date}T12:00:00`) : new Date(a.scheduled_at || a.created_at)
  return (base.getDay() + 6) % 7
}

const ym = (d: Date) => d.getFullYear() * 12 + d.getMonth()

export async function GET(request: NextRequest) {
  if (!readCoordinator(request)) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const since = new Date(year - 1, 0, 1).toISOString()

  const [apptRes, studentsRes, servicesRes, chatsRes] = await Promise.all([
    supabase
      .from('fiscal_appointments')
      .select('id, protocol, client_name, service_title, service_type, service_category, urgency_level, status, preferred_date, preferred_time, preferred_period, scheduled_at, created_at, completed_at, client_satisfaction_rating, assigned_student_id')
      .gte('created_at', since)
      .order('created_at', { ascending: false })
      .limit(5000),
    supabase.from('students').select('id, name, status, created_at'),
    supabase.from('naf_services').select('id, name, status, requests_count, views_count'),
    supabase
      .from('chat_conversations')
      .select('id, user_name, status, human_requested, human_request_timestamp, chat_accepted_by, created_at')
      .order('created_at', { ascending: false })
      .limit(50),
  ])

  if (apptRes.error) {
    console.error('overview: fiscal_appointments', apptRes.error)
    return NextResponse.json({ error: 'Falha ao ler atendimentos' }, { status: 500 })
  }

  const appts = ((apptRes.data || []) as Appt[]).map((a) => ({ ...a, status: normStatus(a.status) }))
  const students = studentsRes.data || []
  const services = servicesRes.data || []
  const chats = chatsRes.data || []

  /* séries mensais por ano (data de criação do pedido) */
  const current = Array(12).fill(0) as number[]
  const previous = Array(12).fill(0) as number[]
  const completedByMonth = Array(12).fill(0) as number[]
  for (const a of appts) {
    const d = new Date(a.created_at)
    if (d.getFullYear() === year) current[d.getMonth()]! += 1
    else if (d.getFullYear() === year - 1) previous[d.getMonth()]! += 1
    if (a.status === 'completed' && a.completed_at) {
      const c = new Date(a.completed_at)
      if (c.getFullYear() === year) completedByMonth[c.getMonth()]! += 1
    }
  }

  const thisYm = ym(now)
  const inMonth = (iso: string | null, off: number) => !!iso && ym(new Date(iso)) === thisYm - off
  const createdThis = appts.filter((a) => inMonth(a.created_at, 0))
  const createdPrev = appts.filter((a) => inMonth(a.created_at, 1))
  const completedThis = appts.filter((a) => a.status === 'completed' && inMonth(a.completed_at || a.created_at, 0)).length
  const completedPrev = appts.filter((a) => a.status === 'completed' && inMonth(a.completed_at || a.created_at, 1)).length

  const byStatus: Record<string, number> = {}
  for (const a of appts) byStatus[a.status || 'pending'] = (byStatus[a.status || 'pending'] || 0) + 1
  const open = appts.filter((a) => OPEN.has(a.status || 'pending'))
  const unassigned = open.filter((a) => !a.assigned_student_id).length
  const closed = appts.filter((a) => ['completed', 'cancelled', 'no_show'].includes(a.status || ''))
  const completionRate = closed.length ? appts.filter((a) => a.status === 'completed').length / closed.length : 0

  const rated = appts.filter((a) => typeof a.client_satisfaction_rating === 'number' && a.client_satisfaction_rating! > 0)
  const satisfaction = rated.length ? rated.reduce((s, a) => s + (a.client_satisfaction_rating || 0), 0) / rated.length : null

  /* nota de desempenho (0 a 100): conclusão, satisfação e fila sem responsável */
  const satShare = satisfaction === null ? completionRate : satisfaction / 5
  const assignedShare = open.length ? 1 - unassigned / open.length : 1
  const score = appts.length ? Math.round((completionRate * 0.45 + satShare * 0.35 + assignedShare * 0.2) * 100) : 0

  /* mapa de calor: período × dia da semana, últimas 8 semanas */
  const eightWeeks = Date.now() - 56 * 86400000
  const heat = PERIODS.map(() => Array(7).fill(0) as number[])
  for (const a of appts) {
    const ref = new Date(a.preferred_date ? `${a.preferred_date}T12:00:00` : a.scheduled_at || a.created_at).getTime()
    if (ref < eightWeeks) continue
    heat[periodOf(a)]![weekdayOf(a)]! += 1
  }

  /* distribuição por categoria de serviço */
  const cat: Record<string, number> = {}
  for (const a of appts) {
    const k = (a.service_category || a.service_type || 'Outros').trim() || 'Outros'
    cat[k] = (cat[k] || 0) + 1
  }
  const sorted = Object.entries(cat).sort((x, y) => y[1] - x[1])
  const parts = sorted.slice(0, 4).map(([label, value]) => ({ label: prettify(label), value }))
  const rest = sorted.slice(4).reduce((s, [, v]) => s + v, 0)
  if (rest) parts.push({ label: 'Outros', value: rest })

  const todayIso = now.toISOString().slice(0, 10)
  const today = appts.filter((a) => a.preferred_date === todayIso && OPEN.has(a.status || 'pending')).length

  const activeStudents = students.filter((s: any) => isActive(s.status)).length
  const newStudents = students.filter((s: any) => inMonth(s.created_at, 0)).length
  const waitingChats = chats.filter((c: any) => c.human_requested && !c.chat_accepted_by && c.status !== 'ended' && c.status !== 'closed')

  const notices = [
    ...waitingChats.slice(0, 5).map((c: any) => ({
      id: `chat-${c.id}`,
      kind: 'chat',
      text: `${c.user_name || 'Visitante'} pediu atendimento humano no chat`,
      at: c.human_request_timestamp || c.created_at,
      unread: true,
    })),
    ...appts.filter((a) => (a.status || 'pending') === 'pending').slice(0, 6).map((a) => ({
      id: `appt-${a.id}`,
      kind: 'appointment',
      text: `Novo pedido ${a.protocol ? `${a.protocol} ` : ''}de ${a.client_name || 'cliente'}: ${a.service_title || prettify(a.service_type || 'atendimento')}`,
      at: a.created_at,
      unread: Date.now() - new Date(a.created_at).getTime() < 3 * 86400000,
    })),
  ]
    .sort((x, y) => new Date(y.at).getTime() - new Date(x.at).getTime())
    .slice(0, 8)

  const pctDelta = (a: number, b: number) => (b > 0 ? (a - b) / b : null)

  return NextResponse.json({
    generatedAt: now.toISOString(),
    year,
    month,
    kpis: {
      openAppointments: open.length,
      unassigned,
      requestsThisMonth: createdThis.length,
      requestsDelta: pctDelta(createdThis.length, createdPrev.length),
      completedThisMonth: completedThis,
      completedDelta: pctDelta(completedThis, completedPrev),
      completionRate,
      satisfaction,
      ratedCount: rated.length,
      activeStudents,
      newStudents,
      activeServices: services.filter((s: any) => isActive(s.status)).length,
      totalServices: services.length,
      waitingChats: waitingChats.length,
      today,
      totalAppointments: appts.length,
    },
    score,
    byStatus,
    monthly: { current, previous, completed: completedByMonth },
    last3: [-2, -1, 0].map((off) => (month + off < 0 ? previous[month + off + 12] ?? 0 : current[month + off] ?? 0)),
    heat,
    periods: PERIODS,
    categories: parts,
    recent: appts.slice(0, 10).map((a) => ({
      id: a.id,
      protocol: a.protocol,
      client: a.client_name,
      service: a.service_title || prettify(a.service_type || ''),
      status: a.status || 'pending',
      urgency: a.urgency_level,
      date: a.preferred_date,
      time: a.preferred_time,
      createdAt: a.created_at,
    })),
    notices,
  })
}

function prettify(s: string) {
  const t = s.replace(/[_-]+/g, ' ').trim().toLowerCase()
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : 'Outros'
}
