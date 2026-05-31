import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PublicBookingPage, type PublicBookingData } from "@/features/booking/booking-page"
import { createSupabaseServerClient } from "@/lib/supabase/server"

type PublicCompanyPageProps = {
  params: Promise<{
    slug: string
  }>
}

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

async function getBookingData(slug: string): Promise<PublicBookingData | null> {
  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase.rpc("get_public_booking_page", {
    company_slug: slug,
    selected_date: todayIso()
  })

  if (error || !data) {
    return null
  }

  return data as PublicBookingData
}

export async function generateMetadata({ params }: PublicCompanyPageProps): Promise<Metadata> {
  const { slug } = await params
  const data = await getBookingData(slug)

  if (!data) {
    return {
      title: "Empresa não encontrada"
    }
  }

  return {
    title: `Reservar em ${data.company.name}`,
    description: `Agende online com ${data.company.name} pela AtlasReserve.`
  }
}

export default async function PublicCompanyPage({ params }: PublicCompanyPageProps) {
  const { slug } = await params
  const data = await getBookingData(slug)

  if (!data) {
    notFound()
  }

  return <PublicBookingPage slug={slug} initialData={data} />
}
