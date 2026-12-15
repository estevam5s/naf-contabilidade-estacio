'use client'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/** Painéis (coordenação e estudante) têm dock próprio: widgets flutuantes do site ficam fora deles. */
const PANEL_PREFIXES = ['/coordinator-dashboard', '/student-portal', '/coordenador', '/naf-management', '/monitor', '/dashboard']

export default function HideOnPanels({ children }: { children: ReactNode }) {
  const pathname = usePathname() || ''
  if (PANEL_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null
  return <>{children}</>
}
