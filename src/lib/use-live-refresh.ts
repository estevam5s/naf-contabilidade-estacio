'use client'

import { useEffect, useRef } from 'react'

/**
 * Atualização "ao vivo" sem expor o banco ao navegador.
 * Com RLS ligado, o Realtime do Supabase não entrega eventos para a chave pública;
 * então a tela consulta a API de tempos em tempos (só com a aba visível) e
 * também ao voltar para a aba.
 */
export function useLiveRefresh(refresh: () => void, enabled: boolean, intervalMs = 15000) {
  const saved = useRef(refresh)
  saved.current = refresh

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return
    const tick = () => {
      if (document.visibilityState === 'visible') saved.current()
    }
    const id = window.setInterval(tick, intervalMs)
    const onVisible = () => { if (document.visibilityState === 'visible') saved.current() }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
    }
  }, [enabled, intervalMs])
}
