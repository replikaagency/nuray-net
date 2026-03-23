/**
 * True when real Supabase env is present (not .env.example placeholders).
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  return !!(
    url &&
    key &&
    url !== 'your_supabase_project_url' &&
    key !== 'your_supabase_anon_key'
  )
}
