import { NextRequest } from 'next/server'
import { ok, fail, getAdminSession } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  const session = await getAdminSession(req)
  if (!session) return fail('Not signed in', 401)
  return ok({ admin: { id: session.sub, email: session.email, name: session.name, role: session.role } })
}
