import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck, getIp, clean, isPhone, isEmail } from '@/lib/api-utils'
import { rateLimit } from '@/lib/rate-limit'

/**
 * POST /api/contact — public contact/feedback form.
 * Stores as an admin notification (no public exposure of message content).
 */
export async function POST(req: NextRequest) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const ip = getIp(req)
    const rl = rateLimit(`contact:${ip}`, 5, 15 * 60 * 1000)
    if (!rl.allowed) return fail(`Too many messages. Try again in ${rl.retryAfterSec}s.`, 429)

    const body = await req.json().catch(() => null)
    const name = clean(body?.name, 120)
    const email = clean(body?.email, 120)
    const phone = clean(body?.phone, 20)
    const subject = clean(body?.subject, 160) || 'Website inquiry'
    const message = clean(body?.message, 2000)

    if (!name || name.length < 2) return fail('Please provide your name')
    if (!message || message.length < 10) return fail('Please write your message (at least 10 characters)')
    if (email && !isEmail(email)) return fail('Invalid email address')
    if (phone && !isPhone(phone)) return fail('Invalid phone number')
    if (!email && !phone) return fail('Provide an email or phone so we can reply')

    await db.notification.create({
      data: {
        audience: 'ADMIN',
        titleEn: `Website inquiry: ${subject}`,
        titleBn: `ওয়েবসাইট যোগাযোগ: ${subject}`,
        bodyEn: `${name} (${email || '-'} / ${phone || '-'}) wrote: ${message}`,
        bodyBn: `${name} লিখেছেন: ${message}`,
        type: 'INFO',
      },
    })
    await db.activityLog.create({
      data: { actor: name, action: 'CONTACT_MESSAGE', entity: 'CONTACT', details: subject },
    })

    return ok({ message: 'Thank you for contacting MEDORA. Our team will reach out within one business day.' }, 201)
  } catch (e) {
    console.error(e)
    return fail('Failed to send message', 500)
  }
}
