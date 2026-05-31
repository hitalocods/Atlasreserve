import { redirect } from "next/navigation"

import { DashboardOverview } from "@/features/dashboard/dashboard-overview"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export const metadata = {
  title: "Painel"
}

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user }
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/entrar")
  }

  const { data: profile } = await supabase
    .from("users")
    .select("company_id")
    .eq("id", user.id)
    .maybeSingle()

  let companyName = "AtlasReserve"

  if (profile?.company_id) {
    const { data: company } = await supabase
      .from("companies")
    .select("name, slug")
      .eq("id", profile.company_id)
      .maybeSingle()

    companyName = company?.name ?? companyName
    return <DashboardOverview companyName={companyName} companySlug={company?.slug ?? null} />
  }

  return <DashboardOverview companyName={companyName} companySlug={null} />
}
