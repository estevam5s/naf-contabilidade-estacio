"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CalendarCheck, Check, Clock, Download, Search } from "lucide-react";
import {
  BACK, Donut, EmptyState, EXPO, Equaliser, Gauge, Heatmap, KpiTile, Land, MESES, MiniBars, MiniRing, MonthlyBars, Segmented, Spark, StatusDot, num, pct, relTime,
} from "./primitives";
import { useCorbel } from "./CorbelShell";

export interface Overview {
  generatedAt: string;
  year: number;
  month: number;
  kpis: {
    openAppointments: number; unassigned: number; requestsThisMonth: number; requestsDelta: number | null;
    completedThisMonth: number; completedDelta: number | null; completionRate: number; satisfaction: number | null; ratedCount: number;
    activeStudents: number; newStudents: number; activeServices: number; totalServices: number; waitingChats: number; today: number; totalAppointments: number;
  };
  score: number;
  byStatus: Record<string, number>;
  monthly: { current: number[]; previous: number[]; completed: number[] };
  last3: number[];
  heat: number[][];
  periods: string[];
  categories: { label: string; value: number }[];
  recent: { id: string; protocol: string | null; client: string | null; service: string; status: string; urgency: string | null; date: string | null; time: string | null; createdAt: string }[];
  notices: { id: string; kind: string; text: string; at: string; unread: boolean }[];
}

export const STATUS: Record<string, { label: string; color: string }> = {
  pending: { label: "Pendente", color: "var(--cb-lemon)" },
  scheduled: { label: "Agendado", color: "var(--cb-sky)" },
  confirmed: { label: "Confirmado", color: "var(--cb-c1)" },
  in_progress: { label: "Em atendimento", color: "var(--cb-c2)" },
  rescheduled: { label: "Remarcado", color: "var(--cb-c4)" },
  completed: { label: "Concluído", color: "var(--cb-up)" },
  cancelled: { label: "Cancelado", color: "var(--cb-down)" },
  no_show: { label: "Não compareceu", color: "var(--cb-coral)" },
};
const statusOf = (s: string) => STATUS[s] ?? { label: s, color: "var(--cb-faint)" };

const SCOPES = [
  { id: "all", label: "Todos" },
  { id: "open", label: "Em aberto" },
  { id: "done", label: "Concluídos" },
] as const;
type Scope = (typeof SCOPES)[number]["id"];

function scoreNote(o: Overview) {
  const k = o.kpis;
  if (!k.totalAppointments) return ["Ainda sem atendimentos", "Assim que os primeiros pedidos chegarem pelo site, a nota passa a ser calculada."];
  if (k.unassigned > 0) return [`${k.unassigned} pedido${k.unassigned > 1 ? "s" : ""} sem estudante`, "Distribuir a fila em aberto é o que mais sobe a nota agora."];
  if (k.satisfaction !== null && k.satisfaction < 4) return ["Satisfação abaixo de 4", "Vale revisar os atendimentos com nota baixa no histórico."];
  return ["Fila em dia", "Todos os pedidos em aberto têm estudante responsável."];
}

export default function CoordinatorOverview({ data, onGo }: { data: Overview; onGo: (view: string) => void }) {
  const { toast } = useCorbel();
  const [scope, setScope] = useState<Scope>("all");
  const [q, setQ] = useState("");
  const [exported, setExported] = useState(false);
  const k = data.kpis;
  const m = data.month;
  const note = scoreNote(data);
  const satShare = k.satisfaction === null ? 0 : k.satisfaction / 5;
  const eq = useMemo(() => {
    const cur = data.monthly.current;
    const max = Math.max(1, ...cur.slice(0, m + 1));
    return Array.from({ length: 8 }, (_, i) => (cur[(m - 7 + i + 12) % 12] ?? 0) / max);
  }, [data, m]);
  const spark = useMemo(() => Array.from({ length: 8 }, (_, i) => {
    const idx = m - 7 + i;
    return idx < 0 ? data.monthly.previous[idx + 12] ?? 0 : data.monthly.completed[idx] ?? 0;
  }), [data, m]);

  const rows = data.recent.filter((r) => {
    const open = !["completed", "cancelled", "no_show"].includes(r.status);
    if (scope === "open" && !open) return false;
    if (scope === "done" && r.status !== "completed") return false;
    const t = q.trim().toLowerCase();
    return !t || `${r.protocol ?? ""} ${r.client ?? ""} ${r.service}`.toLowerCase().includes(t);
  });

  const doExport = () => {
    const lines: (string | number)[][] = [
      ["NAF Estácio Florianópolis", `Resumo do painel (${new Date(data.generatedAt).toLocaleString("pt-BR")})`], [],
      ["Indicador", "Valor"],
      ["Pedidos em aberto", k.openAppointments], ["Sem estudante", k.unassigned], ["Pedidos no mês", k.requestsThisMonth],
      ["Concluídos no mês", k.completedThisMonth], ["Taxa de conclusão", pct(k.completionRate, 1)],
      ["Satisfação média", k.satisfaction === null ? "sem avaliações" : k.satisfaction.toFixed(2)], ["Estudantes ativos", k.activeStudents], [],
      ["Mês", `Pedidos ${data.year}`, `Pedidos ${data.year - 1}`, `Concluídos ${data.year}`],
      ...MESES.map((mm, i) => [mm, data.monthly.current[i] ?? 0, data.monthly.previous[i] ?? 0, data.monthly.completed[i] ?? 0]),
    ];
    const csv = lines.map((r) => r.map((c) => (/[",;\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(",")).join("\n");
    const name = `naf-painel-${data.year}-${String(m + 1).padStart(2, "0")}.csv`;
    try {
      const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url; a.download = name; a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { /* download bloqueado: o aviso ainda confirma */ }
    setExported(true);
    window.setTimeout(() => setExported(false), 1600);
    toast(`Exportado ${name}`);
  };

  return (
    <div className="flex flex-col gap-4">
      <motion.div className="flex flex-wrap items-center justify-between gap-2.5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}>
        <p className="cb-faint flex items-center gap-1.5 text-[12.5px]"><Clock size={15} aria-hidden="true" />{MESES[m]} de {data.year}, atualizado {relTime(data.generatedAt)}</p>
        <div className="flex gap-2 max-sm:w-full">
          <button type="button" className="cb-btn max-sm:flex-1" onClick={() => onGo("appointments")}><CalendarCheck size={16} aria-hidden="true" />Abrir agenda</button>
          <button type="button" className="cb-btn cb-btn-ink max-sm:flex-1" onClick={doExport}>
            <motion.span key={String(exported)} initial={{ scale: 0.72 }} animate={{ scale: 1 }} transition={{ duration: 0.55, ease: BACK }} className="inline-flex">
              {exported ? <Check size={16} aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
            </motion.span>
            Exportar CSV
          </button>
        </div>
      </motion.div>

      <div className="@container">
        <div className="grid grid-cols-12 gap-4 max-sm:gap-3">
          <section aria-label="Indicadores" className="col-span-12 grid grid-cols-2 gap-4 max-sm:gap-2.5 @[760px]:grid-cols-4">
            <KpiTile i={0} tone="sky" label="Pedidos no mês" tip="Pedidos de atendimento criados neste mês pelo site, chat ou coordenação." value={k.requestsThisMonth} format={num} delta={k.requestsDelta} more="Ver atendimentos" onMore={() => onGo("appointments")}>
              <MiniBars values={data.last3} delay={0.45} />
            </KpiTile>
            <KpiTile i={1} tone="mint" label="Concluídos no mês" tip="Atendimentos marcados como concluídos neste mês." value={k.completedThisMonth} format={num} delta={k.completedDelta} more="Ver histórico" onMore={() => onGo("history")}>
              <Spark values={spark} delay={0.45} />
            </KpiTile>
            <KpiTile i={2} tone="lemon" label="Satisfação" tip="Média das notas de 1 a 5 dadas pelos atendidos." value={k.satisfaction ?? 0} format={(n) => (k.satisfaction === null ? "—" : n.toFixed(1).replace(".", ","))} delta={null} deltaLabel={k.ratedCount ? `${k.ratedCount} avaliações` : "sem avaliações ainda"} more="Ver relatórios" onMore={() => onGo("reports")}>
              <MiniRing share={satShare} delay={0.45} />
            </KpiTile>
            <KpiTile i={3} tone="coral" label="Em aberto" tip="Pedidos pendentes, agendados, confirmados ou em atendimento." value={k.openAppointments} format={num} delta={null} deltaLabel={k.unassigned ? `${k.unassigned} sem estudante` : "todos com estudante"} more="Distribuir fila" onMore={() => onGo("fiscal")}>
              <Equaliser values={eq} delay={0.45} />
            </KpiTile>
          </section>

          <Land i={1} className="cb-ocean col-span-12 flex flex-col p-5 max-sm:p-4 @[700px]:grid @[700px]:grid-cols-2 @[700px]:items-center @[700px]:gap-x-6 @[1100px]:col-span-4 @[1100px]:flex" label="Desempenho do núcleo">
            <header className="mb-3.5 flex min-h-8 items-center @[700px]:col-span-2"><h2 className="text-[15px] font-semibold">Desempenho do núcleo</h2></header>
            <Gauge score={data.score} label="Desempenho do núcleo" />
            <div className="flex flex-col @[1100px]:contents">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={note[0]} className="mt-4 grid gap-1" aria-live="polite" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6, transition: { duration: 0.2 } }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
                  <h3 className="text-sm font-semibold">{note[0]}</h3>
                  <p className="cb-muted text-[12.5px]">{note[1]}</p>
                  <p className="cb-faint text-xs">Conclusão {pct(k.completionRate)} · satisfação {k.satisfaction === null ? "sem dados" : `${k.satisfaction.toFixed(1).replace(".", ",")}/5`} · fila com estudante</p>
                </motion.div>
              </AnimatePresence>
              <button type="button" onClick={() => onGo("fiscal")} className="mt-auto inline-flex items-center gap-1.5 self-start pt-3.5 text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:decoration-current">
                Ir para a fila <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </Land>

          <Land i={2} className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-8" label="Pedidos por mês">
            <MonthlyBarsLazy data={data} />
          </Land>

          <Land i={3} className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-7" label="Procura por horário">
            <Heatmap title="Procura por horário" tip="Pedidos das últimas 8 semanas pelo dia e período preferidos." rows={data.heat} rowLabels={data.periods} rowShort={data.periods.map((p) => p.slice(0, 3))} unit="pedidos" />
          </Land>

          <Land i={4} className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-5" label="Serviços procurados">
            <Donut title="Serviços procurados" tip="Distribuição dos pedidos por categoria de serviço." parts={data.categories.length ? data.categories : [{ label: "Sem pedidos", value: 0 }]} totalLabel="pedidos desde o ano passado" />
          </Land>

          <Land i={5} className="cb-pane col-span-12 overflow-hidden" label="Pedidos recentes">
            <div className="flex flex-wrap items-center gap-2.5 px-5 pb-3 pt-5 max-sm:px-4">
              <h2 className="text-[15px] font-semibold">Pedidos recentes</h2>
              <div className="cb-noscroll -m-[3px] overflow-x-auto p-[3px]">
                <Segmented tabs small label="Filtro" items={[...SCOPES]} value={scope} onChange={setScope} />
              </div>
              <label className="relative ml-auto min-w-0 flex-[1_1_200px] sm:max-w-[280px]">
                <span className="sr-only">Buscar pedido</span>
                <Search size={16} className="cb-faint pointer-events-none absolute left-[13px] top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input className="cb-input rounded-full pl-9 max-md:text-base" placeholder="Protocolo, nome ou serviço" value={q} onChange={(e) => setQ(e.target.value)} />
              </label>
            </div>
            <div className="cb-scroll overflow-x-auto">
              <table className="w-full border-collapse text-[13.5px]">
                <thead>
                  <tr className="cb-muted bg-[var(--cb-surface-2)] text-left text-xs">
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] py-2.5 pl-5 pr-3.5 font-semibold max-sm:pl-4">Protocolo</th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold">Atendido</th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold max-md:hidden">Serviço</th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold max-lg:hidden">Data preferida</th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] py-2.5 pl-3.5 pr-5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody key={`${scope}-${q}`}>
                  {rows.map((r, i) => (
                    <motion.tr
                      key={r.id}
                      tabIndex={0}
                      onClick={() => onGo("fiscal")}
                      onKeyDown={(e) => { if (e.key === "Enter") onGo("fiscal"); }}
                      className="cb-row cursor-pointer border-b border-[var(--cb-line)] last:border-b-0"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, ease: EXPO, delay: Math.min(i, 10) * 0.035 + 0.1 }}
                    >
                      <td className="h-[52px] whitespace-nowrap py-1.5 pl-5 pr-3.5 font-semibold max-sm:pl-4">{r.protocol || "—"}</td>
                      <td className="px-3.5 py-1.5"><b className="block font-semibold">{r.client || "Sem nome"}</b><small className="cb-faint block text-xs">{relTime(r.createdAt)}</small></td>
                      <td className="cb-muted px-3.5 py-1.5 max-md:hidden">{r.service || "—"}</td>
                      <td className="cb-muted whitespace-nowrap px-3.5 py-1.5 max-lg:hidden">{r.date ? new Date(`${r.date}T12:00:00`).toLocaleDateString("pt-BR") : "—"}{r.time ? ` às ${r.time.slice(0, 5)}` : ""}</td>
                      <td className="whitespace-nowrap py-1.5 pl-3.5 pr-5"><StatusDot color={statusOf(r.status).color} label={statusOf(r.status).label} /></td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
              {!rows.length && <EmptyState title="Nenhum pedido aqui" hint="Troque o filtro ou limpe a busca." />}
            </div>
          </Land>
        </div>
      </div>
    </div>
  );
}

function MonthlyBarsLazy({ data }: { data: Overview }) {
  const done = data.monthly.completed;
  return (
    <MonthlyBars
      title="Pedidos por mês"
      tip="Pedidos de atendimento criados a cada mês. Passe o mouse ou use as setas para comparar com o ano anterior."
      current={data.monthly.current}
      previous={data.monthly.previous}
      year={data.year}
      currentMonth={data.month}
      unitLabel="pedidos"
      extraRows={(i, y) => (y === "cur" ? [{ label: "Concluídos", value: num(done[i] ?? 0) }] : [])}
    />
  );
}
