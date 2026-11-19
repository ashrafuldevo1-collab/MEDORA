import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck, getAdminSession } from '@/lib/api-utils'
import { buildData, serializeEntity, ENTITIES } from '../../[entity]/route'



/** PUT /api/admin/content/[entity]/[id] */
export async function PUT(req: NextRequest, ctx: { params: Promise<{ entity: string; id: string }> }) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const session = await getAdminSession(req)
    const { entity, id } = await ctx.params
    const model = ENTITIES[entity]
    if (!model) return fail('Unknown entity', 404)
    const delegate = (db as any)[model]

    const existing = await delegate.findUnique({ where: { id } })
    if (!existing) return fail('Item not found', 404)

    const body = await req.json().catch(() => null)
    const { data, error } = buildData(entity, body, false)
    if (error || !data) return fail(error || 'Invalid data')

    const row = await delegate.update({ where: { id }, data })
    await db.activityLog.create({
      data: { actor: session?.email || 'ADMIN', actorEmail: session?.email, action: 'UPDATED', entity: entity.toUpperCase(), entityId: id, details: row.titleEn || row.nameEn || row.patientName || row.slug },
    })
    return ok(serializeEntity(entity, row))
  } catch (e) {
    console.error(e)
    return fail('Failed to update item', 500)
  }
}

/** DELETE /api/admin/content/[entity]/[id] — articles soft-delete; others hard-delete */
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ entity: string; id: string }> }) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const session = await getAdminSession(req)
    const { entity, id } = await ctx.params
    const model = ENTITIES[entity]
    if (!model) return fail('Unknown entity', 404)
    const delegate = (db as any)[model]

    const existing = await delegate.findUnique({ where: { id } })
    if (!existing) return fail('Item not found', 404)

    if (entity === 'articles') {
      await delegate.update({ where: { id }, data: { isActive: false, isFeatured: false } })
    } else {
      await delegate.delete({ where: { id } })
    }

    await db.activityLog.create({
      data: { actor: session?.email || 'ADMIN', actorEmail: session?.email, action: entity === 'articles' ? 'ARCHIVED' : 'DELETED', entity: entity.toUpperCase(), entityId: id, details: existing.titleEn || existing.nameEn || existing.patientName },
    })
    return ok({ message: entity === 'articles' ? 'Article archived' : 'Item deleted' })
  } catch (e) {
    console.error(e)
    return fail('Failed to delete item', 500)
  }
}
