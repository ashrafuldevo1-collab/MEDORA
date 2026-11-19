import { NextRequest, NextResponse } from 'next/server'
import { ok, fail, originCheck } from '@/lib/api-utils'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import crypto from 'crypto'

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif']
const MAX_BYTES = 8 * 1024 * 1024 // 8MB

/**
 * POST /api/admin/upload — multipart image upload -> /public/uploads
 * Returns { url }
 */
export async function POST(req: NextRequest) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const form = await req.formData()
    const file = form.get('file')
    if (!file || !(file instanceof File)) return fail('No file provided')
    if (!ALLOWED.includes(file.type)) return fail('Only JPEG, PNG, WebP, GIF, SVG or AVIF images are allowed')
    if (file.size > MAX_BYTES) return fail('Image must be smaller than 8MB')

    const ext = file.type === 'image/svg+xml' ? 'svg'
      : file.type === 'image/jpeg' ? 'jpg'
      : file.type.replace('image/', '')
    const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`
    const dir = path.join(process.cwd(), 'public', 'uploads')
    await mkdir(dir, { recursive: true })
    const buffer = Buffer.from(await file.arrayBuffer())
    await writeFile(path.join(dir, name), buffer)

    return ok({ url: `/uploads/${name}` }, 201)
  } catch (e) {
    console.error(e)
    return fail('Upload failed', 500)
  }
}
