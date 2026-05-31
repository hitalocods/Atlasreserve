"use client"

import { createBrowserClient } from "@supabase/ssr"
import type { SupabaseClient } from "@supabase/supabase-js"

import type { Database } from "./database.types"
import { getSupabaseEnv } from "./env"

let browserClient: SupabaseClient<Database> | undefined

export function createSupabaseBrowserClient() {
  if (!browserClient) {
    const { url, anonKey } = getSupabaseEnv()

    if (!url || !anonKey) {
      return {} as SupabaseClient<Database>
    }

    browserClient = createBrowserClient<Database>(url, anonKey)
  }

  return browserClient
}
