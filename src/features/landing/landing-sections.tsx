"use client"

import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  ArrowRight,
  BellRing,
  Briefcase,
  CalendarCheck2,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Dumbbell,
  LineChart,
  MapPinned,
  MessageSquareMore,
  PhoneCall,
  Quote,
  Scissors,
  Sparkles,
  Star,
  Stethoscope,
  Users
} from "lucide-react"

import trustedBanner from "../../../img/imagemmm.png"
import showcaseImage from "../../../img/barber.png"
import testimonialBanner from "../../../img/imagem.png"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { pricingPlans } from "@/services/site"
import { SectionTitle } from "@/components/layout/section-title"

const featureCards = [
  {
    title: "Agenda inteligente",
    description: "Organize horários, evite conflitos e mantenha a ocupação sempre visível.",
    icon: CalendarCheck2
  },
  {
    title: "WhatsApp automático",
    description: "Confirmações, lembretes e reagendamentos enviados sem trabalho manual.",
    icon: MessageSquareMore
  },
  {
    title: "Relatórios em tempo real",
    description: "Acompanhe receita, conversão e ocupação com leitura rápida e clara.",
    icon: LineChart
  },
  {
    title: "Permissões por equipe",
    description: "Defina acesso por função, unidade e operação com controle simples.",
    icon: Users
  },
  {
    title: "Pagamentos integrados",
    description: "Receba por Pix, cartão e link de pagamento em um fluxo contínuo.",
    icon: CreditCard
  },
  {
    title: "Experiência mobile",
    description: "Uma interface refinada para gestão e reservas também no celular.",
    icon: Sparkles
  }
] as const

const whatsappSteps = [
  "Confirmação automática logo após a reserva",
  "Lembrete antes do horário com link de acesso",
  "Reagendamento rápido quando o cliente responde",
  "Histórico centralizado para a equipe enxergar tudo"
] as const

const niches = [
  {
    title: "Arenas esportivas",
    description: "Reservas recorrentes, quadras por horário e ocupação sob controle.",
    icon: MapPinned
  },
  {
    title: "Clínicas",
    description: "Agenda por profissional, confirmação e gestão de faltas com clareza.",
    icon: Stethoscope
  },
  {
    title: "Barbearias",
    description: "Fila fluida, horários rápidos e retorno automatizado para o cliente.",
    icon: Scissors
  },
  {
    title: "Salões de beleza",
    description: "Serviços, profissionais e confirmação sem fricção na operação.",
    icon: Sparkles
  },
  {
    title: "Coworkings",
    description: "Salas, mesas e recursos com disponibilidade sempre atualizada.",
    icon: Briefcase
  },
  {
    title: "Academias",
    description: "Aulas, turmas e acesso organizado em um fluxo simples.",
    icon: Dumbbell
  }
] as const

const testimonials = [
  {
    name: "Marcos Lima",
    role: "CEO, Arena Beach",
    quote:
      "A operação ficou muito mais previsível. O time entende a agenda em segundos e o cliente recebe tudo no WhatsApp.",
    rating: 5
  },
  {
    name: "Fernanda Rocha",
    role: "Gerente, Clínica Viver",
    quote:
      "A interface é limpa e premium. Passamos a ter mais controle sem virar um sistema pesado para a equipe.",
    rating: 5
  },
  {
    name: "Caio Mendes",
    role: "Diretor, Space Coworking",
    quote:
      "O que eu mais gostei foi a clareza. O produto parece simples na frente e robusto por baixo.",
    rating: 5
  }
] as const

const faqs = [
  {
    question: "A AtlasReserve serve para negócios com múltiplas unidades?",
    answer:
      "Sim. A plataforma foi desenhada para escalar com unidades, equipes e regras diferentes sem perder clareza."
  },
  {
    question: "Posso automatizar confirmações e lembretes no WhatsApp?",
    answer:
      "Sim. O fluxo foi pensado para confirmação, lembrete e reagendamento com uma comunicação curta e objetiva."
  },
  {
    question: "A solução funciona bem em celular?",
    answer:
      "Sim. A experiência é responsiva e prioriza ações rápidas para equipes que operam em movimento."
  },
  {
    question: "É possível acompanhar faturamento e ocupação?",
    answer:
      "Sim. Os relatórios mostram receita, taxa de ocupação e conversão com leitura direta e sem ruído."
  },
  {
    question: "O plano Pro é o mais indicado para começar?",
    answer:
      "Na maioria dos casos, sim. Ele equilibra automação, analytics e suporte com um preço inicial saudável."
  },
  {
    question: "Existe período de teste sem cartão?",
    answer:
      "Sim. Você pode testar por 7 dias grátis, sem cartão de crédito, com acesso ao fluxo principal da plataforma."
  }
] as const

const sectionMotion = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 }
}

export function LandingSections() {
  return (
    <>
      <section className="border-t border-border/70 bg-background py-4 sm:py-6">
        <div className="page-shell">
          <motion.div
            variants={sectionMotion}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.35 }}
            className="surface overflow-hidden p-0"
          >
            <Image
              src={trustedBanner}
              alt="AtlasReserve usado por empresas de diferentes segmentos"
              className="h-auto w-full"
              priority={false}
            />
          </motion.div>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
            <span>Mais de 500 empresas já usam a AtlasReserve</span>
            <span className="hidden h-1 w-1 rounded-full bg-muted-foreground/40 sm:inline-flex" />
            <span>Suporte em português</span>
            <span className="hidden h-1 w-1 rounded-full bg-muted-foreground/40 sm:inline-flex" />
            <span>Uptime de nível SaaS premium</span>
          </div>
        </div>
      </section>

      <section id="recursos" className="border-t border-border/70 bg-muted/20">
        <div className="page-shell section-space">
          <SectionTitle
            kicker="Recursos"
            title="Tudo o que você precisa para operar com clareza"
            description="Uma base minimalista, elegante e preparada para converter sem exageros visuais."
          />

          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featureCards.map((feature, index) => {
              const Icon = feature.icon

              return (
                <motion.div
                  key={feature.title}
                  variants={sectionMotion}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: index * 0.04 }}
                >
                  <Card className="h-full">
                    <CardHeader className="space-y-4">
                      <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="space-y-2">
                        <CardTitle className="text-lg">{feature.title}</CardTitle>
                        <CardDescription className="text-sm leading-6">{feature.description}</CardDescription>
                      </div>
                    </CardHeader>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      <section id="como-funciona" className="bg-background">
        <div className="page-shell section-space">
          <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:items-center">
            <div className="max-w-xl">
              <Badge className="bg-primary/10 text-primary hover:bg-primary/10">Como funciona</Badge>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Um painel que parece simples na frente e robusto por trás.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                O fluxo foi desenhado para que equipes entendam a operação em segundos, com menos clique,
                mais contexto e melhor previsibilidade.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  "Centralize agenda, clientes e pagamentos em um só lugar.",
                  "Automatize mensagens sem depender de processos manuais.",
                  "Acompanhe ocupação e receita com leitura rápida."
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
                    <p className="text-sm leading-6 text-muted-foreground">{item}</p>
                  </div>
                ))}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="relative"
            >
              <div className="absolute -left-8 top-10 hidden h-40 w-40 rounded-full bg-primary/10 blur-3xl lg:block" />
              <div className="absolute inset-x-6 bottom-0 hidden h-24 rounded-full bg-primary/5 blur-2xl lg:block" />
              <Card className="relative overflow-hidden border-border/80 bg-card shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
                <CardContent className="p-0">
                  <Image
                    src={showcaseImage}
                    alt="Tela de operação AtlasReserve"
                    className="h-auto w-full"
                    priority={false}
                  />
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      <section id="whatsapp" className="border-y border-border/70 bg-muted/20">
        <div className="page-shell section-space">
          <div className="grid gap-10 lg:grid-cols-[1fr_0.92fr] lg:items-center">
            <div className="max-w-xl">
              <Badge className="bg-primary/10 text-primary hover:bg-primary/10">Automação no WhatsApp</Badge>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Mensagens automáticas que deixam a operação mais rápida.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                Confirmações, lembretes e reagendamentos acontecem com uma comunicação curta, elegante e
                pronta para reduzir faltas.
              </p>

              <div className="mt-8 space-y-3">
                {whatsappSteps.map((step) => (
                  <div key={step} className="flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-3">
                    <BellRing className="mt-0.5 h-4 w-4 text-primary" />
                    <span className="text-sm leading-6 text-foreground">{step}</span>
                  </div>
                ))}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="relative"
            >
              <div className="absolute -right-10 top-6 hidden h-32 w-32 rounded-full bg-primary/10 blur-3xl lg:block" />
              <Card className="mx-auto max-w-xl overflow-hidden border-border/80">
                <CardHeader className="border-b border-border bg-muted/20">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <PhoneCall className="h-4 w-4" />
                    </div>
                    <div>
                      <CardTitle className="text-base">Fluxo de mensagens</CardTitle>
                      <CardDescription className="text-sm">Resposta automática e agendamento confirmado</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 p-5">
                  <div className="rounded-2xl rounded-bl-md bg-primary/10 px-4 py-3 text-sm leading-6 text-foreground">
                    Olá, Ana. Sua reserva foi confirmada para hoje às 18:00.
                  </div>
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-3 text-sm leading-6 text-primary-foreground shadow-soft">
                    Perfeito. Quero manter o horário.
                  </div>
                  <div className="rounded-2xl border border-border bg-background p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">Automação ativa</span>
                      <Badge variant="secondary">WhatsApp Business</Badge>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      {["Confirmar", "Lembrar", "Reagendar"].map((label) => (
                        <div key={label} className="rounded-xl bg-muted px-3 py-2 text-center text-sm text-muted-foreground">
                          {label}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      <section id="segmentos" className="bg-background">
        <div className="page-shell section-space">
          <SectionTitle
            kicker="Segmentos"
            title="Feito para negócios que vivem de agenda"
            description="Da quadra ao consultório, do salão ao coworking, a plataforma se adapta com a mesma leitura premium."
          />

          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {niches.map((niche, index) => {
              const Icon = niche.icon

              return (
                <motion.div
                  key={niche.title}
                  variants={sectionMotion}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: index * 0.04 }}
                >
                  <Card className="h-full">
                    <CardHeader className="space-y-4">
                      <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="space-y-2">
                        <CardTitle className="text-lg">{niche.title}</CardTitle>
                        <CardDescription className="text-sm leading-6">{niche.description}</CardDescription>
                      </div>
                    </CardHeader>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      <section id="depoimentos" className="border-y border-border/70 bg-muted/20">
        <div className="page-shell section-space">
          <SectionTitle
            kicker="Depoimentos"
            title="Empresas que ganharam clareza na operação"
            description="A percepção do produto precisa parecer premium para o gestor e simples para o time. É isso que esses clientes destacam."
          />

          <motion.div
            variants={sectionMotion}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="mt-10 overflow-hidden rounded-[2rem] border border-border bg-card shadow-soft"
          >
            <Image
              src={testimonialBanner}
              alt="Clientes avaliando o AtlasReserve"
              className="h-auto w-full"
              priority={false}
            />
          </motion.div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                variants={sectionMotion}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.25 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="h-full">
                  <CardHeader className="space-y-4">
                    <Quote className="h-6 w-6 text-primary" />
                    <CardDescription className="text-sm leading-6 text-foreground">
                      “{testimonial.quote}”
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium text-foreground">{testimonial.name}</div>
                      <div className="text-xs text-muted-foreground">{testimonial.role}</div>
                    </div>
                    <div className="flex items-center gap-1 text-amber-400">
                      {Array.from({ length: testimonial.rating }).map((_, starIndex) => (
                        <Star key={starIndex} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="planos" className="bg-background">
        <div className="page-shell section-space">
          <SectionTitle
            kicker="Preços"
            title="Planos diretos, elegantes e prontos para conversão"
            description="Uma estrutura de entrada realista para uma operação SaaS em fase inicial."
          />

          <div className="mt-4 flex flex-wrap gap-2">
            <Badge variant="secondary">7 dias grátis</Badge>
            <Badge variant="outline">Sem cartão de crédito</Badge>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {pricingPlans.map((plan) => (
              <Card
                key={plan.name}
                className={[
                  "flex h-full flex-col",
                  plan.highlighted ? "border-primary/30 shadow-[0_18px_50px_rgba(37,99,235,0.08)]" : ""
                ].join(" ")}
              >
                <CardHeader className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-xl">{plan.name}</CardTitle>
                      <CardDescription className="mt-2 text-sm leading-6">{plan.description}</CardDescription>
                    </div>
                    {plan.highlighted ? <Badge className="bg-primary/10 text-primary">Mais escolhido</Badge> : null}
                  </div>
                  <div className="text-3xl font-semibold tracking-tight text-foreground">{plan.price}</div>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col">
                  <div className="space-y-3">
                    {plan.features.map((feature) => (
                      <div key={feature} className="flex items-center gap-3 text-sm text-muted-foreground">
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-8">
                    <Button asChild variant={plan.highlighted ? "default" : "outline"} className="w-full">
                      <Link href="/cadastrar">{plan.highlighted ? "Começar Pro" : "Começar agora"}</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="border-y border-border/70 bg-muted/20">
        <div className="page-shell section-space">
          <SectionTitle
            kicker="FAQ"
            title="Perguntas comuns de quem está comparando soluções"
            description="Respostas curtas, diretas e úteis para ajudar a decisão sem alongar a página."
          />

          <div className="mt-10 grid gap-3 lg:grid-cols-2">
            {faqs.map((faq) => (
              <details key={faq.question} className="surface group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-medium text-foreground">
                  <span>{faq.question}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </summary>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="contato" className="bg-background">
        <div className="page-shell section-space">
          <motion.div
            variants={sectionMotion}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="overflow-hidden rounded-[2rem] border border-border bg-primary text-primary-foreground shadow-[0_24px_80px_rgba(37,99,235,0.12)]"
          >
            <div className="flex flex-col gap-8 p-8 md:flex-row md:items-center md:justify-between md:p-10">
              <div className="max-w-2xl">
                <Badge className="bg-white/15 text-white hover:bg-white/15">Pronto para validar</Badge>
                <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                  Uma landing pensada para converter com clareza e elegância.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-6 text-primary-foreground/80">
                  AtlasReserve combina experiência premium, automação no WhatsApp, dashboard limpo e
                  conversão forte para uma entrada mais segura no mercado.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild variant="secondary" size="lg" className="shrink-0">
                  <Link href="/cadastrar">
                    Testar grátis
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="shrink-0 border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
                >
                  <Link href="https://wa.me/5586988269144">Falar no WhatsApp</Link>
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}
