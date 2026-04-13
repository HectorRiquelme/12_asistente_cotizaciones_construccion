import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Cliente público (para el navegador)
export function createBrowserClient() {
  return createClient(supabaseUrl, supabaseAnonKey)
}

// Cliente con permisos de servicio (solo servidor)
export function createServerClient() {
  return createClient(supabaseUrl, supabaseServiceKey || supabaseAnonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

// Cliente singleton para componentes del navegador
let browserClient = null
export function getSupabase() {
  if (!browserClient) {
    browserClient = createBrowserClient()
  }
  return browserClient
}
