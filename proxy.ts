import { type NextRequest, NextResponse } from 'next/server'
import { hasAppSession } from '@/lib/auth/app-session'

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const loggedIn = hasAppSession(request)

  if (pathname.startsWith('/login')) {
    if (loggedIn) {
      const url = request.nextUrl.clone()
      url.pathname = '/home'
      return NextResponse.redirect(url)
    }
    return NextResponse.next()
  }

  if (!loggedIn) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
