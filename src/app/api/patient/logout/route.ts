import { NextRequest, NextResponse } from 'next/server'
import { ok, originCheck } from '@/lib/api-utils'
import { PATIENT_COOKIE } from '@/lib/auth'

export async function POST(req: NextRequest) {
  if (!originCheck(req)) return NextResponse.json({ success: false, error: 'Invalid origin' }, { status: 403 })
  const res = NextResponse.json({ success: true, data: { message: 'Signed out' } })
  res.cookies.set(PATIENT_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 })
  return res
}
