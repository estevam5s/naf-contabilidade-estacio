import jwt from 'jsonwebtoken'
import { getAuthSecret } from '@/lib/auth-secret'

interface StudentTokenPayload {
  studentId?: string
  id?: string
  sub?: string
  email?: string
  role?: string
}

export async function verifyStudentToken(token: string): Promise<StudentTokenPayload | null> {
  try {

    const decoded = jwt.verify(
      token,
      getAuthSecret()
    ) as StudentTokenPayload

    if (!decoded.studentId && !decoded.id) {
      return null
    }

    return decoded
  } catch (error) {
    console.error('Erro ao verificar token do estudante:', error)
    return null
  }
}

export function extractStudentId(payload: StudentTokenPayload): string | undefined {
  return payload.studentId || payload.id || payload.sub
}
