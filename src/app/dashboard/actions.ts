"use server"

import { revalidatePath } from "next/cache"

import { createSupabaseServerClient } from "@/lib/supabase/server"

type ActionResult = {
  error?: string
}

type BookingInput = {
  service_id: string
  customer_name: string
  customer_phone: string
  booking_date: string
  booking_time: string
  status: string
}

type ServiceInput = {
  name: string
  duration: number
  price: number
  color: string
}

type CustomerInput = {
  name: string
  phone: string
  email?: string | null
}

type StaffInput = {
  name: string
  role: string
  specialty?: string
  bio?: string
  avatar_url?: string
  work_start?: string
  work_end?: string
}

const allowedBookingStatuses = new Set(["pending", "confirmed", "cancelled", "completed", "no_show"])

async function getCurrentCompanyId() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return { supabase, error: "Sua sessão expirou. Entre novamente para continuar." }
  }

  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("company_id")
    .eq("id", user.id)
    .single()

  if (profileError || !profile) {
    return { supabase, error: "Não foi possível identificar a empresa da conta." }
  }

  return { supabase, companyId: profile.company_id }
}

function validateBooking(input: BookingInput) {
  if (!input.service_id) return "Selecione um serviço."
  if (!input.customer_name.trim()) return "Informe o nome do cliente."
  if (!input.customer_phone.trim()) return "Informe o telefone do cliente."
  if (!input.booking_date) return "Informe a data da reserva."
  if (!input.booking_time) return "Informe o horário da reserva."
  if (!allowedBookingStatuses.has(input.status)) return "Status da reserva inválido."
  return null
}

export async function createBookingAction(input: BookingInput): Promise<ActionResult> {
  const validationError = validateBooking(input)
  if (validationError) return { error: validationError }

  const context = await getCurrentCompanyId()
  if (context.error || !context.companyId) return { error: context.error }

  const { data: service, error: serviceError } = await context.supabase
    .from("services")
    .select("id")
    .eq("id", input.service_id)
    .eq("company_id", context.companyId)
    .maybeSingle()

  if (serviceError || !service) {
    return { error: "Serviço inválido para esta empresa." }
  }

  const { error } = await context.supabase.from("bookings").insert({
    company_id: context.companyId,
    service_id: input.service_id,
    customer_name: input.customer_name.trim(),
    customer_phone: input.customer_phone.trim(),
    booking_date: input.booking_date,
    booking_time: input.booking_time,
    status: input.status
  })

  if (error) return { error: error.message }

  revalidatePath("/dashboard")
  return {}
}

export async function updateBookingAction(id: string, input: BookingInput): Promise<ActionResult> {
  const validationError = validateBooking(input)
  if (validationError) return { error: validationError }

  const context = await getCurrentCompanyId()
  if (context.error || !context.companyId) return { error: context.error }

  const { error } = await context.supabase
    .from("bookings")
    .update({
      service_id: input.service_id,
      customer_name: input.customer_name.trim(),
      customer_phone: input.customer_phone.trim(),
      booking_date: input.booking_date,
      booking_time: input.booking_time,
      status: input.status
    })
    .eq("id", id)
    .eq("company_id", context.companyId)

  if (error) return { error: error.message }

  revalidatePath("/dashboard")
  return {}
}

export async function deleteBookingAction(id: string): Promise<ActionResult> {
  const context = await getCurrentCompanyId()
  if (context.error || !context.companyId) return { error: context.error }

  const { error } = await context.supabase.from("bookings").delete().eq("id", id).eq("company_id", context.companyId)
  if (error) return { error: error.message }

  revalidatePath("/dashboard")
  return {}
}

export async function createServiceAction(input: ServiceInput): Promise<ActionResult> {
  const context = await getCurrentCompanyId()
  if (context.error || !context.companyId) return { error: context.error }

  if (!input.name.trim()) return { error: "Informe o nome do serviço." }
  if (!Number.isFinite(input.duration) || input.duration <= 0) return { error: "Informe uma duração válida." }
  if (!Number.isFinite(input.price) || input.price < 0) return { error: "Informe um preço válido." }

  const { error } = await context.supabase.from("services").insert({
    company_id: context.companyId,
    name: input.name.trim(),
    duration: input.duration,
    price: input.price,
    color: input.color
  })

  if (error) return { error: error.message }

  revalidatePath("/dashboard")
  return {}
}

export async function createCustomerAction(input: CustomerInput): Promise<ActionResult> {
  const context = await getCurrentCompanyId()
  if (context.error || !context.companyId) return { error: context.error }

  if (!input.name.trim()) return { error: "Informe o nome do cliente." }
  if (!input.phone.trim()) return { error: "Informe o telefone do cliente." }

  const { error } = await context.supabase.from("customers").insert({
    company_id: context.companyId,
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email?.trim() || null
  })

  if (error) return { error: error.message }

  revalidatePath("/dashboard")
  return {}
}

export async function createStaffAction(input: StaffInput): Promise<ActionResult> {
  const context = await getCurrentCompanyId()
  if (context.error || !context.companyId) return { error: context.error }

  if (!input.name.trim()) return { error: "Informe o nome do membro da equipe." }
  if (!input.role.trim()) return { error: "Informe a função do membro da equipe." }

  const { error } = await context.supabase.from("staff").insert({
    company_id: context.companyId,
    name: input.name.trim(),
    role: input.role.trim(),
    specialty: input.specialty?.trim() || input.role.trim(),
    bio: input.bio?.trim() || null,
    avatar_url: input.avatar_url?.trim() || null,
    work_start: input.work_start || "08:00",
    work_end: input.work_end || "18:00"
  })

  if (error) return { error: error.message }

  revalidatePath("/dashboard")
  return {}
}
