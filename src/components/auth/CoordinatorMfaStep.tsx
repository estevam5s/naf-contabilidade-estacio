'use client'

import { useEffect, useRef, useState } from 'react'
import { startAuthentication, browserSupportsWebAuthn } from '@simplewebauthn/browser'
import { ArrowLeft, Fingerprint, KeyRound, LifeBuoy, Loader2, Smartphone } from 'lucide-react'

export interface MfaMethods { totp: boolean; securityKey: boolean; biometric: boolean }
type Mode = 'totp' | 'security_key' | 'biometric' | 'recovery'

const LABEL: Record<Mode, string> = {
  totp: 'App autenticador',
  security_key: 'Chave de segurança',
  biometric: 'Biometria',
  recovery: 'Código de recuperação',
}
const ICON = { totp: Smartphone, security_key: KeyRound, biometric: Fingerprint, recovery: LifeBuoy }

/** Segunda etapa do login do coordenador, depois da senha correta. */
export default function CoordinatorMfaStep({
  mfaToken,
  methods,
  onSuccess,
  onCancel,
}: {
  mfaToken: string
  methods: MfaMethods
  onSuccess: () => void
  onCancel: () => void
}) {
  const available: Mode[] = [
    ...(methods.biometric ? (['biometric'] as Mode[]) : []),
    ...(methods.securityKey ? (['security_key'] as Mode[]) : []),
    ...(methods.totp ? (['totp'] as Mode[]) : []),
    'recovery',
  ]
  const [mode, setMode] = useState<Mode>(available[0])
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [webauthnOk, setWebauthnOk] = useState(true)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { setWebauthnOk(browserSupportsWebAuthn()) }, [])
  useEffect(() => { setCode(''); setError(''); inputRef.current?.focus() }, [mode])

  const verify = async (payload: Record<string, unknown>) => {
    const r = await fetch('/api/coordinator/auth/mfa/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mfaToken, ...payload }),
    })
    const d = await r.json().catch(() => ({}))
    if (r.ok) { onSuccess(); return }
    setError(d.message || 'Não foi possível confirmar.')
    if (r.status === 401 && /expirad/i.test(d.message || '')) setTimeout(onCancel, 1800)
  }

  const runKey = async (kind: 'security_key' | 'biometric') => {
    setBusy(true); setError('')
    try {
      const o = await fetch('/api/coordinator/auth/mfa/options', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mfaToken, kind }),
      })
      const od = await o.json()
      if (!o.ok) { setError(od.message || 'Não foi possível iniciar.'); return }
      const response = await startAuthentication({ optionsJSON: od.options })
      await verify({ method: 'webauthn', challengeToken: od.challengeToken, response })
    } catch (e) {
      const name = (e as Error)?.name
      setError(name === 'NotAllowedError' ? 'Operação cancelada ou tempo esgotado. Tente de novo.' : 'O navegador não conseguiu usar a chave.')
    } finally {
      setBusy(false)
    }
  }

  const submitCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true); setError('')
    try { await verify({ method: mode === 'recovery' ? 'recovery' : 'totp', code }) } finally { setBusy(false) }
  }

  const Icon = ICON[mode]

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Verificação em duas etapas</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">Senha confirmada. Agora confirme que é você.</p>
      </div>

      {available.length > 1 && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Método de verificação">
          {available.map((m) => {
            const I = ICON[m]
            const on = m === mode
            return (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setMode(m)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                  on
                    ? 'border-cyan-700 bg-cyan-700 text-white'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <I className="h-4 w-4" />
                {LABEL[m]}
              </button>
            )
          })}
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      )}

      {(mode === 'security_key' || mode === 'biometric') && (
        <div className="rounded-xl border border-slate-200 p-5 text-center dark:border-slate-700">
          <Icon className="mx-auto h-10 w-10 text-cyan-700 dark:text-cyan-400" />
          <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">
            {mode === 'biometric'
              ? 'Use a digital, o rosto ou o PIN deste aparelho.'
              : 'Conecte a YubiKey (USB ou NFC) e toque nela quando piscar.'}
          </p>
          {!webauthnOk && (
            <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">Este navegador não aceita chaves de segurança. Use outro método.</p>
          )}
          <button
            type="button"
            disabled={busy || !webauthnOk}
            onClick={() => runKey(mode)}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-cyan-700 font-semibold text-white hover:bg-cyan-800 disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
            {mode === 'biometric' ? 'Usar biometria' : 'Usar chave de segurança'}
          </button>
        </div>
      )}

      {(mode === 'totp' || mode === 'recovery') && (
        <form onSubmit={submitCode} className="space-y-3">
          <label htmlFor="mfa-code" className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {mode === 'totp' ? 'Código de 6 dígitos do Google Authenticator (ou outro app)' : 'Um dos seus códigos de recuperação'}
          </label>
          <input
            id="mfa-code"
            ref={inputRef}
            value={code}
            onChange={(e) => setCode(mode === 'totp' ? e.target.value.replace(/\D/g, '').slice(0, 6) : e.target.value.toUpperCase().slice(0, 9))}
            inputMode={mode === 'totp' ? 'numeric' : 'text'}
            autoComplete="one-time-code"
            placeholder={mode === 'totp' ? '000000' : 'XXXX-XXXX'}
            className="h-12 w-full rounded-lg border border-slate-300 bg-white px-4 text-center font-mono text-xl tracking-[0.35em] text-slate-900 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-700/30 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <button
            type="submit"
            disabled={busy || (mode === 'totp' ? code.length !== 6 : code.replace(/[^A-Z0-9]/g, '').length !== 8)}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-cyan-700 font-semibold text-white hover:bg-cyan-800 disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Confirmar
          </button>
          {mode === 'recovery' && (
            <p className="text-xs text-slate-500 dark:text-slate-400">Cada código funciona uma vez. Depois de entrar, gere novos códigos na seção Segurança.</p>
          )}
        </form>
      )}

      <button type="button" onClick={onCancel} className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Voltar e usar outra conta
      </button>
    </div>
  )
}
