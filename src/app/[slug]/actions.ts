"use server"

import { createSupabaseServerClient } from "@/lib/supabase/server"

export type PublicBookingInput = {
  slug: string
  serviceId: string
  staffId: string
  customerName: string
  customerPhone: string
  customerEmail: string
  date: string
  time: string
}

export type PublicBookingResult = {
  error?: string
  booking?: {
    booking_id: string
    company_name: string
    company_whatsapp: string | null
    service_name: string
    staff_name: string
    booking_date: string
    booking_time: string
    status: string
  }
}

function publicBookingError(message?: string) {
  if (message?.includes("HORARIO_INDISPONIVEL")) return "Este horário acabou de ficar indisponível. Escolha outro horário."
  if (message?.includes("DATA_INVALIDA")) return "Escolha uma data atual ou futura."
  if (message?.includes("NOME_OBRIGATORIO")) return "Informe seu nome para confirmar."
  if (message?.includes("TELEFONE_OBRIGATORIO")) return "Informe seu WhatsApp para confirmar."
  if (message?.includes("EMPRESA_NAO_ENCONTRADA")) return "Empresa não encontrada."
  if (message?.includes("SERVICO_INVALIDO")) return "Serviço inválido para esta empresa."
  if (message?.includes("PROFISSIONAL_INVALIDO")) return "Profissional inválido para esta empresa."
  if (message?.includes("FORA_DO_HORARIO")) return "Este horário está fora da agenda do profissional."
  if (message?.includes("FORA_DO_HORARIO_EMPRESA")) return "Este horário está fora do funcionamento da empresa."
  if (message?.includes("EMPRESA_FECHADA")) return "A empresa está fechada nesta data."
  if (message?.includes("PROFISSIONAL_INDISPONIVEL")) return "O profissional não atende nesta data."
  if (message?.includes("INTERVALO_EMPRESA")) return "Este horário cai em um intervalo da empresa."
  if (message?.includes("INTERVALO_PROFISSIONAL")) return "Este horário cai em um intervalo do profissional."
  if (message?.includes("PERIODO_BLOQUEADO")) return "Este período está bloqueado na agenda."
  if (message?.includes("LIMITE_DIARIO")) return "O limite de reservas para este dia foi atingido."
  if (message?.includes("AGENDA_PAUSADA")) return "A agenda está temporariamente pausada."
  return "Não foi possível confirmar a reserva. Tente novamente."
}

export async function createPublicBookingAction(input: PublicBookingInput): Promise<PublicBookingResult> {
  if (!input.serviceId) return { error: "Selecione um serviço." }
  if (!input.staffId) return { error: "Selecione um profissional." }
  if (!input.date) return { error: "Selecione uma data." }
  if (!input.time) return { error: "Selecione um horário." }
  if (!input.customerName.trim()) return { error: "Informe seu nome." }
  if (!input.customerPhone.trim()) return { error: "Informe seu WhatsApp." }

  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase.rpc("create_public_booking", {
    company_slug: input.slug,
    selected_service_id: input.serviceId,
    selected_staff_id: input.staffId,
    customer_name: input.customerName,
    customer_phone: input.customerPhone,
    customer_email: input.customerEmail,
    selected_date: input.date,
    selected_time: input.time
  })

  if (error) {
    return { error: publicBookingError(error.message) }
  }

  return { booking: data as PublicBookingResult["booking"] }
}
