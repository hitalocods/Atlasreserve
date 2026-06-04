"use client"

import * as React from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  CalendarCheck,
  Check,
  Clock3,
  CreditCard,
  Edit3,
  LineChart,
  Loader2,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Trash2,
  UserPlus,
  Users,
  X
} from "lucide-react"

import { SectionTitle } from "@/components/layout/section-title"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { DashboardWidget } from "@/components/ui/dashboard-widget"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Sidebar } from "@/components/ui/sidebar"
import {
  createBookingAction,
  createCustomerAction,
  createServiceAction,
  createStaffAction,
  createScheduleBlockAction,
  deleteBookingAction,
  deleteScheduleBlockAction,
  updateBookingAction,
  updateOperationSettingsAction
} from "@/app/dashboard/actions"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"

type DashboardOverviewProps = {
  companyName?: string
  companySlug?: string | null
}

type Service = {
  id: string
  company_id: string
  name: string
  duration: number
  price: number
  color: string | null
  created_at: string
}

type Booking = {
  id: string
  company_id: string
  service_id: string
  customer_name: string
  customer_phone: string
  booking_date: string
  booking_time: string
  status: string
  created_at: string
  services?: Pick<Service, "name" | "price" | "duration" | "color"> | null
}

type Customer = {
  id: string
  company_id: string
  name: string
  phone: string
  email: string | null
  created_at: string
}

type Staff = {
  id: string
  company_id: string
  name: string
  role: string
  avatar_url: string | null
  specialty: string | null
  bio: string | null
  rating: number
  work_start: string
  work_end: string
  availability: unknown
  created_at: string
}

type CompanySettings = {
  booking_confirmation_mode: string
  bookings_paused: boolean
  pause_reason: string | null
  daily_booking_limit: number | null
  slot_interval: number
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

type Toast = {
  id: number
  type: "success" | "error"
  message: string
}

type BookingForm = {
  customer_name: string
  customer_phone: string
  service_id: string
  booking_date: string
  booking_time: string
  status: string
}

const sidebarItems = [
  { label: "Visão geral", href: "#overview", active: true },
  { label: "Reservas", href: "#reservas" },
  { label: "Clientes", href: "#clientes" },
  { label: "Serviços", href: "#servicos" },
  { label: "Equipe", href: "#equipe" }
]

const statusLabels: Record<string, string> = {
  pending: "Pendente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  completed: "Concluída",
  no_show: "Não compareceu"
}

const statusOptions = [
  { value: "pending", label: "Pendente" },
  { value: "confirmed", label: "Confirmada" },
  { value: "completed", label: "Concluída" },
  { value: "cancelled", label: "Cancelada" },
  { value: "no_show", label: "Não compareceu" }
]

const serviceColors = ["#2563EB", "#16A34A", "#EA580C", "#9333EA", "#0891B2", "#E11D48"]

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

function currency(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value)
}

function shortDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(new Date(`${value}T12:00:00`))
}

function bookingRevenue(booking: Booking) {
  if (booking.status === "cancelled" || booking.status === "no_show") return 0
  return Number(booking.services?.price ?? 0)
}

function emptyBookingForm(serviceId = ""): BookingForm {
  return {
    customer_name: "",
    customer_phone: "",
    service_id: serviceId,
    booking_date: todayIso(),
    booking_time: "09:00",
    status: "confirmed"
  }
}

export function DashboardOverview({ companyName = "AtlasReserve", companySlug }: DashboardOverviewProps) {
  const supabase = createSupabaseBrowserClient()
  const [companyId, setCompanyId] = React.useState<string | null>(null)
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [services, setServices] = React.useState<Service[]>([])
  const [customers, setCustomers] = React.useState<Customer[]>([])
  const [staff, setStaff] = React.useState<Staff[]>([])
  const [settings, setSettings] = React.useState<CompanySettings>({
    booking_confirmation_mode: "automatic",
    bookings_paused: false,
    pause_reason: null,
    daily_booking_limit: null,
    slot_interval: 30
  })
  const [scheduleBlocks, setScheduleBlocks] = React.useState<ScheduleBlock[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [toasts, setToasts] = React.useState<Toast[]>([])
  const [bookingOpen, setBookingOpen] = React.useState(false)
  const [serviceOpen, setServiceOpen] = React.useState(false)
  const [customerOpen, setCustomerOpen] = React.useState(false)
  const [staffOpen, setStaffOpen] = React.useState(false)
  const [blockOpen, setBlockOpen] = React.useState(false)
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  const [editingBooking, setEditingBooking] = React.useState<Booking | null>(null)
  const [bookingForm, setBookingForm] = React.useState<BookingForm>(() => emptyBookingForm())
  const [serviceForm, setServiceForm] = React.useState({ name: "", duration: "60", price: "0", color: serviceColors[0] })
  const [customerForm, setCustomerForm] = React.useState({ name: "", phone: "", email: "" })
  const [staffForm, setStaffForm] = React.useState({
    name: "",
    role: "",
    specialty: "",
    bio: "",
    avatar_url: "",
    work_start: "08:00",
    work_end: "18:00"
  })
  const [settingsForm, setSettingsForm] = React.useState({
    booking_confirmation_mode: "automatic",
    bookings_paused: false,
    pause_reason: "",
    daily_booking_limit: "",
    slot_interval: "30"
  })
  const [blockForm, setBlockForm] = React.useState({
    staff_id: "",
    block_type: "holiday",
    reason: "",
    starts_at: `${todayIso()}T00:00`,
    ends_at: `${todayIso()}T23:59`,
    all_day: true
  })
  const toastTimeoutsRef = React.useRef<number[]>([])

  const showToast = React.useCallback((type: Toast["type"], message: string) => {
    const id = Date.now()
    setToasts((current) => [...current, { id, type, message }])
    const timeout = window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 3200)
    toastTimeoutsRef.current.push(timeout)
  }, [])

  React.useEffect(() => {
    const toastTimeouts = toastTimeoutsRef.current

    return () => {
      toastTimeouts.forEach((timeout) => window.clearTimeout(timeout))
    }
  }, [])

  const loadData = React.useCallback(async () => {
    setError(null)

    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser()

    if (userError || !user) {
      setError("Sua sessão expirou. Entre novamente para carregar o painel.")
      setIsLoading(false)
      return
    }

    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("company_id")
      .eq("id", user.id)
      .single()

    if (profileError || !profile) {
      setError("Não foi possível encontrar a empresa vinculada à sua conta.")
      setIsLoading(false)
      return
    }

    setCompanyId(profile.company_id)

    const [servicesResult, bookingsResult, customersResult, staffResult, settingsResult, blocksResult] = await Promise.all([
      supabase.from("services").select("*").eq("company_id", profile.company_id).order("created_at", { ascending: false }),
      supabase
        .from("bookings")
        .select("*, services(name, price, duration, color)")
        .eq("company_id", profile.company_id)
        .order("booking_date", { ascending: true })
        .order("booking_time", { ascending: true }),
      supabase.from("customers").select("*").eq("company_id", profile.company_id).order("created_at", { ascending: false }),
      supabase.from("staff").select("*").eq("company_id", profile.company_id).order("created_at", { ascending: false }),
      supabase.from("company_settings").select("*").eq("company_id", profile.company_id).maybeSingle(),
      supabase.from("schedule_blocks").select("*").eq("company_id", profile.company_id).order("starts_at", { ascending: true }).limit(8)
    ])

    const requestError =
      servicesResult.error ?? bookingsResult.error ?? customersResult.error ?? staffResult.error ?? settingsResult.error ?? blocksResult.error

    if (requestError) {
      setError(requestError.message)
      setIsLoading(false)
      return
    }

    setServices((servicesResult.data ?? []) as Service[])
    setBookings((bookingsResult.data ?? []) as Booking[])
    setCustomers((customersResult.data ?? []) as Customer[])
    setStaff((staffResult.data ?? []) as Staff[])
    if (settingsResult.data) {
      const nextSettings = settingsResult.data as CompanySettings
      setSettings(nextSettings)
      setSettingsForm({
        booking_confirmation_mode: nextSettings.booking_confirmation_mode,
        bookings_paused: nextSettings.bookings_paused,
        pause_reason: nextSettings.pause_reason ?? "",
        daily_booking_limit: nextSettings.daily_booking_limit ? String(nextSettings.daily_booking_limit) : "",
        slot_interval: String(nextSettings.slot_interval)
      })
    }
    setScheduleBlocks((blocksResult.data ?? []) as ScheduleBlock[])
    setIsLoading(false)
  }, [supabase])

  React.useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadData()
    }, 0)

    return () => window.clearTimeout(timeout)
  }, [loadData])

  React.useEffect(() => {
    if (!companyId) return

    const channel = supabase
      .channel(`dashboard-${companyId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "bookings", filter: `company_id=eq.${companyId}` }, () => {
        void loadData()
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "services", filter: `company_id=eq.${companyId}` }, () => {
        void loadData()
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "customers", filter: `company_id=eq.${companyId}` }, () => {
        void loadData()
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "staff", filter: `company_id=eq.${companyId}` }, () => {
        void loadData()
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "company_settings", filter: `company_id=eq.${companyId}` }, () => {
        void loadData()
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "schedule_blocks", filter: `company_id=eq.${companyId}` }, () => {
        void loadData()
      })
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [companyId, loadData, supabase])

  const metrics = React.useMemo(() => {
    const today = todayIso()
    const activeBookings = bookings.filter((booking) => booking.status !== "cancelled" && booking.status !== "no_show")
    const todayBookings = activeBookings.filter((booking) => booking.booking_date === today)
    const revenue = activeBookings.reduce((sum, booking) => sum + bookingRevenue(booking), 0)
    const bookedMinutes = todayBookings.reduce((sum, booking) => sum + Number(booking.services?.duration ?? 60), 0)
    const capacityMinutes = Math.max(staff.length || 1, services.length || 1) * 10 * 60
    const occupancy = Math.min(100, Math.round((bookedMinutes / capacityMinutes) * 100))

    return {
      totalBookings: bookings.length,
      todayBookings: todayBookings.length,
      revenue,
      occupancy
    }
  }, [bookings, services.length, staff.length])

  const upcomingBookings = React.useMemo(() => {
    const nowDate = todayIso()
    return bookings
      .filter((booking) => booking.status !== "cancelled" && booking.booking_date >= nowDate)
      .slice(0, 6)
  }, [bookings])

  const chartData = React.useMemo(() => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - index))
      return date.toISOString().slice(0, 10)
    })

    const rows = days.map((day) => {
      const dayBookings = bookings.filter((booking) => booking.booking_date === day)
      return {
        day,
        count: dayBookings.length,
        revenue: dayBookings.reduce((sum, booking) => sum + bookingRevenue(booking), 0)
      }
    })

    const maxCount = Math.max(1, ...rows.map((row) => row.count))
    const maxRevenue = Math.max(1, ...rows.map((row) => row.revenue))

    return rows.map((row) => ({
      ...row,
      countHeight: Math.max(8, (row.count / maxCount) * 100),
      revenueHeight: Math.max(8, (row.revenue / maxRevenue) * 100)
    }))
  }, [bookings])

  function openCreateBooking() {
    setEditingBooking(null)
    setBookingForm(emptyBookingForm(services[0]?.id ?? ""))
    setBookingOpen(true)
  }

  function openEditBooking(booking: Booking) {
    setEditingBooking(booking)
    setBookingForm({
      customer_name: booking.customer_name,
      customer_phone: booking.customer_phone,
      service_id: booking.service_id,
      booking_date: booking.booking_date,
      booking_time: booking.booking_time.slice(0, 5),
      status: booking.status
    })
    setBookingOpen(true)
  }

  async function saveBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!companyId) return

    setIsSaving(true)
    const optimisticId = editingBooking?.id ?? `temp-${Date.now()}`
    const optimisticBooking: Booking = {
      id: optimisticId,
      company_id: companyId,
      ...bookingForm,
      created_at: editingBooking?.created_at ?? new Date().toISOString(),
      services: services.find((service) => service.id === bookingForm.service_id) ?? null
    }

    setBookings((current) =>
      editingBooking
        ? current.map((booking) => (booking.id === editingBooking.id ? optimisticBooking : booking))
        : [...current, optimisticBooking].sort((a, b) => `${a.booking_date}${a.booking_time}`.localeCompare(`${b.booking_date}${b.booking_time}`))
    )

    const payload = {
      company_id: companyId,
      service_id: bookingForm.service_id,
      customer_name: bookingForm.customer_name,
      customer_phone: bookingForm.customer_phone,
      booking_date: bookingForm.booking_date,
      booking_time: bookingForm.booking_time,
      status: bookingForm.status
    }

    const result = editingBooking
      ? await updateBookingAction(editingBooking.id, payload)
      : await createBookingAction(payload)

    if (result.error) {
      showToast("error", result.error)
      await loadData()
    } else {
      showToast("success", editingBooking ? "Reserva atualizada." : "Reserva criada.")
      setBookingOpen(false)
      await loadData()
    }

    setIsSaving(false)
  }

  async function deleteBooking(booking: Booking) {
    const confirmed = window.confirm(`Excluir a reserva de ${booking.customer_name}?`)

    if (!confirmed) {
      return
    }

    const previous = bookings
    setBookings((current) => current.filter((item) => item.id !== booking.id))

    const { error: deleteError } = await deleteBookingAction(booking.id)

    if (deleteError) {
      setBookings(previous)
      showToast("error", deleteError)
      return
    }

    showToast("success", "Reserva excluída.")
  }

  async function handleLogout() {
    setIsSaving(true)
    const { error: logoutError } = await supabase.auth.signOut()

    if (logoutError) {
      showToast("error", logoutError.message)
      setIsSaving(false)
      return
    }

    window.location.href = "/entrar"
  }

  async function createService(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!companyId) return

    setIsSaving(true)
    const optimisticService: Service = {
      id: `temp-${Date.now()}`,
      company_id: companyId,
      name: serviceForm.name,
      duration: Number(serviceForm.duration),
      price: Number(serviceForm.price),
      color: serviceForm.color,
      created_at: new Date().toISOString()
    }

    setServices((current) => [optimisticService, ...current])

    const { error: insertError } = await createServiceAction({
      name: serviceForm.name,
      duration: Number(serviceForm.duration),
      price: Number(serviceForm.price),
      color: serviceForm.color
    })

    if (insertError) {
      showToast("error", insertError)
      await loadData()
    } else {
      showToast("success", "Serviço criado.")
      setServiceOpen(false)
      setServiceForm({ name: "", duration: "60", price: "0", color: serviceColors[0] })
      await loadData()
    }

    setIsSaving(false)
  }

  async function createCustomer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!companyId) return

    setIsSaving(true)
    const optimisticCustomer: Customer = {
      id: `temp-${Date.now()}`,
      company_id: companyId,
      name: customerForm.name,
      phone: customerForm.phone,
      email: customerForm.email || null,
      created_at: new Date().toISOString()
    }

    setCustomers((current) => [optimisticCustomer, ...current])

    const { error: insertError } = await createCustomerAction({
      name: customerForm.name,
      phone: customerForm.phone,
      email: customerForm.email || null
    })

    if (insertError) {
      showToast("error", insertError)
      await loadData()
    } else {
      showToast("success", "Cliente criado.")
      setCustomerOpen(false)
      setCustomerForm({ name: "", phone: "", email: "" })
      await loadData()
    }

    setIsSaving(false)
  }

  async function createStaff(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!companyId) return

    setIsSaving(true)
    const optimisticStaff: Staff = {
      id: `temp-${Date.now()}`,
      company_id: companyId,
      name: staffForm.name,
      role: staffForm.role,
      avatar_url: staffForm.avatar_url || null,
      specialty: staffForm.specialty || staffForm.role,
      bio: staffForm.bio || null,
      rating: 4.9,
      work_start: staffForm.work_start,
      work_end: staffForm.work_end,
      availability: {},
      created_at: new Date().toISOString()
    }

    setStaff((current) => [optimisticStaff, ...current])

    const { error: insertError } = await createStaffAction({
      name: staffForm.name,
      role: staffForm.role,
      specialty: staffForm.specialty,
      bio: staffForm.bio,
      avatar_url: staffForm.avatar_url,
      work_start: staffForm.work_start,
      work_end: staffForm.work_end
    })

    if (insertError) {
      showToast("error", insertError)
      await loadData()
    } else {
      showToast("success", "Membro da equipe criado.")
      setStaffOpen(false)
      setStaffForm({ name: "", role: "", specialty: "", bio: "", avatar_url: "", work_start: "08:00", work_end: "18:00" })
      await loadData()
    }

    setIsSaving(false)
  }

  async function saveOperationSettings() {
    setIsSaving(true)

    const { error: settingsError } = await updateOperationSettingsAction({
      booking_confirmation_mode: settingsForm.booking_confirmation_mode,
      bookings_paused: settingsForm.bookings_paused,
      pause_reason: settingsForm.pause_reason,
      daily_booking_limit: settingsForm.daily_booking_limit ? Number(settingsForm.daily_booking_limit) : null,
      slot_interval: Number(settingsForm.slot_interval)
    })

    if (settingsError) {
      showToast("error", settingsError)
    } else {
      showToast("success", "Configurações da agenda atualizadas.")
      await loadData()
    }

    setIsSaving(false)
  }

  async function createScheduleBlock(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSaving(true)

    const { error: blockError } = await createScheduleBlockAction({
      staff_id: blockForm.staff_id || null,
      block_type: blockForm.block_type,
      reason: blockForm.reason,
      starts_at: new Date(blockForm.starts_at).toISOString(),
      ends_at: new Date(blockForm.ends_at).toISOString(),
      all_day: blockForm.all_day
    })

    if (blockError) {
      showToast("error", blockError)
    } else {
      showToast("success", "Bloqueio criado na agenda.")
      setBlockOpen(false)
      setBlockForm({
        staff_id: "",
        block_type: "holiday",
        reason: "",
        starts_at: `${todayIso()}T00:00`,
        ends_at: `${todayIso()}T23:59`,
        all_day: true
      })
      await loadData()
    }

    setIsSaving(false)
  }

  async function deleteScheduleBlock(id: string) {
    const { error: deleteError } = await deleteScheduleBlockAction(id)

    if (deleteError) {
      showToast("error", deleteError)
      return
    }

    showToast("success", "Bloqueio removido.")
    await loadData()
  }

  return (
    <div className="page-shell py-4 sm:py-6 lg:py-8">
      <div className="fixed inset-x-3 top-3 z-50 space-y-2 sm:inset-x-auto sm:right-4 sm:top-4" aria-live="polite" aria-atomic="true">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border bg-card px-4 py-3 text-sm shadow-premium sm:min-w-[18rem]",
                toast.type === "success" ? "border-emerald-200 text-emerald-700" : "border-rose-200 text-rose-700"
              )}
            >
              {toast.type === "success" ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              {toast.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {sidebarOpen ? (
          <motion.div className="fixed inset-0 z-40 md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button
              type="button"
              aria-label="Fechar navegação"
              className="absolute inset-0 bg-slate-950/35"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.div
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute inset-y-0 left-0 w-[min(86vw,20rem)] p-3"
            >
              <Sidebar
                title={companyName}
                description="Operação em tempo real"
                items={sidebarItems}
                footerLabel="Configurações"
                onNavigate={() => setSidebarOpen(false)}
              />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="mx-auto grid max-w-[90rem] gap-4 md:grid-cols-[5rem_minmax(0,1fr)] lg:grid-cols-[15rem_minmax(0,1fr)] xl:gap-6">
        <div className="hidden md:block lg:hidden">
          <div className="sticky top-4 h-[calc(100dvh-2rem)]">
            <Sidebar title={companyName} description="Operacao em tempo real" items={sidebarItems} footerLabel="Configuracoes" compact />
          </div>
        </div>

        <div className="sticky top-6 hidden h-[calc(100dvh-3rem)] lg:block">
          <Sidebar title={companyName} description="Operação em tempo real" items={sidebarItems} footerLabel="Configurações" />
        </div>

        <main className="min-w-0 space-y-4 sm:space-y-5 lg:space-y-6" id="overview">
          <div className="flex items-start gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="shrink-0 md:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir navegacao"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="min-w-0 flex-1">
          <SectionTitle
            kicker="Painel"
            title={`Visão operacional de ${companyName}`}
            description="Reservas, receita, clientes, serviços e equipe conectados aos dados reais do Supabase."
          />

            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-soft sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 text-sm leading-6 text-muted-foreground">
              {companySlug ? `Agenda pública: /${companySlug}` : "Sessão ativa com dados isolados por empresa."}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
              {companySlug ? (
                <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
                  <a href={`/${companySlug}`} target="_blank" rel="noreferrer">
                    Abrir agenda
                  </a>
                </Button>
              ) : null}
              <Button type="button" variant="outline" size="sm" className="w-full sm:w-auto" onClick={handleLogout} disabled={isSaving}>
                <LogOut className="h-4 w-4" />
                Sair
              </Button>
            </div>
          </div>

          <Card id="agenda">
            <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <Badge variant="secondary">Operação</Badge>
                <CardTitle className="mt-3 text-xl">Controle inteligente da agenda</CardTitle>
                <CardDescription>
                  {settings.bookings_paused
                    ? "Agenda pausada para novas reservas públicas."
                    : "Pausas, aprovação manual, limite diário e bloqueios especiais."}
                </CardDescription>
              </div>
              <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => setBlockOpen(true)}>
                <Plus className="h-4 w-4" />
                Bloquear período
              </Button>
            </CardHeader>
            <CardContent className="grid gap-4 p-4 sm:p-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
              <div className="grid gap-3 rounded-2xl border border-border bg-muted/20 p-4">
                <label className="flex items-center justify-between gap-4 text-sm font-medium text-foreground">
                  Agenda pausada
                  <input
                    type="checkbox"
                    checked={settingsForm.bookings_paused}
                    onChange={(event) => setSettingsForm((form) => ({ ...form, bookings_paused: event.target.checked }))}
                    className="h-4 w-4"
                  />
                </label>
                <Select
                  value={settingsForm.booking_confirmation_mode}
                  onChange={(event) => setSettingsForm((form) => ({ ...form, booking_confirmation_mode: event.target.value }))}
                >
                  <option value="automatic">Confirmação automática</option>
                  <option value="manual">Aprovação manual</option>
                </Select>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    type="number"
                    min={1}
                    placeholder="Limite diário"
                    value={settingsForm.daily_booking_limit}
                    onChange={(event) => setSettingsForm((form) => ({ ...form, daily_booking_limit: event.target.value }))}
                  />
                  <Select
                    value={settingsForm.slot_interval}
                    onChange={(event) => setSettingsForm((form) => ({ ...form, slot_interval: event.target.value }))}
                  >
                    <option value="15">Slots de 15 min</option>
                    <option value="30">Slots de 30 min</option>
                    <option value="45">Slots de 45 min</option>
                    <option value="60">Slots de 60 min</option>
                  </Select>
                </div>
                <Input
                  placeholder="Motivo da pausa"
                  value={settingsForm.pause_reason}
                  onChange={(event) => setSettingsForm((form) => ({ ...form, pause_reason: event.target.value }))}
                />
                <Button type="button" onClick={() => void saveOperationSettings()} disabled={isSaving}>
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Salvar operação
                </Button>
              </div>

              <div className="space-y-3">
                {scheduleBlocks.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-5 text-sm text-muted-foreground">
                    Nenhum feriado, pausa ou fechamento temporário cadastrado.
                  </div>
                ) : (
                  scheduleBlocks.map((block) => (
                    <div key={block.id} className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-background px-4 py-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-foreground">{block.reason}</div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          {new Date(block.starts_at).toLocaleDateString("pt-BR")} · {block.block_type}
                        </div>
                      </div>
                      <Button type="button" variant="outline" size="icon-sm" onClick={() => void deleteScheduleBlock(block.id)} aria-label="Remover bloqueio">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {error ? (
            <Card className="border-destructive/30 bg-destructive/5">
              <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-destructive">{error}</p>
                <Button type="button" variant="outline" onClick={() => void loadData()}>
                  <RefreshCw className="h-4 w-4" />
                  Tentar novamente
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {isLoading ? (
            <LoadingDashboard />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <DashboardWidget title="Total de reservas" value={String(metrics.totalBookings)} description="Histórico completo da empresa" tone="neutral" />
                <DashboardWidget title="Reservas de hoje" value={String(metrics.todayBookings)} description="Agenda ativa para hoje" tone="positive" />
                <DashboardWidget title="Faturamento" value={currency(metrics.revenue)} description="Reservas não canceladas" tone="positive" />
                <DashboardWidget title="Taxa de ocupação" value={`${metrics.occupancy}%`} description="Baseada na capacidade do dia" tone="neutral" />
              </div>

              <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(22rem,0.85fr)]">
                <Card id="reservas" className="overflow-hidden">
                  <CardHeader className="flex flex-col gap-4 border-b border-border bg-muted/25 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <Badge variant="secondary">Reservas</Badge>
                      <CardTitle className="mt-3 text-xl">Próximas reservas</CardTitle>
                      <CardDescription>Crie, edite, exclua e acompanhe a agenda em tempo real.</CardDescription>
                    </div>
                    <Button type="button" className="w-full sm:w-auto" onClick={openCreateBooking} disabled={services.length === 0}>
                      <Plus className="h-4 w-4" />
                      Nova reserva
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-3 p-5">
                    {services.length === 0 ? (
                      <EmptyState title="Crie um serviço primeiro" description="Reservas precisam estar ligadas a um serviço para calcular duração e faturamento." action="Criar serviço" onAction={() => setServiceOpen(true)} />
                    ) : upcomingBookings.length === 0 ? (
                      <EmptyState title="Nenhuma reserva encontrada" description="Assim que a primeira reserva for criada, ela aparecerá nesta lista." action="Criar reserva" onAction={openCreateBooking} />
                    ) : (
                      upcomingBookings.map((booking) => (
                        <motion.div
                          key={booking.id}
                          layout
                          className="grid min-w-0 gap-3 rounded-xl border border-border bg-background p-4 sm:grid-cols-[minmax(0,1fr)_auto]"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="font-medium text-foreground">{booking.customer_name}</div>
                              <Badge variant="secondary">{statusLabels[booking.status] ?? booking.status}</Badge>
                            </div>
                            <div className="mt-1 text-sm text-muted-foreground">
                              {booking.services?.name ?? "Serviço removido"} · {shortDate(booking.booking_date)} às {booking.booking_time.slice(0, 5)} · {booking.customer_phone}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 sm:justify-end">
                            <Button type="button" variant="outline" size="icon-sm" onClick={() => openEditBooking(booking)} aria-label="Editar reserva">
                              <Edit3 className="h-4 w-4" />
                            </Button>
                            <Button type="button" variant="outline" size="icon-sm" onClick={() => void deleteBooking(booking)} aria-label="Excluir reserva">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <Badge variant="secondary">Gráficos</Badge>
                    <CardTitle className="text-xl">Últimos 7 dias</CardTitle>
                    <CardDescription>Barras azuis representam reservas; verdes representam faturamento.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex h-64 min-w-0 items-end gap-2 overflow-hidden rounded-xl border border-border bg-muted/25 p-3 sm:gap-3 sm:p-4">
                      {chartData.map((row) => (
                        <div key={row.day} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                          <div className="flex h-44 w-full items-end justify-center gap-1">
                            <motion.div className="w-3 rounded-t bg-primary" initial={{ height: 0 }} animate={{ height: `${row.countHeight}%` }} />
                            <motion.div className="w-3 rounded-t bg-emerald-500" initial={{ height: 0 }} animate={{ height: `${row.revenueHeight}%` }} />
                          </div>
                          <div className="text-xs text-muted-foreground">{shortDate(row.day)}</div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
                <CrudCard id="servicos" title="Serviços" description="Catálogo usado em reservas e faturamento." icon={LineChart} action="Criar serviço" onAction={() => setServiceOpen(true)}>
                  {services.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum serviço criado.</p> : services.slice(0, 5).map((service) => (
                    <ListRow key={service.id} title={service.name} detail={`${service.duration} min · ${currency(Number(service.price))}`} marker={service.color ?? serviceColors[0]} />
                  ))}
                </CrudCard>

                <CrudCard id="clientes" title="Clientes recentes" description="Base de contatos criada no Supabase." icon={Users} action="Criar cliente" onAction={() => setCustomerOpen(true)}>
                  {customers.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum cliente criado.</p> : customers.slice(0, 5).map((customer) => (
                    <ListRow key={customer.id} title={customer.name} detail={`${customer.phone}${customer.email ? ` · ${customer.email}` : ""}`} />
                  ))}
                </CrudCard>

                <CrudCard id="equipe" title="Equipe" description="Profissionais e funções da operação." icon={UserPlus} action="Criar membro" onAction={() => setStaffOpen(true)}>
                  {staff.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum membro criado.</p> : staff.slice(0, 5).map((member) => (
                    <ListRow key={member.id} title={member.name} detail={`${member.specialty ?? member.role} · ${member.work_start.slice(0, 5)}-${member.work_end.slice(0, 5)}`} />
                  ))}
                </CrudCard>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <MiniStat icon={CalendarCheck} label="Reservas" value={String(bookings.length)} />
                <MiniStat icon={CreditCard} label="Receita" value={currency(metrics.revenue)} />
                <MiniStat icon={Users} label="Clientes" value={String(customers.length)} />
                <MiniStat icon={Clock3} label="Serviços ativos" value={String(services.length)} />
              </div>
            </>
          )}
        </main>
      </div>

      <BookingDialog
        open={bookingOpen}
        setOpen={setBookingOpen}
        form={bookingForm}
        setForm={setBookingForm}
        services={services}
        isSaving={isSaving}
        isEditing={Boolean(editingBooking)}
        onSubmit={saveBooking}
      />

      <Dialog open={serviceOpen} onOpenChange={setServiceOpen}>
        <DialogContent>
          <form onSubmit={createService}>
            <DialogHeader>
              <div>
                <Badge variant="secondary">Serviço</Badge>
                <DialogTitle className="mt-3">Criar serviço</DialogTitle>
                <DialogDescription>Defina nome, duração, preço e cor operacional.</DialogDescription>
              </div>
              <DialogClose />
            </DialogHeader>
            <DialogBody className="grid gap-4">
              <Input required placeholder="Nome do serviço" value={serviceForm.name} onChange={(event) => setServiceForm((form) => ({ ...form, name: event.target.value }))} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input required min={1} type="number" placeholder="Duração em minutos" value={serviceForm.duration} onChange={(event) => setServiceForm((form) => ({ ...form, duration: event.target.value }))} />
                <Input required min={0} step="0.01" type="number" placeholder="Preço" value={serviceForm.price} onChange={(event) => setServiceForm((form) => ({ ...form, price: event.target.value }))} />
              </div>
              <div className="flex flex-wrap gap-2">
                {serviceColors.map((color) => (
                  <button key={color} type="button" aria-label={`Selecionar cor ${color}`} onClick={() => setServiceForm((form) => ({ ...form, color }))} className={cn("h-8 w-8 rounded-full border-2", serviceForm.color === color ? "border-foreground" : "border-transparent")} style={{ backgroundColor: color }} />
                ))}
              </div>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setServiceOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={isSaving}>{isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Salvar serviço</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <SimpleCreateDialog
        open={customerOpen}
        setOpen={setCustomerOpen}
        badge="Cliente"
        title="Criar cliente"
        description="Cadastre um contato para reutilizar na operação."
        onSubmit={createCustomer}
        isSaving={isSaving}
      >
        <Input required placeholder="Nome" value={customerForm.name} onChange={(event) => setCustomerForm((form) => ({ ...form, name: event.target.value }))} />
        <Input required placeholder="Telefone" value={customerForm.phone} onChange={(event) => setCustomerForm((form) => ({ ...form, phone: event.target.value }))} />
        <Input type="email" placeholder="E-mail opcional" value={customerForm.email} onChange={(event) => setCustomerForm((form) => ({ ...form, email: event.target.value }))} />
      </SimpleCreateDialog>

      <SimpleCreateDialog
        open={staffOpen}
        setOpen={setStaffOpen}
        badge="Equipe"
        title="Criar membro da equipe"
        description="Adicione profissionais e funções internas."
        onSubmit={createStaff}
        isSaving={isSaving}
      >
        <Input required placeholder="Nome" value={staffForm.name} onChange={(event) => setStaffForm((form) => ({ ...form, name: event.target.value }))} />
        <Input required placeholder="Função" value={staffForm.role} onChange={(event) => setStaffForm((form) => ({ ...form, role: event.target.value }))} />
        <Input placeholder="Especialidade" value={staffForm.specialty} onChange={(event) => setStaffForm((form) => ({ ...form, specialty: event.target.value }))} />
        <Input placeholder="URL da foto" value={staffForm.avatar_url} onChange={(event) => setStaffForm((form) => ({ ...form, avatar_url: event.target.value }))} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input type="time" value={staffForm.work_start} onChange={(event) => setStaffForm((form) => ({ ...form, work_start: event.target.value }))} />
          <Input type="time" value={staffForm.work_end} onChange={(event) => setStaffForm((form) => ({ ...form, work_end: event.target.value }))} />
        </div>
        <textarea
          className="field min-h-24 resize-none py-3"
          placeholder="Bio opcional"
          value={staffForm.bio}
          onChange={(event) => setStaffForm((form) => ({ ...form, bio: event.target.value }))}
        />
      </SimpleCreateDialog>

      <Dialog open={blockOpen} onOpenChange={setBlockOpen}>
        <DialogContent>
          <form onSubmit={createScheduleBlock}>
            <DialogHeader>
              <div>
                <Badge variant="secondary">Bloqueio</Badge>
                <DialogTitle className="mt-3">Bloquear agenda</DialogTitle>
                <DialogDescription>Feriado, luto, manutenção, férias ou pausa operacional.</DialogDescription>
              </div>
              <DialogClose />
            </DialogHeader>
            <DialogBody className="grid gap-4">
              <Select value={blockForm.block_type} onChange={(event) => setBlockForm((form) => ({ ...form, block_type: event.target.value }))}>
                <option value="holiday">Feriado</option>
                <option value="closure">Fechamento excepcional</option>
                <option value="vacation">Férias</option>
                <option value="mourning">Luto</option>
                <option value="maintenance">Manutenção</option>
                <option value="private_event">Evento privado</option>
                <option value="pause">Pausa temporária</option>
                <option value="unavailable">Indisponível</option>
              </Select>
              <Select value={blockForm.staff_id} onChange={(event) => setBlockForm((form) => ({ ...form, staff_id: event.target.value }))}>
                <option value="">Toda a empresa</option>
                {staff.map((member) => (
                  <option key={member.id} value={member.id}>{member.name}</option>
                ))}
              </Select>
              <Input required placeholder="Motivo" value={blockForm.reason} onChange={(event) => setBlockForm((form) => ({ ...form, reason: event.target.value }))} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input type="datetime-local" value={blockForm.starts_at} onChange={(event) => setBlockForm((form) => ({ ...form, starts_at: event.target.value }))} />
                <Input type="datetime-local" value={blockForm.ends_at} onChange={(event) => setBlockForm((form) => ({ ...form, ends_at: event.target.value }))} />
              </div>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setBlockOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={isSaving}>{isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Criar bloqueio</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function BookingDialog({
  open,
  setOpen,
  form,
  setForm,
  services,
  isSaving,
  isEditing,
  onSubmit
}: {
  open: boolean
  setOpen: (open: boolean) => void
  form: BookingForm
  setForm: React.Dispatch<React.SetStateAction<BookingForm>>
  services: Service[]
  isSaving: boolean
  isEditing: boolean
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <form onSubmit={onSubmit}>
          <DialogHeader>
            <div>
              <Badge variant="secondary">Reserva</Badge>
              <DialogTitle className="mt-3">{isEditing ? "Editar reserva" : "Criar reserva"}</DialogTitle>
              <DialogDescription>Dados salvos direto no Supabase com atualização otimista.</DialogDescription>
            </div>
            <DialogClose />
          </DialogHeader>
          <DialogBody className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input required placeholder="Cliente" value={form.customer_name} onChange={(event) => setForm((current) => ({ ...current, customer_name: event.target.value }))} />
              <Input required placeholder="Telefone" value={form.customer_phone} onChange={(event) => setForm((current) => ({ ...current, customer_phone: event.target.value }))} />
            </div>
            <Select required value={form.service_id} onChange={(event) => setForm((current) => ({ ...current, service_id: event.target.value }))}>
              <option value="" disabled>Selecione um serviço</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>{service.name}</option>
              ))}
            </Select>
            <div className="grid gap-4 sm:grid-cols-3">
              <Input required type="date" value={form.booking_date} onChange={(event) => setForm((current) => ({ ...current, booking_date: event.target.value }))} />
              <Input required type="time" value={form.booking_time} onChange={(event) => setForm((current) => ({ ...current, booking_time: event.target.value }))} />
              <Select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}>
                {statusOptions.map((status) => (
                  <option key={status.value} value={status.value}>{status.label}</option>
                ))}
              </Select>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit" disabled={isSaving || services.length === 0}>{isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Salvar reserva</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function SimpleCreateDialog({
  open,
  setOpen,
  badge,
  title,
  description,
  children,
  isSaving,
  onSubmit
}: {
  open: boolean
  setOpen: (open: boolean) => void
  badge: string
  title: string
  description: string
  children: React.ReactNode
  isSaving: boolean
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <form onSubmit={onSubmit}>
          <DialogHeader>
            <div>
              <Badge variant="secondary">{badge}</Badge>
              <DialogTitle className="mt-3">{title}</DialogTitle>
              <DialogDescription>{description}</DialogDescription>
            </div>
            <DialogClose />
          </DialogHeader>
          <DialogBody className="grid gap-4">{children}</DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit" disabled={isSaving}>{isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Salvar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function LoadingDashboard() {
  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="space-y-4 p-5">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="h-8 w-28 animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="flex h-72 items-center justify-center gap-3 p-6 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Carregando dados reais do painel...
        </CardContent>
      </Card>
    </div>
  )
}

function EmptyState({ title, description, action, onAction }: { title: string; description: string; action: string; onAction: () => void }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-muted/30 p-5 text-center sm:p-6">
      <div className="font-medium text-foreground">{title}</div>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
      <Button type="button" className="mt-4 w-full sm:w-auto" onClick={onAction}>
        <Plus className="h-4 w-4" />
        {action}
      </Button>
    </div>
  )
}

function CrudCard({
  id,
  title,
  description,
  icon: Icon,
  action,
  onAction,
  children
}: {
  id: string
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  action: string
  onAction: () => void
  children: React.ReactNode
}) {
  return (
    <Card id={id} className="min-w-0">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Icon className="h-4 w-4 text-primary" />
          <CardTitle className="mt-3 text-xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <Button type="button" variant="outline" size="sm" className="w-full sm:w-auto" onClick={onAction}>
          <Plus className="h-4 w-4" />
          {action}
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">{children}</CardContent>
    </Card>
  )
}

function ListRow({ title, detail, marker }: { title: string; detail: string; marker?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl bg-muted/50 px-3 py-3">
      <span className="h-2.5 w-2.5 rounded-full bg-primary" style={marker ? { backgroundColor: marker } : undefined} />
      <div className="min-w-0">
        <div className="truncate text-sm font-medium text-foreground">{title}</div>
        <div className="truncate text-xs text-muted-foreground">{detail}</div>
      </div>
    </div>
  )
}

function MiniStat({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <Card className="surface-muted min-w-0">
      <CardContent className="p-4 sm:p-5 xl:p-4">
        <Icon className="h-4 w-4 text-primary" />
        <div className="mt-4 text-xs text-muted-foreground">{label}</div>
        <div className="mt-1 text-lg font-semibold text-foreground">{value}</div>
      </CardContent>
    </Card>
  )
}
