import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck, getAdminSession, clean } from '@/lib/api-utils'
import { serializeService, serializePackage, serializeTestimonial, serializeArticle, serializeGalleryItem } from '@/lib/serialize'



export const ENTITIES: Record<string, string> = {
  services: 'healthcareService',
  packages: 'healthPackage',
  testimonials: 'testimonial',
  articles: 'medicalArticle',
  gallery: 'galleryItem',
}

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 60) || `item-${Date.now()}`
}

function strArr(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => clean(x, 200)).filter(Boolean)
  if (typeof v === 'string') return v.split('\n').map((x) => x.trim()).filter(Boolean)
  return []
}

export function buildData(entity: string, body: any, isCreate: boolean): { data?: any; error?: string } {
  const req = (keys: string[]) => {
    for (const k of keys) {
      const v = body?.[k]
      if (v === undefined || v === null || String(v).trim() === '') return k
    }
    return null
  }

  switch (entity) {
    case 'services': {
      const missing = req(['titleEn', 'titleBn', 'descEn', 'descBn'])
      if (missing) return { error: `Field required: ${missing}` }
      return {
        data: {
          titleEn: clean(body.titleEn, 160), titleBn: clean(body.titleBn, 160),
          descEn: clean(body.descEn, 800), descBn: clean(body.descBn, 800),
          icon: clean(body.icon, 40) || 'Activity',
          image: clean(body.image, 500) || null,
          category: ['GENERAL', 'DIAGNOSTIC', 'EMERGENCY'].includes(body.category) ? body.category : 'GENERAL',
          order: Number(body.order) || 99,
          isActive: body.isActive === false ? false : true,
        },
      }
    }
    case 'packages': {
      const missing = req(['nameEn', 'nameBn', 'descEn', 'descBn', 'image'])
      if (missing) return { error: `Field required: ${missing}` }
      const price = Number(body.price)
      if (isNaN(price) || price < 0) return { error: 'Valid price is required' }
      return {
        data: {
          nameEn: clean(body.nameEn, 160), nameBn: clean(body.nameBn, 160),
          descEn: clean(body.descEn, 800), descBn: clean(body.descBn, 800),
          price,
          originalPrice: body.originalPrice ? Number(body.originalPrice) : null,
          featuresEn: JSON.stringify(strArr(body.featuresEn)),
          featuresBn: JSON.stringify(strArr(body.featuresBn)),
          image: clean(body.image, 500),
          isPopular: !!body.isPopular,
          order: Number(body.order) || 99,
          isActive: body.isActive === false ? false : true,
        },
      }
    }
    case 'testimonials': {
      const missing = req(['patientName', 'contentEn', 'contentBn'])
      if (missing) return { error: `Field required: ${missing}` }
      return {
        data: {
          patientName: clean(body.patientName, 120),
          locationEn: clean(body.locationEn, 120), locationBn: clean(body.locationBn, 120),
          contentEn: clean(body.contentEn, 800), contentBn: clean(body.contentBn, 800),
          rating: Math.min(5, Math.max(1, Number(body.rating) || 5)),
          photo: clean(body.photo, 500) || null,
          order: Number(body.order) || 99,
          isActive: body.isActive === false ? false : true,
        },
      }
    }
    case 'articles': {
      const missing = req(['titleEn', 'titleBn', 'excerptEn', 'excerptBn', 'contentEn', 'contentBn', 'image'])
      if (missing) return { error: `Field required: ${missing}` }
      const data: any = {
        titleEn: clean(body.titleEn, 200), titleBn: clean(body.titleBn, 200),
        excerptEn: clean(body.excerptEn, 400), excerptBn: clean(body.excerptBn, 400),
        contentEn: clean(body.contentEn, 20000), contentBn: clean(body.contentBn, 20000),
        categoryEn: clean(body.categoryEn, 60) || 'Health',
        categoryBn: clean(body.categoryBn, 60) || 'স্বাস্থ্য',
        image: clean(body.image, 500),
        author: clean(body.author, 120) || 'MEDORA Editorial',
        readMinutes: Math.max(1, Math.min(60, Number(body.readMinutes) || 4)),
        isFeatured: !!body.isFeatured,
        isActive: body.isActive === false ? false : true,
      }
      if (body.publishedAt) {
        const d = new Date(body.publishedAt)
        if (!isNaN(d.getTime())) data.publishedAt = d
      }
      if (isCreate) {
        data.slug = body.slug ? slugify(clean(body.slug, 60)) : slugify(data.titleEn)
      }
      return { data }
    }
    case 'gallery': {
      const missing = req(['titleEn', 'titleBn', 'image'])
      if (missing) return { error: `Field required: ${missing}` }
      return {
        data: {
          titleEn: clean(body.titleEn, 160), titleBn: clean(body.titleBn, 160),
          categoryEn: clean(body.categoryEn, 60) || 'Hospital',
          categoryBn: clean(body.categoryBn, 60) || 'হাসপাতাল',
          image: clean(body.image, 500),
          order: Number(body.order) || 99,
          isActive: body.isActive === false ? false : true,
        },
      }
    }
    default:
      return { error: 'Unknown entity' }
  }
}

export function serializeEntity(entity: string, row: any) {
  switch (entity) {
    case 'services': return serializeService(row)
    case 'packages': return serializePackage(row)
    case 'testimonials': return serializeTestimonial(row)
    case 'articles': return serializeArticle(row)
    case 'gallery': return serializeGalleryItem(row)
    default: return row
  }
}

/** GET /api/admin/content/[entity] — full list incl. inactive */
export async function GET(req: NextRequest, ctx: { params: Promise<{ entity: string }> }) {
  try {
    const { entity } = await ctx.params
    const model = ENTITIES[entity]
    if (!model) return fail('Unknown entity', 404)
    const delegate = (db as any)[model]
    const orderBy: any = entity === 'articles' ? { publishedAt: 'desc' } : { order: 'asc' }
    const rows = await delegate.findMany({ orderBy })
    return ok(rows.map((r: any) => serializeEntity(entity, r)))
  } catch (e) {
    console.error(e)
    return fail('Failed to load content', 500)
  }
}

/** POST /api/admin/content/[entity] */
export async function POST(req: NextRequest, ctx: { params: Promise<{ entity: string }> }) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const session = await getAdminSession(req)
    const { entity } = await ctx.params
    const model = ENTITIES[entity]
    if (!model) return fail('Unknown entity', 404)

    const body = await req.json().catch(() => null)
    const { data, error } = buildData(entity, body, true)
    if (error || !data) return fail(error || 'Invalid data')

    if (entity === 'articles') {
      const dup = await db.medicalArticle.findUnique({ where: { slug: data.slug }, select: { id: true } })
      if (dup) return fail('An article with this slug already exists', 409)
    }

    const delegate = (db as any)[model]
    const row = await delegate.create({ data })
    await db.activityLog.create({
      data: { actor: session?.email || 'ADMIN', actorEmail: session?.email, action: 'CREATED', entity: entity.toUpperCase(), entityId: row.id, details: row.titleEn || row.nameEn || row.patientName || row.slug },
    })
    return ok(serializeEntity(entity, row), 201)
  } catch (e) {
    console.error(e)
    return fail('Failed to create item', 500)
  }
}
