import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-utils'
import { serializeTestimonial } from '@/lib/serialize'

export async function GET() {
  try {
    const testimonials = await db.testimonial.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    })
    return ok(testimonials.map(serializeTestimonial))
  } catch (e) {
    console.error(e)
    return fail('Failed to load testimonials', 500)
  }
}
