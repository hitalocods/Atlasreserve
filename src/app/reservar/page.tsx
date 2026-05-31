import type { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Reservar",
  description: "Página de reservas online da AtlasReserve."
}

export default function ReservarPage() {
  redirect("/")
}
