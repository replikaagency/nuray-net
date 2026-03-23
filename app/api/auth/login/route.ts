import { timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { APP_SESSION_COOKIE } from '@/lib/auth/app-session'

function safeEqualPassword(a: string, b: string): boolean {
  const ba = Buffer.from(a, 'utf8')
  const bb = Buffer.from(b, 'utf8')
  if (ba.length !== bb.length) return false
  return timingSafeEqual(ba, bb)
}

export async function POST(request: Request) {
  let body: { password?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 })
  }

  const password = typeof body.password === 'string' ? body.password : ''
  const expected = process.env.NURAY_APP_PASSWORD

  if (!expected || expected.length === 0) {
    return NextResponse.json(
      { error: 'missing_env', message: 'Define NURAY_APP_PASSWORD en .env.local' },
      { status: 500 }
    )
  }

  if (!safeEqualPassword(password, expected)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const jar = await cookies()
  jar.set(APP_SESSION_COOKIE, '1', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  })

  return NextResponse.json({ ok: true })
}
