"use client";
import { useState } from "react";
import { Download, FileSpreadsheet, FileText, FileType2, Loader2 } from "lucide-react";
import { Segmented } from "./primitives";
import { useCorbel } from "./CorbelShell";

const FORMATS = [
  { id: "pdf", label: "PDF", icon: FileText, ext: "pdf" },
  { id: "xlsx", label: "Excel", icon: FileSpreadsheet, ext: "xlsx" },
  { id: "docx", label: "Word", icon: FileType2, ext: "docx" },
  { id: "csv", label: "CSV", icon: Download, ext: "csv" },
] as const;

/** Exporta o relatório de gestão (/api/naf/management/report) em PDF, Excel, Word ou CSV. */
export default function ManagementReportExport() {
  const { toast } = useCorbel();
  const [period, setPeriod] = useState<"3m" | "6m" | "12m" | "all">("6m");
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");

  const download = async (fmt: (typeof FORMATS)[number]) => {
    setBusy(fmt.id); setErr("");
    try {
      const params = new URLSearchParams({ format: fmt.id, period, status: "all", category: "all" });
      const res = await fetch(`/api/naf/management/report?${params}`);
      if (!res.ok) throw new Error(`O servidor respondeu ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const name = `relatorio-naf-${new Date().toISOString().slice(0, 10)}.${fmt.ext}`;
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(`Baixado ${name}`);
    } catch (e) {
      setErr(`Não foi possível gerar o relatório: ${(e as Error).message}.`);
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="cb-pane grid gap-4 p-5 max-sm:p-4" aria-label="Relatório de gestão">
      <header className="flex flex-wrap items-center gap-2.5">
        <div className="grid gap-0.5">
          <h2 className="text-[15px] font-semibold">Relatório de gestão</h2>
          <p className="cb-muted text-[12.5px]">Atendimentos, categorias e desempenho do núcleo no período escolhido.</p>
        </div>
        <div className="ml-auto">
          <Segmented small label="Período" items={[{ id: "3m", label: "3 meses" }, { id: "6m", label: "6 meses" }, { id: "12m", label: "12 meses" }, { id: "all", label: "Tudo" }]} value={period} onChange={setPeriod} />
        </div>
      </header>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {FORMATS.map((f) => (
          <button key={f.id} type="button" disabled={!!busy} onClick={() => download(f)} className="cb-btn h-12 justify-start disabled:opacity-60">
            {busy === f.id ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <f.icon size={16} aria-hidden="true" />}
            {f.label}
          </button>
        ))}
      </div>
      {err && <p className="text-[12.5px] text-[var(--cb-down)]" role="alert">{err}</p>}
    </section>
  );
}
