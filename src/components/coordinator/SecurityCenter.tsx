'use client'

import { useCallback, useEffect, useState } from 'react'
import { startRegistration, browserSupportsWebAuthn, platformAuthenticatorIsAvailable } from '@simplewebauthn/browser'
import {
  CheckCircle2, Copy, Download, Fingerprint, KeyRound, LifeBuoy, Loader2, Pencil, ShieldAlert,
  ShieldCheck, Smartphone, Trash2, X,
} from 'lucide-react'

type Kind = 'totp' | 'security_key' | 'biometric'
interface Factor { id: string; kind: Kind; name: string; createdAt: string; lastUsedAt: string | null; deviceType: string | null; backedUp: boolean | null; transports: string[] }
interface MfaEvent { event: string; detail: string | null; ip: string | null; user_agent: string | null; created_at: string }
interface Status { enabled: boolean; factors: Factor[]; recoveryLeft: number; events: MfaEvent[] }

const KIND = {
  totp: { label: 'Google Authenticator', hint: 'Código de 6 dígitos que muda a cada 30 segundos. Funciona também com Microsoft Authenticator, Authy e 1Password.', icon: Smartphone },
  security_key: { label: 'Chave de segurança (YubiKey)', hint: 'Chave física USB-A, USB-C ou NFC. Resiste a phishing: só funciona no endereço real do NAF.', icon: KeyRound },
  biometric: { label: 'Biometria do aparelho', hint: 'Touch ID, Face ID, digital do Android ou Windows Hello. A biometria não sai do aparelho.', icon: Fingerprint },
} as const

const EVENT_LABEL: Record<string, string> = {
  login_totp: 'Entrou com o app autenticador',
  login_chave: 'Entrou com a chave de segurança',
  login_biometria: 'Entrou com biometria',
  login_recuperacao: 'Entrou com código de recuperação',
  login_totp_falhou: 'Código do app recusado',
  login_webauthn_falhou: 'Chave ou biometria recusada',
  fator_adicionado: 'Método adicionado',
  fator_removido: 'Método removido',
  codigos_recuperacao_gerados: 'Novos códigos de recuperação',
  cadastro_webauthn_falhou: 'Cadastro de chave não concluído',
}

const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'nunca')

async function api(path: string, method = 'GET', body?: unknown) {
  const r = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  })
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(d.message || 'Falha na operação')
  return d
}

function Panel({ title, children, onClose }: { title: string; children: React.ReactNode; onClose?: () => void }) {
  return (
    <div className="rounded-xl border border-cyan-700/30 bg-cyan-700/5 p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h4 className="font-semibold">{title}</h4>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-md p-1 opacity-70 hover:opacity-100">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {children}
    </div>
  )
}

const inputCls = 'h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-cyan-700/40'
const btnPrimary = 'inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-cyan-700 px-4 text-sm font-semibold text-white hover:bg-cyan-800 disabled:opacity-60'
const btnGhost = 'inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-input px-4 text-sm font-medium hover:bg-muted disabled:opacity-60'

export default function SecurityCenter() {
  const [st, setSt] = useState<Status | null>(null)
  const [loadErr, setLoadErr] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [support, setSupport] = useState({ webauthn: true, platform: false })

  // fluxos
  const [totp, setTotp] = useState<{ qr: string; secret: string; setupToken: string } | null>(null)
  const [totpCode, setTotpCode] = useState('')
  const [totpName, setTotpName] = useState('Celular')
  const [keyName, setKeyName] = useState<{ kind: 'security_key' | 'biometric'; name: string } | null>(null)
  const [codes, setCodes] = useState<string[] | null>(null)
  const [confirm, setConfirm] = useState<{ action: 'remove' | 'recovery'; id?: string; label: string } | null>(null)
  const [password, setPassword] = useState('')
  const [rename, setRename] = useState<{ id: string; name: string } | null>(null)

  const load = useCallback(async () => {
    try { setSt(await api('/api/coordinator/mfa')); setLoadErr('') } catch (e) { setLoadErr((e as Error).message) }
  }, [])

  useEffect(() => {
    load()
    setSupport((s) => ({ ...s, webauthn: browserSupportsWebAuthn() }))
    platformAuthenticatorIsAvailable().then((p) => setSupport((s) => ({ ...s, platform: p }))).catch(() => {})
  }, [load])

  const done = (text: string, recovery?: string[] | null) => {
    setMsg({ ok: true, text })
    if (recovery?.length) setCodes(recovery)
    load()
  }
  const fail = (e: unknown) => setMsg({ ok: false, text: (e as Error).message })

  /* ---- Google Authenticator ---- */
  const startTotp = async () => {
    setBusy('totp'); setMsg(null)
    try { setTotp(await api('/api/coordinator/mfa/totp/setup', 'POST', {})); setTotpCode('') } catch (e) { fail(e) } finally { setBusy(null) }
  }
  const confirmTotp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!totp) return
    setBusy('totp-confirm')
    try {
      const d = await api('/api/coordinator/mfa/totp/confirm', 'POST', { setupToken: totp.setupToken, code: totpCode, name: totpName })
      setTotp(null)
      done('Google Authenticator ativado. No próximo login ele vai pedir o código.', d.recoveryCodes)
    } catch (e2) { fail(e2) } finally { setBusy(null) }
  }

  /* ---- YubiKey / biometria ---- */
  const registerKey = async () => {
    if (!keyName) return
    const { kind, name } = keyName
    setBusy(kind); setMsg(null)
    try {
      const o = await api('/api/coordinator/mfa/webauthn/register-options', 'POST', { kind })
      const response = await startRegistration({ optionsJSON: o.options })
      const d = await api('/api/coordinator/mfa/webauthn/register-verify', 'POST', { challengeToken: o.challengeToken, response, name })
      setKeyName(null)
      done(kind === 'biometric' ? 'Biometria cadastrada.' : 'Chave de segurança cadastrada.', d.recoveryCodes)
    } catch (e) {
      const n = (e as Error)?.name
      if (n === 'InvalidStateError') setMsg({ ok: false, text: 'Esta chave ou aparelho já está cadastrado.' })
      else if (n === 'NotAllowedError') setMsg({ ok: false, text: 'Cadastro cancelado ou tempo esgotado.' })
      else fail(e)
    } finally { setBusy(null) }
  }

  /* ---- ações com senha ---- */
  const runConfirm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!confirm) return
    setBusy('confirm')
    try {
      if (confirm.action === 'remove') {
        await api(`/api/coordinator/mfa/${confirm.id}`, 'DELETE', { password })
        done(`${confirm.label} removido.`)
      } else {
        const d = await api('/api/coordinator/mfa/recovery', 'POST', { password })
        done('Novos códigos gerados. Os anteriores deixaram de valer.', d.recoveryCodes)
      }
      setConfirm(null); setPassword('')
    } catch (e2) { fail(e2) } finally { setBusy(null) }
  }

  const saveRename = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!rename) return
    try { await api(`/api/coordinator/mfa/${rename.id}`, 'PATCH', { name: rename.name }); setRename(null); done('Nome atualizado.') } catch (e2) { fail(e2) }
  }

  const copyCodes = () => codes && navigator.clipboard?.writeText(codes.join('\n')).then(() => setMsg({ ok: true, text: 'Códigos copiados.' }))
  const downloadCodes = () => {
    if (!codes) return
    const txt = `NAF Estácio - códigos de recuperação da coordenação\nGerados em ${new Date().toLocaleString('pt-BR')}\nCada código funciona uma vez.\n\n${codes.join('\n')}\n`
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' }))
    a.download = 'naf-codigos-recuperacao.txt'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  if (loadErr) return <p className="rounded-xl border border-red-300/40 p-4 text-sm text-red-600 dark:text-red-300">Não foi possível carregar a segurança: {loadErr}</p>
  if (!st) return <div className="flex items-center gap-2 p-6 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Carregando…</div>

  const count = (k: Kind) => st.factors.filter((f) => f.kind === k).length

  return (
    <div className="space-y-6">
      {/* situação */}
      <div className="rounded-xl border bg-card p-5">
        <div className="flex flex-wrap items-start gap-4">
          <span className={`grid h-12 w-12 flex-none place-items-center rounded-xl ${st.enabled ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'bg-amber-500/15 text-amber-600 dark:text-amber-300'}`}>
            {st.enabled ? <ShieldCheck className="h-6 w-6" /> : <ShieldAlert className="h-6 w-6" />}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-semibold">
              {st.enabled ? 'Verificação em duas etapas ativa' : 'Verificação em duas etapas desligada'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {st.enabled
                ? `Depois da senha, o login pede um dos ${st.factors.length} método${st.factors.length > 1 ? 's' : ''} abaixo. Códigos de recuperação restantes: ${st.recoveryLeft}.`
                : 'Hoje basta a senha para entrar no painel. Adicione pelo menos um método para proteger a conta.'}
            </p>
          </div>
          {st.enabled && (
            <button type="button" className={btnGhost} onClick={() => { setConfirm({ action: 'recovery', label: 'códigos' }); setPassword('') }}>
              <LifeBuoy className="h-4 w-4" /> Novos códigos de recuperação
            </button>
          )}
        </div>
        {st.enabled && st.recoveryLeft <= 3 && (
          <p className="mt-3 text-sm text-amber-700 dark:text-amber-300">Restam poucos códigos de recuperação. Gere novos e guarde em local seguro.</p>
        )}
      </div>

      {msg && (
        <p role="status" className={`rounded-lg border px-4 py-2.5 text-sm ${msg.ok ? 'border-emerald-500/30 text-emerald-700 dark:text-emerald-300' : 'border-red-500/30 text-red-700 dark:text-red-300'}`}>
          {msg.text}
        </p>
      )}

      {/* códigos recém gerados */}
      {codes && (
        <Panel title="Guarde seus códigos de recuperação" onClose={() => setCodes(null)}>
          <p className="mb-3 text-sm text-muted-foreground">
            Se perder o celular e a chave, use um destes códigos para entrar. Cada um vale uma vez. Eles não serão mostrados de novo.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {codes.map((c) => (
              <code key={c} className="rounded-md border bg-background px-2 py-1.5 text-center font-mono text-sm">{c}</code>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={btnGhost} onClick={copyCodes}><Copy className="h-4 w-4" /> Copiar</button>
            <button type="button" className={btnGhost} onClick={downloadCodes}><Download className="h-4 w-4" /> Baixar .txt</button>
            <button type="button" className={btnPrimary} onClick={() => setCodes(null)}><CheckCircle2 className="h-4 w-4" /> Já guardei</button>
          </div>
        </Panel>
      )}

      {/* confirmação com senha */}
      {confirm && (
        <Panel title={confirm.action === 'remove' ? `Remover ${confirm.label}` : 'Gerar novos códigos de recuperação'} onClose={() => setConfirm(null)}>
          <form onSubmit={runConfirm} className="flex flex-col gap-3 sm:flex-row">
            <input type="password" autoFocus autoComplete="current-password" placeholder="Sua senha atual" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
            <button type="submit" disabled={!password || busy === 'confirm'} className={confirm.action === 'remove' ? 'inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60' : btnPrimary}>
              {busy === 'confirm' && <Loader2 className="h-4 w-4 animate-spin" />}
              {confirm.action === 'remove' ? 'Remover' : 'Gerar'}
            </button>
          </form>
          {confirm.action === 'remove' && st.factors.length === 1 && (
            <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">É o único método: a verificação em duas etapas será desligada e os códigos de recuperação apagados.</p>
          )}
        </Panel>
      )}

      {/* adicionar */}
      <div className="grid gap-4 md:grid-cols-3">
        {(Object.keys(KIND) as Kind[]).map((k) => {
          const K = KIND[k]
          const needsWebauthn = k !== 'totp'
          const blocked = needsWebauthn && (!support.webauthn || (k === 'biometric' && !support.platform))
          return (
            <div key={k} className="flex flex-col rounded-xl border bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-muted"><K.icon className="h-5 w-5" /></span>
                <div className="min-w-0">
                  <p className="font-semibold leading-tight">{K.label}</p>
                  <p className="text-xs text-muted-foreground">{count(k) ? `${count(k)} cadastrado${count(k) > 1 ? 's' : ''}` : 'Não cadastrado'}</p>
                </div>
              </div>
              <p className="mt-3 flex-1 text-sm text-muted-foreground">{K.hint}</p>
              {blocked ? (
                <p className="mt-4 text-xs text-amber-700 dark:text-amber-300">
                  {k === 'biometric' ? 'Este aparelho ou navegador não tem biometria disponível. Abra o painel no celular ou notebook com leitor.' : 'Este navegador não aceita chaves de segurança.'}
                </p>
              ) : (
                <button
                  type="button"
                  className={`${btnPrimary} mt-4`}
                  disabled={!!busy}
                  onClick={() => {
                    setMsg(null)
                    if (k === 'totp') startTotp()
                    else setKeyName({ kind: k, name: k === 'biometric' ? 'Biometria deste aparelho' : 'YubiKey' })
                  }}
                >
                  {busy === k || (k === 'totp' && busy === 'totp') ? <Loader2 className="h-4 w-4 animate-spin" /> : <K.icon className="h-4 w-4" />}
                  {count(k) ? 'Adicionar outro' : 'Ativar'}
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* fluxo TOTP */}
      {totp && (
        <Panel title="Ativar Google Authenticator" onClose={() => setTotp(null)}>
          <div className="grid gap-5 md:grid-cols-[220px_1fr]">
            <img src={totp.qr} alt="QR code para o aplicativo autenticador" width={220} height={220} className="rounded-lg bg-white p-2" />
            <form onSubmit={confirmTotp} className="space-y-3 text-sm">
              <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
                <li>Abra o Google Authenticator e toque em <b>+</b> e depois em <b>Ler código QR</b>.</li>
                <li>Aponte a câmera para o QR code ao lado.</li>
                <li>Digite abaixo o código de 6 dígitos que aparecer.</li>
              </ol>
              <details className="text-muted-foreground">
                <summary className="cursor-pointer">Não consegue ler o QR? Digite a chave</summary>
                <code className="mt-2 block break-all rounded-md border bg-background px-2 py-1.5 font-mono text-xs">{totp.secret.replace(/(.{4})/g, '$1 ').trim()}</code>
              </details>
              <div className="grid gap-3 sm:grid-cols-2">
                <input value={totpName} onChange={(e) => setTotpName(e.target.value)} placeholder="Nome (ex.: celular)" className={inputCls} aria-label="Nome do aparelho" />
                <input
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="000000"
                  aria-label="Código de 6 dígitos"
                  className={`${inputCls} text-center font-mono tracking-[0.3em]`}
                />
              </div>
              <button type="submit" className={btnPrimary} disabled={totpCode.length !== 6 || busy === 'totp-confirm'}>
                {busy === 'totp-confirm' && <Loader2 className="h-4 w-4 animate-spin" />} Confirmar e ativar
              </button>
            </form>
          </div>
        </Panel>
      )}

      {/* fluxo chave/biometria */}
      {keyName && (
        <Panel title={keyName.kind === 'biometric' ? 'Cadastrar biometria' : 'Cadastrar chave de segurança'} onClose={() => setKeyName(null)}>
          <p className="mb-3 text-sm text-muted-foreground">
            {keyName.kind === 'biometric'
              ? 'O navegador vai pedir a digital, o rosto ou o PIN deste aparelho.'
              : 'Conecte a YubiKey e toque no botão dela quando o navegador pedir. Se a chave tiver PIN, ele será solicitado.'}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input value={keyName.name} onChange={(e) => setKeyName({ ...keyName, name: e.target.value })} className={inputCls} aria-label="Nome do método" />
            <button type="button" className={btnPrimary} disabled={busy === keyName.kind} onClick={registerKey}>
              {busy === keyName.kind ? <Loader2 className="h-4 w-4 animate-spin" /> : keyName.kind === 'biometric' ? <Fingerprint className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
              Cadastrar
            </button>
          </div>
        </Panel>
      )}

      {/* métodos cadastrados */}
      <div className="rounded-xl border bg-card">
        <div className="border-b px-5 py-4">
          <h3 className="font-semibold">Métodos cadastrados</h3>
        </div>
        {st.factors.length === 0 ? (
          <p className="px-5 py-6 text-sm text-muted-foreground">Nenhum método cadastrado ainda.</p>
        ) : (
          <ul className="divide-y">
            {st.factors.map((f) => {
              const K = KIND[f.kind]
              return (
                <li key={f.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <K.icon className="h-5 w-5 flex-none text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    {rename?.id === f.id ? (
                      <form onSubmit={saveRename} className="flex gap-2">
                        <input autoFocus value={rename.name} onChange={(e) => setRename({ id: f.id, name: e.target.value })} className={`${inputCls} h-9`} aria-label="Novo nome" />
                        <button type="submit" className={`${btnPrimary} h-9`}>Salvar</button>
                      </form>
                    ) : (
                      <>
                        <p className="truncate font-medium">{f.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {K.label} · adicionado em {fmt(f.createdAt)} · último uso: {fmt(f.lastUsedAt)}
                          {f.backedUp ? ' · sincronizado (passkey)' : ''}
                        </p>
                      </>
                    )}
                  </div>
                  {rename?.id !== f.id && (
                    <div className="flex gap-1">
                      <button type="button" aria-label={`Renomear ${f.name}`} className="rounded-md p-2 hover:bg-muted" onClick={() => setRename({ id: f.id, name: f.name })}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" aria-label={`Remover ${f.name}`} className="rounded-md p-2 text-red-600 hover:bg-red-500/10 dark:text-red-300" onClick={() => { setConfirm({ action: 'remove', id: f.id, label: f.name }); setPassword('') }}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {/* atividade */}
      {st.events.length > 0 && (
        <div className="rounded-xl border bg-card">
          <div className="border-b px-5 py-4"><h3 className="font-semibold">Atividade recente de segurança</h3></div>
          <ul className="divide-y text-sm">
            {st.events.map((ev, i) => (
              <li key={i} className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5">
                <span>
                  {EVENT_LABEL[ev.event] || ev.event}
                  {ev.detail && !/falhou/.test(ev.event) ? <span className="text-muted-foreground">: {ev.detail}</span> : null}
                </span>
                <span className="text-xs text-muted-foreground">{fmt(ev.created_at)}{ev.ip ? ` · IP ${ev.ip}` : ''}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
