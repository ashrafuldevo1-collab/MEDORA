import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'medora-dev-secret-7one-studio-change-in-production'
)

const PUBLIC_ADMIN_PATHS = ['/api/admin/login', '/api/admin/logout', '/api/admin/me']

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Protect /api/admin/* (login/logout/me handled by routes themselves)
  if (pathname.startsWith('/api/admin')) {
    const isPublic = PUBLIC_ADMIN_PATHS.some((p) => pathname === p)
    if (!isPublic) {
      const token = req.cookies.get('medora_admin')?.value
      let valid = false
      if (token) {
        try {
          await jwtVerify(token, SECRET, { issuer: 'medora' })
          valid = true
        } catch {
          valid = false
        }
      }
      if (!valid) {
        return NextResponse.json(
          { success: false, error: 'Unauthorized. Admin sign-in required.' },
          { status: 401 }
        )
      }
    }
  }

  const res = NextResponse.next()
  res.headers.set('X-Content-Type-Options', 'nosniff')
  res.headers.set('X-Frame-Options', 'DENY')
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  return res
}

export const config = {
  matcher: ['/api/admin/:path*', '/api/patient/:path*'],
}
