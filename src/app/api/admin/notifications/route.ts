import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck } from '@/lib/api-utils'
import { serializeNotification } from '@/lib/serialize'

/** GET /api/admin/notifications — admin inbox */
export async function GET(req: NextRequest) {
  try {
    const unreadOnly = req.nextUrl.searchParams.get('unread') === '1'
    const rows = await db.notification.findMany({
      where: { audience: 'ADMIN', ...(unreadOnly ? { isRead: false } : {}) },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })
    const unread = await db.notification.count({ where: { audience: 'ADMIN', isRead: false } })
    return ok({ notifications: rows.map(serializeNotification), unread })
  } catch (e) {
    console.error(e)
    return fail('Failed to load notifications', 500)
  }
}

/** PATCH /api/admin/notifications — { id? } mark one or all read */
export async function PATCH(req: NextRequest) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const body = await req.json().catch(() => null)
    if (body?.id) {
      await db.notification.update({ where: { id: String(body.id) }, data: { isRead: true } })
    } else {
      await db.notification.updateMany({ where: { audience: 'ADMIN', isRead: false }, data: { isRead: true } })
    }
    return ok({ message: 'Marked as read' })
  } catch (e) {
    console.error(e)
    return fail('Failed to update notifications', 500)
  }
}
