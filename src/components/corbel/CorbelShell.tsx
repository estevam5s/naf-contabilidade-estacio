"use client";
/**
 * CorbelShell: a moldura do painel no system design do dashboard.md.
 * Dock escuro (esquerda no desktop, barra inferior no celular), topo com abas em
 * pílula + "Mais", sub-abas de vidro, título que sobe, chip ao vivo, toasts,
 * notificações e tema claro/escuro com a transição em círculo.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { Bell, Check, ChevronDown, LogOut, Moon, MoreHorizontal, Palette, Sun, X, type LucideIcon } from "lucide-react";
import "@fontsource-variable/urbanist";
import { CORBEL_STYLE } from "./styles";
import { Avatar, BACK, EXPO, Odometer, PillTabs, RiseTitle, Segmented, Sheet, num, relTime, useMedia, type PillItem } from "./primitives";

export type CorbelTheme = "light" | "dark";
export type CorbelPalette = "mono" | "pastel" | "ocean" | "sage";

export interface CorbelPage { label: string; title?: string; icon: LucideIcon; badge?: number }
export interface CorbelGroup { id: string; label: string; icon: LucideIcon; pages: string[] }
export interface CorbelNotice { id: string; text: string; at?: string | number | Date | null; icon?: LucideIcon; unread?: boolean; onOpen?: () => void }
export interface CorbelDockAction { id: string; label: string; icon: LucideIcon; onClick: () => void; current?: boolean }

interface Ctx { toast: (text: string) => void; go: (view: string) => void; view: string }
const CorbelCtx = createContext<Ctx>({ toast: () => {}, go: () => {}, view: "" });
export const useCorbel = () => useContext(CorbelCtx);

/** Marca da Estácio: o losango em quatro facetas. */
export function EstacioMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <polygon points="32,3 31,31 4,32" fill="#b1ded3" />
      <polygon points="32,3 60,32 33,31" fill="#6dc8bf" />
      <polygon points="4,32 31,33 32,61" fill="#00c0f3" />
      <polygon points="33,33 60,32 32,61" fill="#16aebd" />
    </svg>
  );
}

const PALETTES: { id: CorbelPalette; label: string; swatch: string[] }[] = [
  { id: "ocean", label: "Oceano", swatch: ["#2f78a4", "#7cc4ea", "#1f6a64"] },
  { id: "pastel", label: "Pastel", swatch: ["#8ec3ea", "#a9dfc6", "#f2b8ab"] },
  { id: "sage", label: "Sálvia", swatch: ["#2f6b4f", "#9ccfb0", "#d9c58a"] },
  { id: "mono", label: "Mono", swatch: ["#121212", "#8a8a86", "#d6d6d2"] },
];

const LS_THEME = "naf-cb-theme";
const LS_PALETTE = "naf-cb-palette";

function MoreMenu({ groups, current, onGo, onClose, triggerRef }: { groups: CorbelGroup[]; current: string | null; onGo: (g: CorbelGroup) => void; onClose: () => void; triggerRef: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { onClose(); triggerRef.current?.focus(); } };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !triggerRef.current?.contains(t)) onClose();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", onDown); };
  }, [onClose, triggerRef]);
  return (
    <motion.div
      ref={ref}
      id="cb-more-menu"
      className="cb-float absolute right-0 top-[calc(100%+10px)] z-50 w-[248px] rounded-[20px] p-1.5"
      initial={{ opacity: 0, y: -6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.14 } }}
      transition={{ duration: 0.3, ease: BACK }}
      style={{ transformOrigin: "top right" }}
    >
      <ul className="m-0 grid list-none gap-0.5 p-0">
        {groups.map((g) => {
          const on = current === g.id;
          return (
            <li key={g.id}>
              <button
                type="button"
                aria-current={on ? "page" : undefined}
                onClick={() => { onGo(g); onClose(); }}
                className={`flex h-11 w-full items-center gap-3 rounded-[14px] px-3 text-left text-[14px] font-semibold transition-colors ${on ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]" : "hover:bg-[var(--cb-well)]"}`}
              >
                <g.icon size={18} aria-hidden="true" className={on ? "" : "cb-muted"} />
                {g.label}
              </button>
            </li>
          );
        })}
      </ul>
    </motion.div>
  );
}

function MoreSheet({ groups, pages, view, onGo, onClose, triggerRef, extra }: {
  groups: CorbelGroup[]; pages: Record<string, CorbelPage>; view: string; onGo: (v: string) => void; onClose: () => void; triggerRef: RefObject<HTMLButtonElement | null>; extra: CorbelDockAction[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => { onClose(); triggerRef.current?.focus(); }, [onClose, triggerRef]);
  useEffect(() => {
    (ref.current?.querySelector<HTMLElement>("[aria-current=page]") ?? ref.current?.querySelector<HTMLElement>("[data-sheet-item]"))?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab" || !ref.current) return;
      const els = [...ref.current.querySelectorAll<HTMLElement>("button")];
      const first = els[0], last = els[els.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const wide = () => { if (mq.matches) onClose(); };
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", wide);
    return () => { document.removeEventListener("keydown", onKey); mq.removeEventListener("change", wide); };
  }, [close, onClose]);
  return (
    <>
      <motion.button
        type="button"
        tabIndex={-1}
        aria-label="Fechar menu"
        onClick={close}
        className="fixed inset-0 z-[44] cursor-default bg-[rgba(10,16,20,.32)] backdrop-blur-[2px] lg:hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.div
        ref={ref}
        id="cb-more-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Todas as seções"
        className="cb-float cb-scroll fixed inset-x-3 bottom-[calc(max(12px,env(safe-area-inset-bottom))+68px)] z-[45] mx-auto max-h-[calc(100dvh-110px)] max-w-[380px] overflow-y-auto rounded-[24px] p-2 text-[var(--cb-text)] lg:hidden"
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.16 } }}
        transition={{ duration: 0.35, ease: BACK }}
        style={{ transformOrigin: "bottom center" }}
      >
        <div className="flex items-center justify-between px-2.5 pb-0.5 pt-1">
          <p className="text-[15px] font-bold">Seções</p>
          <button type="button" onClick={close} aria-label="Fechar" className="cb-muted grid h-9 w-9 place-items-center rounded-full hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)]">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {groups.map((g) => (
          <nav key={g.id} aria-labelledby={`cb-more-${g.id}`} className="mt-0.5">
            <p id={`cb-more-${g.id}`} className="cb-faint px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.06em]">{g.label}</p>
            <ul className="m-0 grid list-none gap-0.5 p-0">
              {g.pages.map((id) => {
                const p = pages[id];
                if (!p) return null;
                const on = id === view;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      data-sheet-item=""
                      aria-current={on ? "page" : undefined}
                      onClick={() => { onGo(id); close(); }}
                      className={`flex h-11 w-full items-center gap-3 rounded-[14px] pl-3 pr-3 text-left text-[14.5px] font-semibold transition-colors ${on ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]" : "hover:bg-[var(--cb-well)]"}`}
                    >
                      <p.icon size={18} aria-hidden="true" className={on ? "" : "cb-muted"} />
                      {p.label}
                      {p.badge ? <span className="ml-auto min-w-5 rounded-full bg-[var(--cb-coral)] px-1.5 text-center text-[11px] font-bold leading-[18px] text-[#14202a]">{p.badge}</span> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        ))}
        {extra.length > 0 && (
          <div className="mt-1 border-t border-[var(--cb-line)] pt-1">
            {extra.map((a) => (
              <button key={a.id} type="button" onClick={() => { a.onClick(); close(); }} className="flex h-11 w-full items-center gap-3 rounded-[14px] px-3 text-left text-[14.5px] font-semibold hover:bg-[var(--cb-well)]">
                <a.icon size={18} aria-hidden="true" className="cb-muted" />{a.label}
              </button>
            ))}
          </div>
        )}
      </motion.div>
    </>
  );
}

export interface CorbelShellProps {
  brand: string;
  brandSub?: string;
  groups: CorbelGroup[];
  pages: Record<string, CorbelPage>;
  view: string;
  onView: (v: string) => void;
  user: { name: string; role?: string };
  notices?: CorbelNotice[];
  onNoticesRead?: () => void;
  live?: { value: number; label: string; title: string } | null;
  dock?: CorbelDockAction[];
  onLogout?: () => void;
  headerExtra?: ReactNode;
  /** quantas abas aparecem antes do "Mais" abaixo de 1440px */
  narrowTabs?: number;
  /** módulos antigos dentro do painel: aplica a ponte de cores do Corbel */
  legacy?: boolean;
  children: ReactNode;
}

export default function CorbelShell({
  brand, brandSub, groups, pages, view, onView, user, notices = [], onNoticesRead, live, dock = [], onLogout, headerExtra, narrowTabs = 4, legacy = true, children,
}: CorbelShellProps) {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const { resolvedTheme, setTheme: setSiteTheme } = useTheme();
  const [theme, setTheme] = useState<CorbelTheme>("light");
  const [palette, setPalette] = useState<CorbelPalette>("ocean");
  const [bell, setBell] = useState(false);
  const [look, setLook] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [moreMenu, setMoreMenu] = useState(false);
  const [moreSheet, setMoreSheet] = useState(false);
  const tabsWrap = useRef<HTMLDivElement>(null);
  const moreTabRef = useRef<HTMLElement | null>(null);
  const sheetBtnRef = useRef<HTMLButtonElement | null>(null);
  const wideTabs = useMedia("(min-width: 1440px)");
  const closeMenu = useCallback(() => setMoreMenu(false), []);
  const closeSheet = useCallback(() => setMoreSheet(false), []);
  useEffect(() => { if (wideTabs) setMoreMenu(false); }, [wideTabs]);

  /* tema e paleta: lembra a escolha; sem escolha, segue o tema do site */
  useEffect(() => {
    const t = localStorage.getItem(LS_THEME) as CorbelTheme | null;
    const p = localStorage.getItem(LS_PALETTE) as CorbelPalette | null;
    if (p && PALETTES.some((x) => x.id === p)) setPalette(p);
    if (t === "light" || t === "dark") setTheme(t);
    else if (resolvedTheme === "dark") setTheme("dark");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  const go = useCallback((v: string) => {
    onView(v);
    setBell(false);
    setMoreMenu(false);
    mainRef.current?.scrollTo({ top: 0 });
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1023.98px)").matches) {
      const top = rootRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0) window.scrollBy({ top, behavior: reduce ? "auto" : "smooth" });
    }
  }, [onView, reduce]);

  const setThemeTo = (next: CorbelTheme, btn?: HTMLElement | null) => {
    if (next === theme) return;
    localStorage.setItem(LS_THEME, next);
    const flip = () => { if (rootRef.current) rootRef.current.dataset.theme = next; setTheme(next); setSiteTheme(next); };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!doc.startViewTransition || reduce || !btn) { flip(); return; }
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    doc.startViewTransition(flip).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 620, easing: "cubic-bezier(.65,0,.35,1)", pseudoElement: "::view-transition-new(root)" },
      );
    }).catch(() => { /* a transição é decoração */ });
  };
  const choosePalette = (p: CorbelPalette) => { setPalette(p); localStorage.setItem(LS_PALETTE, p); };

  useEffect(() => {
    if (!bell) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setBell(false); };
    const onDown = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest("[data-cb-bell]")) setBell(false); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", onDown); };
  }, [bell]);

  const groupOf = useCallback((v: string) => groups.find((g) => g.pages.includes(v)) ?? null, [groups]);
  const curGroup = groupOf(view);
  const shown = wideTabs ? groups : groups.slice(0, narrowTabs);
  const over = wideTabs ? [] : groups.slice(narrowTabs);
  const curInMore = !!curGroup && over.some((g) => g.id === curGroup.id);
  const tabValue = curInMore ? "more" : curGroup?.id ?? null;
  const groupBadge = (g: CorbelGroup) => g.pages.reduce((s, id) => s + (pages[id]?.badge ?? 0), 0) || undefined;
  const tabItems: PillItem<string>[] = [
    ...shown.map((g) => ({ id: g.id, label: g.label, count: groupBadge(g) })),
    ...(over.length
      ? [{
          id: "more",
          label: "Mais",
          current: false,
          trail: <ChevronDown size={14} strokeWidth={2.4} aria-hidden="true" className={`-ml-0.5 transition-transform ${moreMenu ? "rotate-180" : ""}`} />,
          sr: curInMore && curGroup ? `, mostrando ${curGroup.label}` : undefined,
          attrs: { "aria-expanded": moreMenu, "aria-controls": moreMenu ? "cb-more-menu" : undefined },
        }]
      : []),
  ];
  const subs = curGroup && curGroup.pages.length > 1 ? curGroup.pages : null;
  const unreadN = notices.filter((n) => n.unread).length;
  const page = pages[view];
  const ctx = useMemo(() => ({ toast, go, view }), [toast, go, view]);

  /* celular: as duas primeiras seções viram botões do dock; o resto mora no "Mais" */
  const phoneQuick = groups.slice(0, 2);
  const allExtra: CorbelDockAction[] = [...dock, ...(onLogout ? [{ id: "logout", label: "Sair", icon: LogOut, onClick: onLogout }] : [])];
  const inSheet = !!curGroup && !phoneQuick.some((g) => g.id === curGroup.id);

  return (
    <CorbelCtx.Provider value={ctx}>
      <MotionConfig reducedMotion="user">
        <div ref={rootRef} data-theme={theme} data-palette={palette} className="cb relative isolate min-h-[100dvh] w-full min-w-0 overflow-x-clip lg:h-[100dvh] lg:overflow-hidden">
          <style>{CORBEL_STYLE}</style>
          <div className="cb-mesh pointer-events-none fixed inset-0 -z-10 overflow-hidden lg:absolute" aria-hidden="true"><i /><i /><i /></div>

          <div className="relative mx-auto flex w-full max-w-[100rem] flex-col lg:h-full">
            <div className="fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex justify-center lg:absolute lg:inset-x-auto lg:bottom-0 lg:left-5 lg:top-0 lg:items-center">
              <motion.nav
                aria-label="Atalhos e ferramentas"
                data-cb-bell=""
                className="relative flex gap-1 rounded-full bg-[var(--cb-dock)] p-1.5 text-[var(--cb-on-dock)] shadow-[0_20px_40px_-18px_rgba(10,20,30,.5)] lg:flex-col lg:p-2 [.cb[data-theme=dark]_&]:shadow-[inset_0_0_0_1px_var(--cb-line),0_20px_40px_-18px_rgba(0,0,0,.6)] [.cb[data-theme=dark]_&]:backdrop-blur-[18px]"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.7, ease: EXPO, delay: 0.1 }}
              >
                {phoneQuick.map((g) => {
                  const b = groupBadge(g);
                  return (
                    <button key={g.id} type="button" onClick={() => go(g.pages[0]!)} aria-current={curGroup?.id === g.id ? "page" : undefined} aria-label={b ? `${g.label}, ${b} pendentes` : g.label} className="cb-dock-btn lg:hidden">
                      <g.icon size={18} aria-hidden="true" />
                      {b ? <span className="absolute right-px top-0.5 h-[18px] min-w-[18px] rounded-full bg-[var(--cb-coral)] px-[5px] text-center text-[11px] font-bold leading-[18px] text-[#14202a]">{b}</span> : null}
                    </button>
                  );
                })}
                <span className="mx-1 my-2.5 w-px bg-white/15 lg:hidden" aria-hidden="true" />
                {dock.map((a) => (
                  <button key={a.id} type="button" onClick={a.onClick} aria-label={a.label} aria-current={a.current ? "page" : undefined} className="cb-dock-btn max-lg:hidden">
                    <a.icon size={18} aria-hidden="true" />
                    <span className="cb-tipr">{a.label}</span>
                  </button>
                ))}
                <button
                  type="button"
                  ref={sheetBtnRef}
                  onClick={() => { setBell(false); setMoreSheet((o) => !o); }}
                  aria-label={inSheet && page ? `Todas as seções, mostrando ${page.label}` : "Todas as seções"}
                  aria-expanded={moreSheet}
                  aria-haspopup="dialog"
                  aria-controls={moreSheet ? "cb-more-sheet" : undefined}
                  data-on={inSheet ? "true" : undefined}
                  className="cb-dock-btn lg:hidden"
                >
                  <MoreHorizontal size={18} aria-hidden="true" />
                </button>
                <span className="mx-1 my-2.5 w-px bg-white/15 max-lg:hidden lg:mx-2.5 lg:my-1 lg:h-px lg:w-auto" aria-hidden="true" />
                <button type="button" onClick={() => setBell((b) => !b)} aria-label={unreadN ? `Notificações, ${unreadN} novas` : "Notificações"} aria-expanded={bell} aria-haspopup="dialog" className="cb-dock-btn">
                  <Bell size={18} aria-hidden="true" />
                  {unreadN > 0 && <span className="absolute right-[11px] top-[10px] h-2 w-2 rounded-full bg-[var(--cb-down)] shadow-[0_0_0_2px_var(--cb-dock)]" aria-hidden="true" />}
                  <span className="cb-tipr">Notificações</span>
                </button>
                <button type="button" onClick={() => setLook(true)} aria-label="Aparência" className="cb-dock-btn max-sm:hidden">
                  <Palette size={18} aria-hidden="true" />
                  <span className="cb-tipr">Aparência</span>
                </button>
                <button type="button" onClick={(e) => setThemeTo(theme === "dark" ? "light" : "dark", e.currentTarget)} aria-label={theme === "dark" ? "Mudar para tema claro" : "Mudar para tema escuro"} className="cb-dock-btn">
                  <motion.span key={theme} className="inline-flex" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45, ease: BACK }}>
                    {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
                  </motion.span>
                  <span className="cb-tipr">Tema</span>
                </button>
                {onLogout && (
                  <button type="button" onClick={onLogout} aria-label="Sair" className="cb-dock-btn max-lg:hidden">
                    <LogOut size={18} aria-hidden="true" />
                    <span className="cb-tipr">Sair</span>
                  </button>
                )}

                <AnimatePresence>
                  {bell && (
                    <div className="absolute bottom-[calc(100%+10px)] left-1/2 w-[min(360px,calc(100vw-24px))] -translate-x-1/2 lg:bottom-auto lg:left-[calc(100%+14px)] lg:top-1/2 lg:-translate-y-1/2 lg:translate-x-0">
                      <motion.div
                        role="dialog"
                        aria-label="Notificações"
                        className="cb-float overflow-hidden rounded-[22px] text-[var(--cb-text)]"
                        initial={{ opacity: 0, scale: 0.95, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.97, y: 4, transition: { duration: 0.15 } }}
                        transition={{ duration: 0.35, ease: BACK }}
                      >
                        <div className="flex items-center justify-between border-b border-[var(--cb-line)] px-4 py-3.5">
                          <b className="text-sm font-bold">Notificações</b>
                          {onNoticesRead && unreadN > 0 && <button type="button" className="text-[12.5px] font-semibold text-[var(--cb-primary-ink)] hover:underline" onClick={onNoticesRead}>Marcar como lidas</button>}
                        </div>
                        {notices.length === 0 ? (
                          <p className="cb-muted px-4 py-8 text-center text-[13.5px]">Nada novo por aqui.</p>
                        ) : (
                          <ul className="cb-scroll m-0 max-h-[60vh] list-none overflow-y-auto p-0">
                            {notices.map((n, i) => {
                              const Icon = n.icon ?? Bell;
                              return (
                                <motion.li key={n.id} className={`border-b border-[var(--cb-line)] transition-colors last:border-b-0 ${n.unread ? "bg-[color-mix(in_srgb,var(--cb-primary-soft)_55%,transparent)]" : ""}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04, duration: 0.4 }}>
                                  <button type="button" disabled={!n.onOpen} onClick={() => { n.onOpen?.(); setBell(false); }} className="flex w-full gap-[11px] px-4 py-3 text-left enabled:hover:bg-[var(--cb-well)]">
                                    <span className="cb-well grid h-8 w-8 flex-none place-items-center rounded-full text-[var(--cb-primary)]"><Icon size={16} aria-hidden="true" /></span>
                                    <span className="min-w-0"><p className="text-[13.5px]">{n.text}</p><small className="cb-faint text-xs">{relTime(n.at)}{n.unread ? " · nova" : ""}</small></span>
                                  </button>
                                </motion.li>
                              );
                            })}
                          </ul>
                        )}
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </motion.nav>
            </div>

            <motion.header
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3.5 px-4 pb-3 pt-4 sm:px-6 lg:grid-cols-[auto_1fr_auto] lg:gap-5 lg:pb-5 lg:pl-[104px] lg:pr-7 lg:pt-[22px]"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EXPO }}
            >
              <button type="button" onClick={() => go(groups[0]?.pages[0] ?? view)} className="inline-flex min-w-0 items-center gap-2.5 rounded-[14px] text-left" aria-label={`${brand}: início`}>
                <span className="grid h-10 w-10 flex-none place-items-center rounded-[13px] bg-[var(--cb-glass-3)] shadow-[inset_0_0_0_1px_var(--cb-rim)]"><EstacioMark className="h-6 w-6" /></span>
                <span className="grid min-w-0 leading-[1.2]">
                  <b className="truncate text-[17px] font-bold tracking-[-0.02em] max-md:text-[15px]">{brand}</b>
                  {brandSub ? <small className="cb-muted whitespace-nowrap text-xs max-xl:hidden">{brandSub}</small> : null}
                </span>
              </button>
              <div ref={tabsWrap} className="relative hidden min-w-0 justify-self-center lg:block">
                <PillTabs<string>
                  variant="ink"
                  label="Seções"
                  value={tabValue}
                  onSelect={(v) => {
                    if (v !== "more") { const g = groups.find((x) => x.id === v); if (g) go(g.pages.includes(view) ? view : g.pages[0]!); return; }
                    moreTabRef.current = tabsWrap.current?.querySelector<HTMLElement>('[data-tab="more"]') ?? null;
                    setMoreMenu((o) => !o);
                  }}
                  items={tabItems}
                />
                <AnimatePresence>
                  {moreMenu && over.length > 0 && <MoreMenu groups={over} current={curGroup?.id ?? null} onGo={(g) => go(g.pages[0]!)} onClose={closeMenu} triggerRef={moreTabRef} />}
                </AnimatePresence>
              </div>
              <div className="flex items-center gap-2.5 justify-self-end">
                {headerExtra}
                <span className="grid min-w-0 text-right leading-[1.2] max-xl:hidden">
                  <b className="truncate text-[13.5px] font-semibold">{user.name}</b>
                  {user.role ? <small className="cb-faint text-xs">{user.role}</small> : null}
                </span>
                <span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--cb-glass-2)] p-0.5 shadow-[inset_0_0_0_1px_var(--cb-rim)]" title={user.name}>
                  <Avatar name={user.name} size={38} />
                  <span className="sr-only">Conectado como {user.name}</span>
                </span>
              </div>
            </motion.header>

            <main ref={mainRef} className="cb-scroll min-w-0 flex-1 px-4 pb-[120px] sm:px-6 lg:overflow-y-auto lg:pb-10 lg:pl-[104px] lg:pr-7">
              <div className="mb-5 flex min-h-12 flex-wrap items-center gap-x-[clamp(20px,2.4vw,36px)] gap-y-3 max-md:mb-4">
                <RiseTitle key={view} text={page?.title ?? page?.label ?? ""} />
                {subs && (
                  <motion.div key={`sub-${curGroup?.id}`} className="min-w-0 max-w-full max-md:order-3" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, ease: EXPO }}>
                    <PillTabs<string>
                      variant="glass"
                      label="Nesta seção"
                      value={view}
                      onSelect={go}
                      items={subs.map((id) => ({ id, label: pages[id]?.label ?? id, count: pages[id]?.badge }))}
                    />
                  </motion.div>
                )}
                {live && (
                  <div className="ml-auto inline-flex h-[34px] items-center gap-[7px] rounded-full bg-[var(--cb-mint)] pl-3 pr-[13px] text-[13.5px] font-semibold text-[#14202a] [.cb[data-palette=mono][data-theme=dark]_&]:bg-[var(--cb-glass-2)] [.cb[data-palette=mono][data-theme=dark]_&]:text-[var(--cb-text)] [.cb[data-palette=mono]:not([data-theme=dark])_&]:shadow-[inset_0_0_0_1px_var(--cb-line)]" title={live.title}>
                    <span className="cb-ping relative h-[7px] w-[7px] rounded-full bg-current" aria-hidden="true" />
                    <Odometer value={live.value} />
                    <span className="sr-only">{num(live.value)} {live.label}</span>
                    <span className="font-medium max-md:hidden">{live.label}</span>
                  </div>
                )}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={view} className={legacy ? "cb-legacy" : undefined} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }} transition={{ duration: 0.45, ease: EXPO }}>
                  {children}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>

          <AnimatePresence>
            {moreSheet && <MoreSheet groups={groups} pages={pages} view={view} onGo={go} onClose={closeSheet} triggerRef={sheetBtnRef} extra={[{ id: "look", label: "Aparência", icon: Palette, onClick: () => setLook(true) }, ...allExtra]} />}
          </AnimatePresence>

          <Sheet open={look} onClose={() => setLook(false)} title="Aparência">
            <section className="grid gap-2.5">
              <h3 className="text-sm font-semibold">Tema</h3>
              <Segmented label="Tema" items={[{ id: "light", label: "Claro" }, { id: "dark", label: "Escuro" }]} value={theme} onChange={(t) => setThemeTo(t as CorbelTheme)} />
            </section>
            <section className="grid gap-2.5">
              <h3 className="text-sm font-semibold">Paleta</h3>
              <div className="grid grid-cols-2 gap-2.5">
                {PALETTES.map((p) => (
                  <button key={p.id} type="button" aria-pressed={palette === p.id} onClick={() => choosePalette(p.id)} className={`flex items-center gap-2.5 rounded-2xl p-3 text-left text-[13.5px] font-semibold transition-shadow ${palette === p.id ? "shadow-[inset_0_0_0_2px_var(--cb-primary)]" : "shadow-[inset_0_0_0_1px_var(--cb-line)] hover:shadow-[inset_0_0_0_1px_var(--cb-line-2)]"}`}>
                    <span className="flex -space-x-1.5" aria-hidden="true">{p.swatch.map((c) => <i key={c} className="h-5 w-5 rounded-full shadow-[0_0_0_2px_var(--cb-surface)]" style={{ background: c }} />)}</span>
                    {p.label}
                    {palette === p.id ? <Check size={15} className="ml-auto" aria-hidden="true" /> : null}
                  </button>
                ))}
              </div>
              <p className="cb-faint text-xs">A escolha fica salva neste navegador.</p>
            </section>
          </Sheet>

          <div className="pointer-events-none fixed inset-x-3 bottom-[92px] z-[90] grid justify-items-center gap-2 lg:bottom-[18px]" role="status" aria-live="polite">
            <AnimatePresence>
              {toasts.map((t) => (
                <motion.div
                  key={t.id}
                  layout
                  className="pointer-events-auto flex max-w-[min(400px,calc(100vw-36px))] items-center gap-2.5 rounded-full bg-[var(--cb-pill)] py-2.5 pl-2.5 pr-4 text-[13.5px] font-semibold text-[var(--cb-on-pill)] shadow-[var(--cb-shadow-pop)]"
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.45, ease: BACK }}
                >
                  <span className="grid h-[26px] w-[26px] flex-none place-items-center rounded-full bg-[var(--cb-mint)] text-[#14202a] shadow-[inset_0_0_0_1px_rgba(0,0,0,.08)]"><Check size={14} strokeWidth={2.4} aria-hidden="true" /></span>
                  {t.text}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </MotionConfig>
    </CorbelCtx.Provider>
  );
}
