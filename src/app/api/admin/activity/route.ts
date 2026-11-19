import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-utils'
import { serializeActivityLog } from '@/lib/serialize'

export async function GET(req: NextRequest) {
  try {
    const take = Math.min(Number(req.nextUrl.searchParams.get('limit')) || 100, 300)
    const logs = await db.activityLog.findMany({ orderBy: { createdAt: 'desc' }, take })
    return ok(logs.map(serializeActivityLog))
  } catch (e) {
    console.error(e)
    return fail('Failed to load activity log', 500)
  }
}
