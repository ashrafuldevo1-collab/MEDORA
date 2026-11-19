import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck, getIp, clean } from '@/lib/api-utils'
import { rateLimit } from '@/lib/rate-limit'
import { signToken, ADMIN_COOKIE, cookieOptions, AdminSession } from '@/lib/auth'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const ip = getIp(req)
    const rl = rateLimit(`admin-login:${ip}`, 5, 5 * 60 * 1000)
    if (!rl.allowed) return fail(`Too many attempts. Try again in ${rl.retryAfterSec}s.`, 429)

    const body = await req.json().catch(() => null)
    const email = clean(body?.email, 120).toLowerCase()
    const password = typeof body?.password === 'string' ? body.password : ''
    if (!email || !password) return fail('Email and password are required')

    const admin = await db.adminUser.findUnique({ where: { email } })
    if (!admin || !admin.isActive) return fail('Invalid email or password', 401)

    const valid = await bcrypt.compare(password, admin.passwordHash)
    if (!valid) return fail('Invalid email or password', 401)

    await db.adminUser.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } })
    await db.activityLog.create({
      data: { actor: admin.email, actorEmail: admin.email, adminUserId: admin.id, action: 'LOGIN', entity: 'ADMIN', details: 'Admin signed in' },
    })

    const token = await signToken({ sub: admin.id, email: admin.email, name: admin.name, role: admin.role } as AdminSession, '12h')
    const res = NextResponse.json({ success: true, data: { admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role } } })
    res.cookies.set(ADMIN_COOKIE, token, cookieOptions(12 * 60 * 60))
    return res
  } catch (e) {
    console.error(e)
    return fail('Login failed', 500)
  }
}
