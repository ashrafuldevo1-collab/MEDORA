import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-utils'
import { serializeArticle } from '@/lib/serialize'

export async function GET(_req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await ctx.params
    const article = await db.medicalArticle.findUnique({ where: { slug } })
    if (!article || !article.isActive) return fail('Article not found', 404)
    const related = await db.medicalArticle.findMany({
      where: { isActive: true, id: { not: article.id } },
      orderBy: { publishedAt: 'desc' },
      take: 3,
    })
    return ok({ article: serializeArticle(article), related: related.map(serializeArticle) })
  } catch (e) {
    console.error(e)
    return fail('Failed to load article', 500)
  }
}
