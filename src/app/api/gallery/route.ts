import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-utils'
import { serializeGalleryItem } from '@/lib/serialize'

export async function GET() {
  try {
    const items = await db.galleryItem.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    })
    return ok(items.map(serializeGalleryItem))
  } catch (e) {
    console.error(e)
    return fail('Failed to load gallery', 500)
  }
}
