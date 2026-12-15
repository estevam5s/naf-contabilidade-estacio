/**
 * Segredo único para assinar e verificar os tokens JWT (coordenador e estudante).
 * Sem valor padrão: se a variável faltar, o login falha em vez de aceitar
 * tokens forjados com um segredo conhecido.
 */
export function getAuthSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('NEXTAUTH_SECRET ausente ou curto (mínimo 32 caracteres).')
  }
  return secret
}
