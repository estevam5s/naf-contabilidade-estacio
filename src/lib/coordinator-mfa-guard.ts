import bcrypt from 'bcryptjs'
import type { NextRequest } from 'next/server'
import { readCoordinator } from '@/lib/coordinator-guard'
import { db, newRecoveryCodes, hashRecovery, recoveryLeft } from '@/lib/coordinator-mfa'

export function requireCoordinator(request: NextRequest) {
  return readCoordinator(request)
}

/** Confirma a senha atual antes de ações sensíveis (remover fator, gerar novos códigos). */
export async function checkPassword(userId: string, password: string): Promise<boolean> {
  if (!password) return false
  const { data } = await db().from('coordinator_users').select('password_hash').eq('id', userId).single()
  return !!data?.password_hash && (await bcrypt.compare(String(password), data.password_hash))
}

/** Troca todos os códigos de recuperação por 10 novos e devolve os novos (mostrados uma vez). */
export async function rotateRecoveryCodes(userId: string): Promise<string[]> {
  const sb = db()
  await sb.from('coordinator_mfa_recovery_codes').delete().eq('coordinator_id', userId)
  const codes = newRecoveryCodes(10)
  await sb.from('coordinator_mfa_recovery_codes').insert(codes.map((c) => ({ coordinator_id: userId, code_hash: hashRecovery(c) })))
  return codes
}

/** No primeiro fator cadastrado, já entrega os códigos de recuperação. */
export async function recoveryForFirstFactor(userId: string): Promise<string[] | null> {
  return (await recoveryLeft(userId)) === 0 ? rotateRecoveryCodes(userId) : null
}
