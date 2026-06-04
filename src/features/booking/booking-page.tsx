"use client"

import * as React from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  MessageCircle,
  RefreshCw,
  Sparkles,
  Star,
  UserRound
} from "lucide-react"

import { createPublicBookingAction, type PublicBookingResult } from "@/app/[slug]/actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"

export type PublicBookingData = {
  company: {
    id: string
    name: string
    slug: string
    whatsapp: string | null
    address: string | null
    business_type: string | null
    logo_url: string | null
    banner_url: string | null
    primary_color: string
    secondary_color: string
    timezone: string
    working_hours: WeeklySchedule
  }
  settings: {
    booking_confirmation_mode: string
    bookings_paused: boolean
    pause_reason: string | null
    daily_booking_limit: number | null
    slot_interval: number
  }
  services: PublicService[]
  staff: PublicStaff[]
  blocked_slots: BlockedSlot[]
  schedule_blocks: ScheduleBlock[]
}

type DaySchedule = {
  open: boolean
  start: string
  end: string
  breaks: Array<{ start: string; end: string }>
}

type WeeklySchedule = Record<string, DaySchedule>

type PublicService = {
  id: string
  name: string
  duration: number
  price: number
  color: string | null
  image_url?: string | null
  resource_type?: string | null
  capacity?: number | null
}

type PublicStaff = {
  id: string
  name: string
  role: string
  avatar_url: string | null
  specialty: string | null
  bio: string | null
  rating: number
  work_start: string
  work_end: string
  availability: WeeklySchedule
  bookings_today: number
}

type BlockedSlot = {
  service_id: string
  staff_id: string | null
  booking_time: string
  duration: number
}

type ScheduleBlock = {
  id: string
  staff_id: string | null
  block_type: string
  reason: string
  starts_at: string
  ends_at: string
  all_day: boolean
}

type PublicBookingPageProps = {
  slug: string
  initialData: PublicBookingData
}

const shortDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric"
})

const longDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "2-digit",
  month: "long"
})

function toIsoDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function todayAtStart() {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  return date
}

function currency(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value)
}

function minutesFromTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

function overlaps(start: number, duration: number, blockedStart: number, blockedDuration: number) {
  return start < blockedStart + blockedDuration && start + duration > blockedStart
}

function timeFromMinutes(total: number) {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`
}

function getDaySchedule(schedule: WeeklySchedule, date: Date) {
  return schedule[String(date.getDay())]
}

function hasBreakOverlap(schedule: DaySchedule, start: number, end: number) {
  return (schedule.breaks ?? []).some((item) => start < minutesFromTime(item.end) && end > minutesFromTime(item.start))
}

function blockTypeLabel(type: string) {
  const labels: Record<string, string> = {
    holiday: "Feriado",
    closure: "Fechamento",
    vacation: "Férias",
    mourning: "Luto",
    maintenance: "Manutenção",
    private_event: "Evento privado",
    pause: "Pausa",
    unavailable: "Indisponível"
  }

  return labels[type] ?? "Bloqueio"
}

function buildWhatsAppUrl(booking: NonNullable<PublicBookingResult["booking"]>, customerPhone: string) {
  const rawTarget = booking.company_whatsapp || customerPhone
  const target = rawTarget.replace(/\D/g, "")
  const staffText = booking.staff_name ? ` com ${booking.staff_name}` : ""
  const message = `Olá! Reserva confirmada em ${booking.company_name}: ${booking.service_name}${staffText}, ${booking.booking_date} às ${booking.booking_time}.`

  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`
}

function isArenaBusiness(type?: string | null) {
  return ["arena", "sports", "quadra"].includes(type ?? "")
}

function scrollToStep(ref: React.RefObject<HTMLElement | null>) {
  window.requestAnimationFrame(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  })
}

export function PublicBookingPage({ slug, initialData }: PublicBookingPageProps) {
  const supabase = createSupabaseBrowserClient()
  const [data, setData] = React.useState(initialData)
  const [selectedServiceId, setSelectedServiceId] = React.useState(initialData.services[0]?.id ?? "")
  const [selectedStaffId, setSelectedStaffId] = React.useState(initialData.staff[0]?.id ?? "")
  const [selectedDate, setSelectedDate] = React.useState(() => todayAtStart())
  const [month, setMonth] = React.useState(() => todayAtStart())
  const [selectedTime, setSelectedTime] = React.useState("")
  const [customerName, setCustomerName] = React.useState("")
  const [customerPhone, setCustomerPhone] = React.useState("")
  const [customerEmail, setCustomerEmail] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [isLoadingTimes, setIsLoadingTimes] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [success, setSuccess] = React.useState<PublicBookingResult["booking"] | null>(null)
  const staffStepRef = React.useRef<HTMLElement | null>(null)
  const dateStepRef = React.useRef<HTMLElement | null>(null)
  const timeStepRef = React.useRef<HTMLElement | null>(null)
  const customerStepRef = React.useRef<HTMLElement | null>(null)

  const selectedService = data.services.find((service) => service.id === selectedServiceId) ?? data.services[0]
  const selectedStaff = data.staff.find((staff) => staff.id === selectedStaffId) ?? data.staff[0]
  const primaryColor = data.company.primary_color || "#2563EB"
  const secondaryColor = data.company.secondary_color || "#EFF6FF"
  const arenaMode = isArenaBusiness(data.company.business_type)
  const selectedStaffForSchedule = arenaMode ? null : selectedStaff
  const activeSteps = arenaMode
    ? ["Quadra", "Data", "Horário", "Confirmar"]
    : ["Serviço", "Profissional", "Data", "Horário", "Confirmar"]

  const availableTimes = React.useMemo(() => {
    if (!selectedService || data.settings.bookings_paused) return []
    if (!arenaMode && !selectedStaffForSchedule) return []

    const companySchedule = getDaySchedule(data.company.working_hours, selectedDate)
    const staffSchedule = selectedStaffForSchedule ? getDaySchedule(selectedStaffForSchedule.availability, selectedDate) : null

    if (!companySchedule?.open) return []
    if (!arenaMode && !staffSchedule?.open) return []

    const workStart = staffSchedule
      ? Math.max(minutesFromTime(companySchedule.start), minutesFromTime(staffSchedule.start))
      : minutesFromTime(companySchedule.start)
    const workEnd = staffSchedule
      ? Math.min(minutesFromTime(companySchedule.end), minutesFromTime(staffSchedule.end))
      : minutesFromTime(companySchedule.end)
    const interval = data.settings.slot_interval || 30
    const slots: string[] = []

    for (let start = workStart; start + selectedService.duration <= workEnd; start += interval) {
      const end = start + selectedService.duration
      const time = timeFromMinutes(start)

      if (hasBreakOverlap(companySchedule, start, end)) continue
      if (staffSchedule && hasBreakOverlap(staffSchedule, start, end)) continue

      const overlapsScheduleBlock = data.schedule_blocks.some((block) => {
        if (arenaMode) {
          if (block.staff_id) return false
        } else if (block.staff_id && block.staff_id !== selectedStaffForSchedule?.id) {
          return false
        }
        const blockStart = new Date(block.starts_at)
        const blockEnd = new Date(block.ends_at)
        const slotStart = new Date(selectedDate)
        slotStart.setHours(Math.floor(start / 60), start % 60, 0, 0)
        const slotEnd = new Date(selectedDate)
        slotEnd.setHours(Math.floor(end / 60), end % 60, 0, 0)
        return blockStart < slotEnd && blockEnd > slotStart
      })

      if (overlapsScheduleBlock) continue

      const alreadyBooked = data.blocked_slots.some((slot) => {
        if (arenaMode) {
          if (slot.service_id !== selectedService.id) return false
        } else if (slot.staff_id !== selectedStaffForSchedule?.id) {
          return false
        }
        return overlaps(start, selectedService.duration, minutesFromTime(slot.booking_time), slot.duration)
      })

      if (!alreadyBooked) slots.push(time)
    }

    return slots
  }, [arenaMode, data, selectedDate, selectedService, selectedStaffForSchedule])

  const visibleTimeSlots = React.useMemo(() => {
    if (!selectedService) return []
    if (!arenaMode && !selectedStaffForSchedule) return []

    const companySchedule = getDaySchedule(data.company.working_hours, selectedDate)
    const staffSchedule = selectedStaffForSchedule ? getDaySchedule(selectedStaffForSchedule.availability, selectedDate) : null

    if (!companySchedule?.open) return []
    if (!arenaMode && !staffSchedule?.open) return []

    const workStart = staffSchedule
      ? Math.max(minutesFromTime(companySchedule.start), minutesFromTime(staffSchedule.start))
      : minutesFromTime(companySchedule.start)
    const workEnd = staffSchedule
      ? Math.min(minutesFromTime(companySchedule.end), minutesFromTime(staffSchedule.end))
      : minutesFromTime(companySchedule.end)
    const interval = data.settings.slot_interval || 30
    const slots: string[] = []

    for (let start = workStart; start + selectedService.duration <= workEnd; start += interval) {
      slots.push(timeFromMinutes(start))
    }

    return slots
  }, [arenaMode, data.company.working_hours, data.settings.slot_interval, selectedDate, selectedService, selectedStaffForSchedule])

  const effectiveSelectedTime = selectedTime && availableTimes.includes(selectedTime) ? selectedTime : availableTimes[0] ?? ""
  const progressIndex = React.useMemo(() => {
    if (!selectedServiceId) return 0
    if (!arenaMode && !selectedStaffId) return 1
    if (!selectedDate) return arenaMode ? 1 : 2
    if (!effectiveSelectedTime) return arenaMode ? 2 : 3
    if (!customerName || !customerPhone) return arenaMode ? 3 : 4
    return activeSteps.length
  }, [activeSteps.length, arenaMode, customerName, customerPhone, effectiveSelectedTime, selectedDate, selectedServiceId, selectedStaffId])

  async function loadAvailability(date: Date) {
    setIsLoadingTimes(true)
    setError(null)

    const { data: nextData, error: requestError } = await supabase.rpc("get_public_booking_page", {
      company_slug: slug,
      selected_date: toIsoDate(date)
    })

    if (requestError || !nextData) {
      setError("Não foi possível carregar os horários disponíveis.")
    } else {
      setData(nextData as PublicBookingData)
    }

    setIsLoadingTimes(false)
  }

  function handleDateSelect(date: Date) {
    const cleanDate = new Date(date)
    cleanDate.setHours(0, 0, 0, 0)
    setSelectedDate(cleanDate)
    void loadAvailability(cleanDate)
    scrollToStep(timeStepRef)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!selectedService) {
      setError(arenaMode ? "Selecione uma quadra disponível." : "Esta empresa ainda não possui serviços disponíveis.")
      return
    }

    if (!arenaMode && !selectedStaff) {
      setError("Selecione um profissional.")
      return
    }

    if (!effectiveSelectedTime) {
      setError("Selecione um horário disponível.")
      return
    }

    setIsSubmitting(true)

    const result = await createPublicBookingAction({
      slug,
      serviceId: selectedService.id,
      staffId: arenaMode ? null : (selectedStaff?.id ?? null),
      customerName,
      customerPhone,
      customerEmail,
      date: toIsoDate(selectedDate),
      time: effectiveSelectedTime
    })

    if (result.error) {
      setError(result.error)
      await loadAvailability(selectedDate)
    } else if (result.booking) {
      setSuccess(result.booking)
      await loadAvailability(selectedDate)
    }

    setIsSubmitting(false)
  }

  if (success) {
    const whatsappUrl = buildWhatsAppUrl(success, customerPhone)

    return (
      <main className="min-h-screen bg-background" style={{ "--brand": primaryColor, "--brand-soft": secondaryColor } as React.CSSProperties}>
        <section className="page-shell flex min-h-screen items-center justify-center py-8">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-xl">
            <Card className="overflow-hidden border-[color:var(--brand)]/20 shadow-premium">
              <CardContent className="p-7 text-center sm:p-9">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-white" style={{ backgroundColor: primaryColor }}>
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <Badge className="mt-6 border-0 text-white" style={{ backgroundColor: primaryColor }}>
                  {success.status === "pending" ? "Aguardando aprovação" : "Reserva confirmada"}
                </Badge>
                <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground">
                  {success.status === "pending" ? "Solicitação enviada." : "Tudo certo."}
                </h1>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {success.status === "pending"
                    ? `Sua solicitação em ${success.company_name} foi enviada e aguarda aprovação.`
                    : `Sua reserva em ${success.company_name} foi registrada com sucesso.`}
                </p>

                <div className="mt-6 rounded-2xl border border-border bg-muted/30 p-4 text-left">
                  <div className="text-sm font-medium text-foreground">{success.service_name}</div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    {success.staff_name ? `Com ${success.staff_name} - ` : ""}{success.booking_date} as {success.booking_time}
                  </div>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <Button asChild size="lg" style={{ backgroundColor: primaryColor }}>
                    <a href={whatsappUrl} target="_blank" rel="noreferrer">
                      <MessageCircle className="h-4 w-4" />
                      Abrir WhatsApp
                    </a>
                  </Button>
                  <Button type="button" variant="outline" size="lg" onClick={() => setSuccess(null)}>
                    Fazer outra reserva
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background" style={{ "--brand": primaryColor, "--brand-soft": secondaryColor } as React.CSSProperties}>
      <section className="relative overflow-hidden border-b border-border/70 bg-background">
        {data.company.banner_url ? (
          <Image src={data.company.banner_url} alt="" fill priority className="object-cover opacity-20" sizes="100vw" />
        ) : (
          <div className="absolute inset-0 opacity-40" style={{ background: `linear-gradient(135deg, ${secondaryColor}, transparent 68%)` }} />
        )}
        <div className="page-shell relative py-7 sm:py-10">
          <div className="mx-auto max-w-5xl">
            <Badge variant="secondary">Reserva online</Badge>
            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex min-w-0 items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
                  {data.company.logo_url ? (
                    <Image src={data.company.logo_url} alt={`Logo de ${data.company.name}`} width={56} height={56} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-lg font-semibold" style={{ color: primaryColor }}>{data.company.name.slice(0, 1)}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                    {data.company.name}
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                    Escolha serviço, profissional, data e horário em uma experiência rápida e segura.
                  </p>
                </div>
              </div>
              {data.company.address ? (
                <div className="flex min-w-0 items-center gap-2 rounded-xl border border-border bg-card/90 px-3 py-2 text-sm text-muted-foreground shadow-soft sm:max-w-xs">
                  <MapPin className="h-4 w-4" style={{ color: primaryColor }} />
                  <span className="truncate">{data.company.address}</span>
                </div>
              ) : null}
            </div>
            {data.settings.bookings_paused ? (
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                Agenda temporariamente pausada{data.settings.pause_reason ? `: ${data.settings.pause_reason}` : "."}
              </div>
            ) : null}
            <div className="-mx-4 mt-6 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
              <div className="flex w-max min-w-full gap-2">
                {activeSteps.map((step, index) => {
                  const active = index <= progressIndex

                  return (
                    <div
                      key={step}
                      className={cn(
                        "flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3 py-2 text-xs font-medium transition-colors",
                        active ? "text-white shadow-soft" : "border-border bg-card/90 text-muted-foreground"
                      )}
                      style={active ? { backgroundColor: primaryColor, borderColor: primaryColor } : undefined}
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20 text-[11px]">{index + 1}</span>
                      {step}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell py-6 sm:py-8">
        <form onSubmit={handleSubmit} className="mx-auto grid max-w-5xl min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0 space-y-5">
            <StepCard
              step={arenaMode ? "1. Quadra" : "1. Serviço"}
              title={arenaMode ? "Escolha sua quadra" : "Escolha o que deseja reservar"}
              description={arenaMode ? "Selecione a quadra ou recurso ideal para a sua reserva." : "A duração do serviço define os horários disponíveis."}
            >
              {data.services.length === 0 ? (
                <EmptyState title={arenaMode ? "Nenhuma quadra disponível" : "Nenhum serviço disponível"} description={arenaMode ? "Esta empresa ainda não publicou quadras para reserva online." : "Esta empresa ainda não publicou serviços para reserva online."} color={primaryColor} />
              ) : (
                <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                  {data.services.map((service) => {
                    const active = service.id === selectedServiceId

                    return (
                      <SelectableCard
                        key={service.id}
                        active={active}
                        color={primaryColor}
                        onClick={() => {
                          setSelectedServiceId(service.id)
                          scrollToStep(arenaMode ? dateStepRef : staffStepRef)
                        }}
                      >
                        {arenaMode && service.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={service.image_url} alt={service.name} className="mb-4 h-28 w-full rounded-xl object-cover" />
                        ) : null}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: secondaryColor, color: primaryColor }}>
                            <Sparkles className="h-5 w-5" />
                          </div>
                          {active ? <CheckCircle2 className="h-5 w-5" style={{ color: primaryColor }} /> : null}
                        </div>
                        <div className="mt-4 break-words font-medium text-foreground">{service.name}</div>
                        {arenaMode ? (
                          <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                            <span>{service.resource_type ?? "Quadra disponível"}</span>
                            {service.capacity ? <span>Até {service.capacity} pessoas</span> : null}
                          </div>
                        ) : null}
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                          <span className="text-muted-foreground">{service.duration} min</span>
                          <span className="font-medium text-foreground">{currency(Number(service.price))}</span>
                        </div>
                      </SelectableCard>
                    )
                  })}
                </div>
              )}
            </StepCard>

            {!arenaMode ? (
              <section ref={staffStepRef}>
                <StepCard step="2. Profissional" title="Escolha quem vai atender" description="Os horarios sao calculados pela agenda individual do profissional.">
              {data.staff.length === 0 ? (
                <EmptyState title="Nenhum profissional disponível" description="A empresa ainda não cadastrou profissionais para reservas públicas." color={primaryColor} />
              ) : (
                <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                  {data.staff.map((member) => {
                    const active = member.id === selectedStaffId
                    const availability = member.bookings_today >= 8 ? "Agenda concorrida" : "Disponível hoje"

                    return (
                      <SelectableCard
                        key={member.id}
                        active={active}
                        color={primaryColor}
                        onClick={() => {
                          setSelectedStaffId(member.id)
                          scrollToStep(dateStepRef)
                        }}
                      >
                        <div className="flex min-w-0 gap-4">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-muted">
                            {member.avatar_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={member.avatar_url} alt={member.name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center" style={{ backgroundColor: secondaryColor, color: primaryColor }}>
                                <UserRound className="h-6 w-6" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="truncate font-medium text-foreground">{member.name}</div>
                                <div className="mt-1 text-sm text-muted-foreground">{member.specialty ?? member.role}</div>
                              </div>
                              {active ? <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: primaryColor }} /> : null}
                            </div>
                            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                              <span className="inline-flex items-center gap-1">
                                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                {Number(member.rating).toFixed(1)}
                              </span>
                              <span>·</span>
                              <span>{availability}</span>
                            </div>
                            {member.bio ? <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground">{member.bio}</p> : null}
                          </div>
                        </div>
                      </SelectableCard>
                    )
                  })}
                </div>
              )}
                </StepCard>
              </section>
            ) : null}

            <section ref={dateStepRef}>
              <StepCard step={arenaMode ? "2. Data" : "3. Data"} title="Selecione o dia" description="Datas anteriores ficam bloqueadas automaticamente.">
              <Calendar
                month={month}
                value={selectedDate}
                onMonthChange={setMonth}
                onSelect={handleDateSelect}
                isDateDisabled={(date) => {
                  const cleanDate = new Date(date)
                  cleanDate.setHours(0, 0, 0, 0)
                  return cleanDate < todayAtStart()
                }}
              />
              </StepCard>
            </section>

            <section ref={timeStepRef}>
              <StepCard
                step={arenaMode ? "3. Horario" : "4. Horario"}
                title={arenaMode ? "Horarios disponiveis" : "Escolha um horario"}
                description={`${longDateFormatter.format(selectedDate)}${!arenaMode && selectedStaff ? ` · ${selectedStaff.name}` : ""}`}
                aside={isLoadingTimes ? <Loader2 className="h-5 w-5 animate-spin" style={{ color: primaryColor }} /> : null}
              >
              {isLoadingTimes ? (
                <TimeSkeleton />
              ) : availableTimes.length === 0 ? (
                <EmptyState
                  title="Sem horários livres"
                  description={
                    data.settings.bookings_paused
                      ? "A agenda está pausada temporariamente."
                      : "Escolha outro profissional, data ou serviço para continuar."
                  }
                  color={primaryColor}
                />
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {visibleTimeSlots.map((time) => {
                    const available = availableTimes.includes(time)
                    const active = effectiveSelectedTime === time

                    return (
                      <button
                        key={time}
                        type="button"
                        disabled={!available}
                        onClick={() => {
                          setSelectedTime(time)
                          scrollToStep(customerStepRef)
                        }}
                        className={cn(
                          "min-h-11 rounded-xl border px-2 py-3 text-sm font-medium transition-all sm:px-3",
                          !available && "cursor-not-allowed border-border bg-muted/60 text-muted-foreground/50",
                          available && !active && "border-border bg-background text-foreground hover:-translate-y-0.5 hover:bg-muted",
                          active && "text-white shadow-soft"
                        )}
                        style={active ? { backgroundColor: primaryColor, borderColor: primaryColor } : undefined}
                      >
                        {time}
                      </button>
                    )
                  })}
                </div>
              )}
              </StepCard>
            </section>

            {data.schedule_blocks.length > 0 ? (
              <Card>
                <CardHeader>
                  <Badge variant="secondary">Agenda</Badge>
                  <CardTitle className="mt-2 text-xl">Bloqueios do dia</CardTitle>
                  <CardDescription>Períodos indisponíveis já considerados nos horários.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {data.schedule_blocks.map((block) => (
                    <div key={block.id} className="rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm">
                      <div className="font-medium text-foreground">{blockTypeLabel(block.block_type)}</div>
                      <div className="mt-1 text-muted-foreground">{block.reason}</div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ) : null}

            <section ref={customerStepRef}>
              <StepCard step={arenaMode ? "4. Dados" : "5. Dados"} title="Confirme seus dados" description="Usaremos essas informações apenas para a reserva.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input required value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Nome completo" autoComplete="name" />
                <Input required value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} placeholder="WhatsApp" autoComplete="tel" />
                <Input className="sm:col-span-2" type="email" value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} placeholder="E-mail opcional" autoComplete="email" />
              </div>
              </StepCard>
            </section>
          </div>

          <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
            <Card className="overflow-hidden border-border shadow-premium">
              <CardHeader className="border-b border-border" style={{ backgroundColor: secondaryColor }}>
                <Badge className="w-fit border-0 text-white" style={{ backgroundColor: primaryColor }}>Resumo</Badge>
                <CardTitle className="mt-2 text-xl">Sua reserva</CardTitle>
                <CardDescription>Revise antes de finalizar.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 p-5">
                <SummaryRow label={arenaMode ? "Quadra" : "Serviço"} value={selectedService?.name ?? "Selecione"} />
                {!arenaMode ? <SummaryRow label="Profissional" value={selectedStaff?.name ?? "Selecione"} /> : null}
                <SummaryRow label="Data" value={shortDateFormatter.format(selectedDate)} />
                <SummaryRow label="Horário" value={effectiveSelectedTime || "Selecione"} />
                <SummaryRow label="Valor" value={selectedService ? currency(Number(selectedService.price)) : "-"} />
                <SummaryRow label="Confirmação" value={data.settings.booking_confirmation_mode === "manual" ? "Aprovação manual" : "Automática"} />

                {error ? (
                  <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                    {error}
                  </div>
                ) : null}

                <div className="rounded-2xl p-4" style={{ backgroundColor: secondaryColor }}>
                  <div className="flex items-start gap-3">
                    <Clock3 className="mt-0.5 h-4 w-4" style={{ color: primaryColor }} />
                    <p className="text-sm leading-6 text-foreground">
                      {arenaMode ? "A agenda é bloqueada por quadra para evitar reserva duplicada." : "A agenda é bloqueada por profissional para evitar reserva duplicada."}
                    </p>
                  </div>
                </div>

                <Button type="submit" size="lg" className="h-12 w-full border-0 text-white" style={{ backgroundColor: primaryColor }} disabled={isSubmitting || !selectedService || (!arenaMode && !selectedStaff) || !effectiveSelectedTime}>
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <BadgeCheck className="h-4 w-4" />}
                  Confirmar reserva
                </Button>

                <Button type="button" variant="outline" className="w-full" onClick={() => void loadAvailability(selectedDate)} disabled={isLoadingTimes}>
                  <RefreshCw className={cn("h-4 w-4", isLoadingTimes && "animate-spin")} />
                  Atualizar horários
                </Button>
              </CardContent>
            </Card>
          </aside>
        </form>
      </section>
    </main>
  )
}

function StepCard({ step, title, description, aside, children }: { step: string; title: string; description: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Badge variant="secondary">{step}</Badge>
          <CardTitle className="mt-2 text-xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </CardHeader>
      <CardContent className="min-w-0">{children}</CardContent>
    </Card>
  )
}

function SelectableCard({ active, color, onClick, children }: { active: boolean; color: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -2 }}
      onClick={onClick}
      className={cn("min-w-0 rounded-2xl border bg-background p-4 text-left transition-shadow hover:shadow-soft", active && "shadow-soft")}
      style={active ? { borderColor: color, backgroundColor: `${color}0D` } : undefined}
    >
      {children}
    </motion.button>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-start justify-between gap-4 border-b border-border/70 pb-3 last:border-0">
      <span className="shrink-0 text-sm text-muted-foreground">{label}</span>
      <span className="min-w-0 break-words text-right text-sm font-medium text-foreground">{value}</span>
    </div>
  )
}

function EmptyState({ title, description, color }: { title: string; description: string; color: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-5 text-center sm:p-6">
      <CalendarDays className="mx-auto h-6 w-6" style={{ color }} />
      <div className="mt-3 font-medium text-foreground">{title}</div>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  )
}

function TimeSkeleton() {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {Array.from({ length: 12 }).map((_, index) => (
        <div key={index} className="h-11 min-w-0 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  )
}
