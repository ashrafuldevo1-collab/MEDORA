import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck, getAdminSession, clean } from '@/lib/api-utils'

/** GET /api/admin/settings — full grouped settings */
export async function GET() {
  try {
    const rows = await db.websiteSetting.findMany({ orderBy: { key: 'asc' } })
    return ok(rows)
  } catch (e) {
    console.error(e)
    return fail('Failed to load settings', 500)
  }
}

/**
 * PUT /api/admin/settings — bulk upsert.
 * Body: { settings: [{ key, valueEn?, valueBn?, value?, group? }] }
 */
export async function PUT(req: NextRequest) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const session = await getAdminSession(req)
    const body = await req.json().catch(() => null)
    const items = body?.settings
    if (!Array.isArray(items) || items.length === 0) return fail('No settings provided')

    for (const item of items) {
      const key = clean(item?.key, 80)
      if (!key) continue
      const valueEn = item.valueEn === null || item.valueEn === undefined ? null : clean(item.valueEn, 2000)
      const valueBn = item.valueBn === null || item.valueBn === undefined ? null : clean(item.valueBn, 2000)
      const value = item.value === null || item.value === undefined ? null : clean(item.value, 2000)
      const group = clean(item?.group, 40) || 'GENERAL'
      await db.websiteSetting.upsert({
        where: { key },
        update: { valueEn, valueBn, value, group },
        create: { key, valueEn, valueBn, value, group },
      })
    }

    await db.activityLog.create({
      data: { actor: session?.email || 'ADMIN', actorEmail: session?.email, action: 'UPDATED', entity: 'SETTINGS', details: `${items.length} setting(s) updated` },
    })

    const rows = await db.websiteSetting.findMany({ orderBy: { key: 'asc' } })
    return ok(rows)
  } catch (e) {
    console.error(e)
    return fail('Failed to save settings', 500)
  }
}
