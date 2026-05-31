import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { OnboardingFlow } from "@/features/auth/onboarding-flow"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
  title: "Onboarding",
  description: "Configure seu espaço na AtlasReserve."
}

export default async function OnboardingPage() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user }
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/entrar")
  }

  return <OnboardingFlow />
}
