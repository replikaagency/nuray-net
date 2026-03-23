import { type NextRequest } from 'next/server'

/** httpOnly cookie set by /api/auth/login — no Supabase Auth involved. */
export const APP_SESSION_COOKIE = 'nuray_app'

export function hasAppSession(request: NextRequest): boolean {
  return request.cookies.get(APP_SESSION_COOKIE)?.value === '1'
}
