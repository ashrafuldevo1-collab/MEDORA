import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-utils'
import { serializeArticle } from '@/lib/serialize'

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const featured = sp.get('featured') === '1'
    const limit = Math.min(Number(sp.get('limit')) || 50, 100)
    const articles = await db.medicalArticle.findMany({
      where: { isActive: true, ...(featured ? { isFeatured: true } : {}) },
      orderBy: { publishedAt: 'desc' },
      take: limit,
    })
    return ok(articles.map(serializeArticle))
  } catch (e) {
    console.error(e)
    return fail('Failed to load articles', 500)
  }
}
