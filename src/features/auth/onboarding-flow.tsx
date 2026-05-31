"use client"

import * as React from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronLeft,
  Chrome,
  Dumbbell,
  FileUp,
  MapPinned,
  Scissors,
  Sparkles,
  Stethoscope,
  Store
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"

const businessTypes = [
  { id: "arena", label: "Arena esportiva", icon: MapPinned },
  { id: "barbearia", label: "Barbearia", icon: Scissors },
  { id: "salao", label: "Salão de beleza", icon: Sparkles },
  { id: "clinica", label: "Clínica", icon: Stethoscope },
  { id: "studio", label: "Studio", icon: Building2 },
  { id: "academia", label: "Academia", icon: Dumbbell },
  { id: "coworking", label: "Coworking", icon: Briefcase }
] as const

type BusinessType = (typeof businessTypes)[number]["id"]

const servicesByType: Record<BusinessType, string[]> = {
  arena: ["Quadra 1", "Quadra 2", "Aula particular"],
  barbearia: ["Corte", "Barba", "Corte + barba"],
  salao: ["Escova", "Unha", "Progressiva"],
  clinica: ["Consulta", "Retorno", "Avaliação"],
  studio: ["Aula experimental", "Sessão personal", "Aula em grupo"],
  academia: ["Treino livre", "Aula coletiva", "Avaliação física"],
  coworking: ["Mesa diária", "Sala de reunião", "Sala privada"]
}

const serviceDefaultsByType: Record<
  BusinessType,
  Record<string, { duration: number; price: number }>
> = {
  arena: {
    "Quadra 1": { duration: 60, price: 120 },
    "Quadra 2": { duration: 60, price: 120 },
    "Aula particular": { duration: 45, price: 80 }
  },
  barbearia: {
    Corte: { duration: 45, price: 40 },
    Barba: { duration: 30, price: 30 },
    "Corte + barba": { duration: 60, price: 65 }
  },
  salao: {
    Escova: { duration: 45, price: 55 },
    Unha: { duration: 60, price: 35 },
    Progressiva: { duration: 120, price: 180 }
  },
  clinica: {
    Consulta: { duration: 30, price: 0 },
    Retorno: { duration: 20, price: 0 },
    Avaliação: { duration: 40, price: 0 }
  },
  studio: {
    "Aula experimental": { duration: 45, price: 0 },
    "Sessão personal": { duration: 60, price: 90 },
    "Aula em grupo": { duration: 60, price: 35 }
  },
  academia: {
    "Treino livre": { duration: 60, price: 0 },
    "Aula coletiva": { duration: 60, price: 35 },
    "Avaliação física": { duration: 45, price: 50 }
  },
  coworking: {
    "Mesa diária": { duration: 480, price: 80 },
    "Sala de reunião": { duration: 60, price: 60 },
    "Sala privada": { duration: 480, price: 180 }
  }
}

const stepLabels = ["Tipo de negócio", "Configuração", "Serviços iniciais", "Tudo pronto"]

const panelMotion = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 }
}

function getDefaultServices(type: BusinessType) {
  return servicesByType[type]
}

export function OnboardingFlow() {
  const supabase = createSupabaseBrowserClient()
  const [step, setStep] = React.useState(1)
  const [businessType, setBusinessType] = React.useState<BusinessType>("arena")
  const [companyName, setCompanyName] = React.useState("")
  const [whatsapp, setWhatsapp] = React.useState("")
  const [address, setAddress] = React.useState("")
  const [hours, setHours] = React.useState("")
  const [logoName, setLogoName] = React.useState("Nenhum arquivo selecionado")
  const [bannerName, setBannerName] = React.useState("Nenhum arquivo selecionado")
  const [logoFile, setLogoFile] = React.useState<File | null>(null)
  const [bannerFile, setBannerFile] = React.useState<File | null>(null)
  const [primaryColor, setPrimaryColor] = React.useState("#2563EB")
  const [secondaryColor, setSecondaryColor] = React.useState("#EFF6FF")
  const [selectedServices, setSelectedServices] = React.useState<string[]>(getDefaultServices("arena"))
  const [isSaving, setIsSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const bannerInputRef = React.useRef<HTMLInputElement>(null)

  const currentServices = servicesByType[businessType]
  const progress = ((step - 1) / 3) * 100

  function handleBusinessType(type: BusinessType) {
    setBusinessType(type)
    setSelectedServices(getDefaultServices(type))
  }

  function toggleService(service: string) {
    setSelectedServices((current) =>
      current.includes(service) ? current.filter((item) => item !== service) : [...current, service]
    )
  }

  async function getCompanyId() {
    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser()

    if (authError || !user) {
      throw new Error("Sua sessão expirou. Entre novamente para continuar.")
    }

    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("company_id")
      .eq("id", user.id)
      .single()

    if (profileError || !profile) {
      throw new Error("Não foi possível carregar a empresa da conta.")
    }

    return profile.company_id
  }

  async function persistStepData(nextStep: number) {
    setIsSaving(true)
    setError(null)

    try {
      if (step === 2) {
        if (!companyName.trim()) {
          throw new Error("Informe o nome da empresa para continuar.")
        }

        const companyId = await getCompanyId()
        const companyUpdate: {
          name: string
          whatsapp: string | null
          address: string | null
          business_type: BusinessType
          primary_color: string
          secondary_color: string
          logo_url?: string
          banner_url?: string
        } = {
          name: companyName.trim(),
          whatsapp: whatsapp || null,
          address: address || null,
          business_type: businessType,
          primary_color: primaryColor,
          secondary_color: secondaryColor
        }

        if (logoFile) {
          const path = `${companyId}/logo-${Date.now()}-${logoFile.name}`
          const { error: uploadError } = await supabase.storage.from("company-assets").upload(path, logoFile, {
            upsert: true
          })

          if (uploadError) {
            throw uploadError
          }

          companyUpdate.logo_url = supabase.storage.from("company-assets").getPublicUrl(path).data.publicUrl
        }

        if (bannerFile) {
          const path = `${companyId}/banner-${Date.now()}-${bannerFile.name}`
          const { error: uploadError } = await supabase.storage.from("company-assets").upload(path, bannerFile, {
            upsert: true
          })

          if (uploadError) {
            throw uploadError
          }

          companyUpdate.banner_url = supabase.storage.from("company-assets").getPublicUrl(path).data.publicUrl
        }

        const { error: companyError } = await supabase
          .from("companies")
          .update(companyUpdate)
          .eq("id", companyId)

        if (companyError) {
          throw companyError
        }
      }

      if (step === 3) {
        if (selectedServices.length === 0) {
          throw new Error("Selecione pelo menos um serviço inicial.")
        }

        const companyId = await getCompanyId()

        const rows = selectedServices.map((service) => {
          const defaults = serviceDefaultsByType[businessType][service]

          return {
            company_id: companyId,
            name: service,
            duration: defaults.duration,
            price: defaults.price,
            color: "#2563EB"
          }
        })

        const { error: deleteError } = await supabase.from("services").delete().eq("company_id", companyId)

        if (deleteError) {
          throw deleteError
        }

        const { error: insertError } = await supabase.from("services").insert(rows)

        if (insertError) {
          throw insertError
        }
      }

      setStep(nextStep)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Não foi possível salvar este passo.")
    } finally {
      setIsSaving(false)
    }
  }

  function goNext() {
    const nextStep = Math.min(step + 1, 4)

    if (step === 2 || step === 3) {
      void persistStepData(nextStep)
      return
    }

    setStep(nextStep)
  }

  function goBack() {
    setStep((current) => Math.max(current - 1, 1))
  }

  function handleLogoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file) {
      setLogoFile(file)
      setLogoName(file.name)
    }
  }

  function handleBannerUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file) {
      setBannerFile(file)
      setBannerName(file.name)
    }
  }

  return (
    <main className="bg-background">
      <div className="page-shell py-6 sm:py-8 lg:py-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Badge variant="secondary">Onboarding</Badge>
            <span className="hidden h-1 w-1 rounded-full bg-muted-foreground/40 sm:inline-flex" />
            <span>Rápido, intuitivo e sem fricção</span>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-6">
              <Card className="overflow-hidden">
                <CardHeader className="space-y-4 border-b border-border bg-muted/20">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <CardTitle className="text-2xl">Configure seu espaço</CardTitle>
                      <CardDescription className="mt-2">
                        Quatro passos curtos para deixar tudo pronto.
                      </CardDescription>
                    </div>
                    <Badge variant="secondary">{step}/4</Badge>
                  </div>

                  <div className="space-y-3">
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <motion.div
                        className="h-full rounded-full bg-primary"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                      />
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                      {stepLabels.map((label, index) => (
                        <div
                          key={label}
                          className={cn(
                            "rounded-full px-2 py-2 transition-colors",
                            step >= index + 1 ? "bg-primary/10 text-primary" : "bg-transparent"
                          )}
                        >
                          {label}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-6">
                  {error ? <p className="mb-4 text-sm text-destructive">{error}</p> : null}
                  <AnimatePresence mode="wait">
                    {step === 1 ? (
                      <motion.div
                        key="step-1"
                        variants={panelMotion}
                        initial="hidden"
                        animate="show"
                        exit="hidden"
                        className="space-y-5"
                      >
                        <div>
                          <div className="text-sm font-medium text-primary">Passo 1</div>
                          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                            Escolha o tipo de negócio
                          </h2>
                          <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            O onboarding já adapta os próximos passos ao seu segmento.
                          </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          {businessTypes.map((type) => {
                            const Icon = type.icon
                            const active = businessType === type.id

                            return (
                              <button
                                key={type.id}
                                type="button"
                                onClick={() => handleBusinessType(type.id)}
                                className={cn(
                                  "rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-soft",
                                  active
                                    ? "border-primary bg-primary/5 shadow-soft"
                                    : "border-border bg-background"
                                )}
                              >
                                <div className="flex items-start justify-between gap-4">
                                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <Icon className="h-5 w-5" />
                                  </div>
                                  {active ? <CheckCircle2 className="h-5 w-5 text-primary" /> : null}
                                </div>
                                <div className="mt-4 text-sm font-medium text-foreground">{type.label}</div>
                              </button>
                            )
                          })}
                        </div>
                      </motion.div>
                    ) : null}

                    {step === 2 ? (
                      <motion.div
                        key="step-2"
                        variants={panelMotion}
                        initial="hidden"
                        animate="show"
                        exit="hidden"
                        className="space-y-5"
                      >
                        <div>
                          <div className="text-sm font-medium text-primary">Passo 2</div>
                          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                            Configure sua empresa
                          </h2>
                          <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            Preencha o essencial. O resto pode ficar para depois.
                          </p>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="grid gap-2 md:col-span-2">
                            <label className="text-sm font-medium text-foreground">Nome da empresa</label>
                            <Input value={companyName} onChange={(event) => setCompanyName(event.target.value)} placeholder="Nome do negócio" />
                          </div>
                          <div className="grid gap-2">
                            <label className="text-sm font-medium text-foreground">WhatsApp</label>
                            <Input value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} placeholder="(00) 00000-0000" />
                          </div>
                          <div className="grid gap-2">
                            <label className="text-sm font-medium text-foreground">Horário de funcionamento</label>
                            <Input value={hours} onChange={(event) => setHours(event.target.value)} placeholder="Seg-Sex, 08:00 - 18:00" />
                          </div>
                          <div className="grid gap-2 md:col-span-2">
                            <label className="text-sm font-medium text-foreground">Endereço</label>
                            <Input value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Rua, número, bairro, cidade" />
                          </div>
                          <div className="grid gap-2 md:col-span-2">
                            <label className="text-sm font-medium text-foreground">Logo upload</label>
                            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                            <Button type="button" variant="outline" className="justify-start" onClick={() => fileInputRef.current?.click()}>
                              <FileUp className="h-4 w-4" />
                              Enviar logo
                            </Button>
                            <p className="text-xs text-muted-foreground">{logoName}</p>
                          </div>
                          <div className="grid gap-2 md:col-span-2">
                            <label className="text-sm font-medium text-foreground">Banner upload</label>
                            <input ref={bannerInputRef} type="file" accept="image/*" className="hidden" onChange={handleBannerUpload} />
                            <Button type="button" variant="outline" className="justify-start" onClick={() => bannerInputRef.current?.click()}>
                              <FileUp className="h-4 w-4" />
                              Enviar banner
                            </Button>
                            <p className="text-xs text-muted-foreground">{bannerName}</p>
                          </div>
                          <div className="grid gap-4 md:col-span-2 md:grid-cols-2">
                            <div className="grid gap-2">
                              <label className="text-sm font-medium text-foreground">Cor primária</label>
                              <Input type="color" value={primaryColor} onChange={(event) => setPrimaryColor(event.target.value)} className="h-11 p-2" />
                            </div>
                            <div className="grid gap-2">
                              <label className="text-sm font-medium text-foreground">Cor secundária</label>
                              <Input type="color" value={secondaryColor} onChange={(event) => setSecondaryColor(event.target.value)} className="h-11 p-2" />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ) : null}

                    {step === 3 ? (
                      <motion.div
                        key="step-3"
                        variants={panelMotion}
                        initial="hidden"
                        animate="show"
                        exit="hidden"
                        className="space-y-5"
                      >
                        <div>
                          <div className="text-sm font-medium text-primary">Passo 3</div>
                          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                            Selecione os serviços iniciais
                          </h2>
                          <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            Tudo já vem pré-organizado para o seu segmento.
                          </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          {currentServices.map((service) => {
                            const active = selectedServices.includes(service)

                            return (
                              <button
                                key={service}
                                type="button"
                                onClick={() => toggleService(service)}
                                className={cn(
                                  "rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-soft",
                                  active
                                    ? "border-primary bg-primary/5 shadow-soft"
                                    : "border-border bg-background"
                                )}
                              >
                                <div className="flex items-center justify-between gap-4">
                                  <div className="text-sm font-medium text-foreground">{service}</div>
                                  {active ? <BadgeCheck className="h-4 w-4 text-primary" /> : null}
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      </motion.div>
                    ) : null}

                    {step === 4 ? (
                      <motion.div
                        key="step-4"
                        variants={panelMotion}
                        initial="hidden"
                        animate="show"
                        exit="hidden"
                        className="space-y-6 text-center"
                      >
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <CheckCircle2 className="h-8 w-8" />
                        </div>
                        <div>
                          <h2 className="text-3xl font-semibold tracking-tight text-foreground">
                            Seu espaço está pronto.
                          </h2>
                          <p className="mt-3 text-sm leading-6 text-muted-foreground">
                            Cadastro concluído. Você já pode começar a operar com uma base limpa e profissional.
                          </p>
                        </div>
                        <Button asChild size="lg" className="h-12">
                          <Link href="/dashboard">
                            Ir para o painel
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        </Button>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>

                  {step < 4 ? (
                    <div className="mt-8 flex items-center justify-between gap-3">
                      <Button type="button" variant="outline" onClick={goBack} disabled={step === 1 || isSaving}>
                        <ChevronLeft className="h-4 w-4" />
                        Voltar
                      </Button>
                      <Button type="button" onClick={goNext} disabled={isSaving}>
                        {isSaving ? "Salvando..." : "Continuar"}
                        {!isSaving ? <ArrowRight className="h-4 w-4" /> : null}
                      </Button>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </div>

            <aside className="space-y-4">
              <Card>
                <CardHeader>
                  <Badge variant="secondary">Resumo</Badge>
                  <CardTitle className="text-xl">Seu onboarding</CardTitle>
                  <CardDescription>Uma visão rápida antes de avançar.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-2xl border border-border bg-muted/20 p-4">
                    <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Tipo escolhido</div>
                    <div className="mt-2 text-sm font-medium text-foreground">
                      {businessTypes.find((item) => item.id === businessType)?.label}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-border bg-muted/20 p-4">
                    <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Serviços</div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {selectedServices.map((service) => (
                        <Badge key={service} variant="secondary">
                          {service}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-primary/5 p-4">
                    <div className="flex items-start gap-3">
                      <Store className="mt-0.5 h-4 w-4 text-primary" />
                      <p className="text-sm leading-6 text-foreground">
                        O fluxo foi pensado para ser rápido e reduzir atrito do início ao fim.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="hidden lg:block">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <Chrome className="h-5 w-5 text-primary" />
                    <div>
                      <div className="text-sm font-medium text-foreground">Google sign-in disponível</div>
                      <p className="text-sm leading-6 text-muted-foreground">
                        Menos fricção no cadastro e uma chegada mais rápida ao produto.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </aside>
          </div>
        </div>
      </div>
    </main>
  )
}
