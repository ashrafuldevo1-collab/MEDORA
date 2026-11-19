import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-utils'

export async function GET() {
  try {
    const rows = await db.websiteSetting.findMany()
    const settings: Record<string, string | undefined> = {}
    for (const row of rows) {
      // Prefer English value for public settings; bilingual fields are edited in admin
      settings[row.key] = row.valueEn ?? row.value ?? row.valueBn ?? undefined
    }
    return ok(settings)
  } catch (e) {
    console.error(e)
    return fail('Failed to load settings', 500)
  }
}
