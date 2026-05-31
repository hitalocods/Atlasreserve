type SupabaseEnvOptions = {
  required?: boolean
}

export function getSupabaseEnv(options: SupabaseEnvOptions = {}) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""

  if (options.required) {
    if (!url) {
      throw new Error("NEXT_PUBLIC_SUPABASE_URL is missing.")
    }

    if (!anonKey) {
      throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY is missing.")
    }
  }

  return {
    url,
    anonKey
  }
}
