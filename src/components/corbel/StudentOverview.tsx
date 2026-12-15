"use client";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, CalendarCheck, Clock, Search } from "lucide-react";
import {
  Donut, EmptyState, EXPO, Equaliser, Gauge, Heatmap, KpiTile, Land, MESES, MiniBars, MiniRing, MonthlyBars, Segmented, Spark, StatusDot, num, relTime,
} from "./primitives";

/** Formato que /api/students/dashboard-unified devolve (só o que a visão usa). */
export interface StudentDashboard {
  profile?: { name?: string; course?: string; semester?: string };
  stats: { totalAttendances: number; completedAttendances: number; avgRating: number; completedTrainings: number; totalTrainings: number; avgPerformanceScore: number; successRate: number };
  attendances?: { id: string; protocol?: string; client_name?: string; service_type?: string; scheduled_date?: string; scheduled_time?: string; status?: string; client_satisfaction_rating?: number }[];
  fiscalAppointments?: { id: string; protocol?: string; client_name?: string; service_title?: string; service_type?: string; service_category?: string; status?: string; preferred_date?: string; preferred_time?: string; preferred_period?: string; created_at?: string; completed_at?: string }[];
  recentEvaluations?: { id: string; evaluation_date: string; overall_score: number }[];
}

type Row = { id: string; protocol: string; client: string; service: string; status: string; date: string | null; time: string | null; created: string | null; category: string; period: string | null };

const STATUS: Record<string, { label: string; color: string }> = {
  pending: { label: "Pendente", color: "var(--cb-lemon)" },
  PENDENTE: { label: "Pendente", color: "var(--cb-lemon)" },
  scheduled: { label: "Agendado", color: "var(--cb-sky)" },
  AGENDADO: { label: "Agendado", color: "var(--cb-sky)" },
  confirmed: { label: "Confirmado", color: "var(--cb-c1)" },
  in_progress: { label: "Em atendimento", color: "var(--cb-c2)" },
  EM_ANDAMENTO: { label: "Em atendimento", color: "var(--cb-c2)" },
  completed: { label: "Concluído", color: "var(--cb-up)" },
  CONCLUIDO: { label: "Concluído", color: "var(--cb-up)" },
  cancelled: { label: "Cancelado", color: "var(--cb-down)" },
  CANCELADO: { label: "Cancelado", color: "var(--cb-down)" },
  no_show: { label: "Não compareceu", color: "var(--cb-coral)" },
};
const st = (s: string) => STATUS[s] ?? { label: s || "—", color: "var(--cb-faint)" };
const isDone = (s: string) => ["completed", "CONCLUIDO"].includes(s);
const isOpen = (s: string) => !isDone(s) && !["cancelled", "CANCELADO", "no_show"].includes(s);
const PERIODS = ["Manhã", "Tarde", "Noite"];

function periodIdx(r: Row) {
  const p = (r.period || "").toLowerCase();
  if (/manh|morning/.test(p)) return 0;
  if (/tard|afternoon/.test(p)) return 1;
  if (/noit|evening|night/.test(p)) return 2;
  const h = Number((r.time || "").slice(0, 2));
  if (r.time && Number.isFinite(h)) return h < 12 ? 0 : h < 18 ? 1 : 2;
  return 1;
}

export default function StudentOverview({ data, onGo }: { data: StudentDashboard; onGo: (v: string) => void }) {
  const [scope, setScope] = useState<"all" | "open" | "done">("open");
  const [q, setQ] = useState("");
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const s = data.stats;

  const rows: Row[] = useMemo(() => [
    ...(data.fiscalAppointments || []).map((a) => ({
      id: `f-${a.id}`, protocol: a.protocol || "—", client: a.client_name || "Sem nome", service: a.service_title || a.service_type || "Orientação fiscal",
      status: a.status || "pending", date: a.preferred_date || null, time: a.preferred_time || null, created: a.created_at || a.preferred_date || null,
      category: a.service_category || a.service_type || "Orientação fiscal", period: a.preferred_period || null,
    })),
    ...(data.attendances || []).map((a) => ({
      id: `a-${a.id}`, protocol: a.protocol || "—", client: a.client_name || "Sem nome", service: a.service_type || "Atendimento",
      status: a.status || "PENDENTE", date: a.scheduled_date ? a.scheduled_date.slice(0, 10) : null, time: a.scheduled_time || null, created: a.scheduled_date || null,
      category: a.service_type || "Atendimento", period: null,
    })),
  ], [data]);

  const series = useMemo(() => {
    const cur = Array(12).fill(0) as number[], prev = Array(12).fill(0) as number[], done = Array(12).fill(0) as number[];
    for (const r of rows) {
      if (!r.created) continue;
      const d = new Date(r.created);
      if (d.getFullYear() === year) { cur[d.getMonth()]! += 1; if (isDone(r.status)) done[d.getMonth()]! += 1; }
      else if (d.getFullYear() === year - 1) prev[d.getMonth()]! += 1;
    }
    return { cur, prev, done };
  }, [rows, year]);

  const heat = useMemo(() => {
    const h = PERIODS.map(() => Array(7).fill(0) as number[]);
    for (const r of rows) {
      const ref = r.date ? new Date(`${r.date}T12:00:00`) : r.created ? new Date(r.created) : null;
      if (!ref || Number.isNaN(ref.getTime())) continue;
      h[periodIdx(r)]![(ref.getDay() + 6) % 7]! += 1;
    }
    return h;
  }, [rows]);

  const parts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const r of rows) c[r.category] = (c[r.category] || 0) + 1;
    const sorted = Object.entries(c).sort((a, b) => b[1] - a[1]);
    const out = sorted.slice(0, 4).map(([label, value]) => ({ label: label.replace(/[_-]+/g, " "), value }));
    const rest = sorted.slice(4).reduce((t, [, v]) => t + v, 0);
    if (rest) out.push({ label: "Outros", value: rest });
    return out.length ? out : [{ label: "Sem atendimentos", value: 0 }];
  }, [rows]);

  const openN = rows.filter((r) => isOpen(r.status)).length;
  const next = rows
    .filter((r) => isOpen(r.status) && r.date && new Date(`${r.date}T23:59:59`) >= now)
    .sort((a, b) => (a.date! < b.date! ? -1 : 1))[0];
  const last3 = [-2, -1, 0].map((o) => (month + o < 0 ? series.prev[month + o + 12] ?? 0 : series.cur[month + o] ?? 0));
  const evalScores = (data.recentEvaluations || []).slice(0, 8).reverse().map((e) => e.overall_score);
  /* a nota de avaliação chega de 0 a 10; o medidor usa 0 a 100 */
  const perf = Math.round(Math.min(100, Math.max(0, (s.avgPerformanceScore || 0) * 10)));
  const trainShare = s.totalTrainings ? s.completedTrainings / s.totalTrainings : 0;
  const eq = series.cur.slice(Math.max(0, month - 7), month + 1).map((v, _, arr) => v / Math.max(1, ...arr));

  const list = rows
    .filter((r) => (scope === "all" ? true : scope === "open" ? isOpen(r.status) : isDone(r.status)))
    .filter((r) => { const t = q.trim().toLowerCase(); return !t || `${r.protocol} ${r.client} ${r.service}`.toLowerCase().includes(t); })
    .sort((a, b) => ((b.created || "") > (a.created || "") ? 1 : -1))
    .slice(0, 12);

  return (
    <div className="flex flex-col gap-4">
      <motion.div className="flex flex-wrap items-center justify-between gap-2.5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}>
        <p className="cb-faint flex items-center gap-1.5 text-[12.5px]">
          <Clock size={15} aria-hidden="true" />
          {next ? <>Próximo: <b className="text-[var(--cb-text)]">{next.client}</b> em {new Date(`${next.date}T12:00:00`).toLocaleDateString("pt-BR")}{next.time ? ` às ${next.time.slice(0, 5)}` : ""}</> : "Nenhum atendimento futuro marcado"}
        </p>
        <div className="flex gap-2 max-sm:w-full">
          <button type="button" className="cb-btn cb-btn-ink max-sm:flex-1" onClick={() => onGo("attendances")}><CalendarCheck size={16} aria-hidden="true" />Meus atendimentos</button>
        </div>
      </motion.div>

      <div className="@container">
        <div className="grid grid-cols-12 gap-4 max-sm:gap-3">
          <section aria-label="Indicadores" className="col-span-12 grid grid-cols-2 gap-4 max-sm:gap-2.5 @[760px]:grid-cols-4">
            <KpiTile i={0} tone="sky" label="Atendimentos" tip="Atendimentos e orientações fiscais atribuídos a você." value={s.totalAttendances} format={num} delta={null} deltaLabel={`${openN} em aberto`} more="Ver atendimentos" onMore={() => onGo("attendances")}>
              <MiniBars values={last3} delay={0.45} />
            </KpiTile>
            <KpiTile i={1} tone="mint" label="Concluídos" tip="Atendimentos que você concluiu." value={s.completedAttendances} format={num} delta={null} deltaLabel={`${s.successRate}% de conclusão`} more="Ver relatórios" onMore={() => onGo("reports")}>
              <Spark values={evalScores.length > 1 ? evalScores : series.done.slice(Math.max(0, month - 7), month + 1)} delay={0.45} />
            </KpiTile>
            <KpiTile i={2} tone="lemon" label="Treinamentos" tip="Treinamentos concluídos sobre o total disponível para você." value={s.completedTrainings} format={(n) => `${num(n)}/${num(s.totalTrainings)}`} delta={null} deltaLabel="concluídos" more="Continuar estudando" onMore={() => onGo("trainings")}>
              <MiniRing share={trainShare} delay={0.45} />
            </KpiTile>
            <KpiTile i={3} tone="coral" label="Avaliação média" tip="Nota média de 1 a 5 dada pelas pessoas atendidas." value={s.avgRating || 0} format={(n) => (s.avgRating ? n.toFixed(1).replace(".", ",") : "—")} delta={null} deltaLabel={s.avgRating ? "de 5 estrelas" : "sem notas ainda"} more="Ver desempenho" onMore={() => onGo("analytics")}>
              <Equaliser values={eq.length ? eq : [0]} delay={0.45} />
            </KpiTile>
          </section>

          <Land i={1} className="cb-ocean col-span-12 flex flex-col p-5 max-sm:p-4 @[700px]:grid @[700px]:grid-cols-2 @[700px]:items-center @[700px]:gap-x-6 @[1100px]:col-span-4 @[1100px]:flex" label="Seu desempenho">
            <header className="mb-3.5 flex min-h-8 items-center @[700px]:col-span-2"><h2 className="text-[15px] font-semibold">Seu desempenho</h2></header>
            <Gauge score={perf} label="Seu desempenho" unit={data.recentEvaluations?.length ? "média das avaliações da coordenação" : "sem avaliações ainda"} />
            <div className="flex flex-col @[1100px]:contents">
              <div className="mt-4 grid gap-1">
                <h3 className="text-sm font-semibold">{perf >= 80 ? "Ótimo ritmo" : perf > 0 ? "Há espaço para crescer" : "Primeira avaliação a caminho"}</h3>
                <p className="cb-muted text-[12.5px]">{perf > 0 ? "A nota soma técnica, comunicação, pontualidade e postura das avaliações da coordenação." : "Depois dos primeiros atendimentos, a coordenação registra sua avaliação aqui."}</p>
              </div>
              <button type="button" onClick={() => onGo("analytics")} className="mt-auto inline-flex items-center gap-1.5 self-start pt-3.5 text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:decoration-current">
                Ver análise completa <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </Land>

          <Land i={2} className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-8" label="Atendimentos por mês">
            <MonthlyBars title="Atendimentos por mês" tip="Atendimentos atribuídos a você a cada mês." current={series.cur} previous={series.prev} year={year} currentMonth={month} unitLabel="atendimentos"
              extraRows={(i, y) => (y === "cur" ? [{ label: "Concluídos", value: num(series.done[i] ?? 0) }] : [])} />
          </Land>

          <Land i={3} className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-7" label="Seus horários">
            <Heatmap title="Seus horários" tip="Quando seus atendimentos acontecem, por dia e período." rows={heat} rowLabels={PERIODS} rowShort={["Man", "Tar", "Noi"]} unit="atendimentos" />
          </Land>

          <Land i={4} className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-5" label="Tipos de atendimento">
            <Donut title="Tipos de atendimento" tip="Distribuição dos seus atendimentos por tipo de serviço." parts={parts} totalLabel="atendimentos no total" />
          </Land>

          <Land i={5} className="cb-pane col-span-12 overflow-hidden" label="Seus atendimentos">
            <div className="flex flex-wrap items-center gap-2.5 px-5 pb-3 pt-5 max-sm:px-4">
              <h2 className="text-[15px] font-semibold">Seus atendimentos</h2>
              <Segmented tabs small label="Filtro" items={[{ id: "open", label: "Em aberto" }, { id: "done", label: "Concluídos" }, { id: "all", label: "Todos" }]} value={scope} onChange={setScope} />
              <label className="relative ml-auto min-w-0 flex-[1_1_200px] sm:max-w-[280px]">
                <span className="sr-only">Buscar</span>
                <Search size={16} className="cb-faint pointer-events-none absolute left-[13px] top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input className="cb-input rounded-full pl-9 max-md:text-base" placeholder="Protocolo, nome ou serviço" value={q} onChange={(e) => setQ(e.target.value)} />
              </label>
            </div>
            <div className="cb-scroll overflow-x-auto">
              <table className="w-full border-collapse text-[13.5px]">
                <thead>
                  <tr className="cb-muted bg-[var(--cb-surface-2)] text-left text-xs">
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] py-2.5 pl-5 pr-3.5 font-semibold max-sm:pl-4">Protocolo</th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold">Pessoa atendida</th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold max-md:hidden">Serviço</th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold max-lg:hidden">Data</th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] py-2.5 pl-3.5 pr-5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody key={`${scope}-${q}`}>
                  {list.map((r, i) => (
                    <motion.tr key={r.id} tabIndex={0} onClick={() => onGo("attendances")} onKeyDown={(e) => { if (e.key === "Enter") onGo("attendances"); }}
                      className="cb-row cursor-pointer border-b border-[var(--cb-line)] last:border-b-0"
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EXPO, delay: Math.min(i, 10) * 0.035 + 0.1 }}>
                      <td className="h-[52px] whitespace-nowrap py-1.5 pl-5 pr-3.5 font-semibold max-sm:pl-4">{r.protocol}</td>
                      <td className="px-3.5 py-1.5"><b className="block font-semibold">{r.client}</b><small className="cb-faint block text-xs">{relTime(r.created)}</small></td>
                      <td className="cb-muted px-3.5 py-1.5 max-md:hidden">{r.service}</td>
                      <td className="cb-muted whitespace-nowrap px-3.5 py-1.5 max-lg:hidden">{r.date ? new Date(`${r.date}T12:00:00`).toLocaleDateString("pt-BR") : "—"}{r.time ? ` às ${r.time.slice(0, 5)}` : ""}</td>
                      <td className="whitespace-nowrap py-1.5 pl-3.5 pr-5"><StatusDot color={st(r.status).color} label={st(r.status).label} /></td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
              {!list.length && <EmptyState title="Nada por aqui" hint={`Sem atendimentos ${scope === "open" ? "em aberto" : scope === "done" ? "concluídos" : ""} no momento.`} />}
            </div>
          </Land>
        </div>
      </div>
      <p className="sr-only">{MESES[month]} de {year}</p>
    </div>
  );
}
