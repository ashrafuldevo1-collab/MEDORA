import { SignJWT, jwtVerify } from 'jose'

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'medora-dev-secret-7one-studio-change-in-production'
)

export interface AdminSession {
  sub: string
  email: string
  name: string
  role: string
}

export interface PatientSession {
  sub: string
  phone: string
  name: string
}

export const ADMIN_COOKIE = 'medora_admin'
export const PATIENT_COOKIE = 'medora_patient'

export async function signToken(payload: AdminSession | PatientSession, expiresIn = '12h'): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setIssuer('medora')
    .setExpirationTime(expiresIn)
    .sign(SECRET)
}

export async function verifyToken<T extends AdminSession | PatientSession>(token: string): Promise<T | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET, { issuer: 'medora' })
    return payload as unknown as T
  } catch {
    return null
  }
}

export function parseCookieHeader(header: string | null | undefined, name: string): string | undefined {
  if (!header) return undefined
  const parts = header.split(';')
  for (const part of parts) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return decodeURIComponent(v.join('='))
  }
  return undefined
}

export function cookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    sameSite: 'strict' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: maxAgeSeconds,
  }
}
