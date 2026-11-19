import { NextRequest, NextResponse } from 'next/server'
import { verifyToken, parseCookieHeader, ADMIN_COOKIE, PATIENT_COOKIE, AdminSession, PatientSession } from '@/lib/auth'
import { db } from '@/lib/db'

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status })
}

export function fail(error: string, status = 400) {
  return NextResponse.json({ success: false, error }, { status })
}

export function getIp(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0].trim()
  return req.headers.get('x-real-ip') || 'local'
}

/**
 * Light-weight CSRF defense: for mutating methods, if an Origin header is present
 * it must match the request host. Combined with SameSite=strict cookies.
 */
export function originCheck(req: NextRequest): boolean {
  const mutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)
  if (!mutating) return true
  const origin = req.headers.get('origin')
  if (!origin) return true // non-browser clients
  try {
    const originHost = new URL(origin).host
    const host = req.headers.get('host')
    return originHost === host
  } catch {
    return false
  }
}

export async function getAdminSession(req: NextRequest): Promise<AdminSession | null> {
  const token = parseCookieHeader(req.headers.get('cookie'), ADMIN_COOKIE)
  if (!token) return null
  return verifyToken<AdminSession>(token)
}

export async function getPatientSession(req: NextRequest): Promise<PatientSession | null> {
  const token = parseCookieHeader(req.headers.get('cookie'), PATIENT_COOKIE)
  if (!token) return null
  return verifyToken<PatientSession>(token)
}

export async function logActivity(entry: {
  actor?: string
  actorEmail?: string
  adminUserId?: string
  action: string
  entity: string
  entityId?: string
  details?: string
}) {
  try {
    await db.activityLog.create({
      data: {
        actor: entry.actor || 'SYSTEM',
        actorEmail: entry.actorEmail,
        adminUserId: entry.adminUserId,
        action: entry.action,
        entity: entry.entity,
        entityId: entry.entityId,
        details: entry.details,
      },
    })
  } catch (e) {
    console.error('activity log failed', e)
  }
}

/** Sanitize free-text input: strip control chars, trim, cap length */
export function clean(input: unknown, maxLen = 2000): string {
  if (typeof input !== 'string') return ''
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, maxLen)
}

/** Validate date string YYYY-MM-DD */
export function isDateString(s: unknown): s is string {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)
}

/** Validate time string HH:mm (24h) */
export function isTimeString(s: unknown): s is string {
  return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s)
}

export function isPhone(s: unknown): s is string {
  return typeof s === 'string' && /^[+]?[\d\s-]{6,20}$/.test(s.trim())
}

export function isEmail(s: unknown): s is string {
  return typeof s === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim())
}

export function todayStr(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Generate an appointment reference: MDR-YYYYMMDD-XXXX */
export function generateReference(date: string): string {
  const rand = Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g, '')
  const suffix = (rand + 'XXXXXX').slice(0, 4)
  return `MDR-${date.replace(/-/g, '')}-${suffix}`
}
