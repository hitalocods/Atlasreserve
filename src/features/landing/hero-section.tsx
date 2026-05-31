"use client"

import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, CalendarDays, Clock3, MessageCircle, ShieldCheck, Star } from "lucide-react"

import dashboardMockup from "../../../img/primeira.png"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.06
    }
  }
}

const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 }
}

export function HeroSection() {
  return (
    <section className="overflow-hidden">
      <div className="page-shell grid items-start gap-16 py-20 sm:py-24 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20 lg:py-28 xl:py-32">
        <motion.div variants={container} initial="hidden" animate="show" className="max-w-xl pt-2 lg:pt-16">
          <motion.div variants={item}>
            <Badge className="mb-6 bg-primary/10 px-3 py-1 text-primary hover:bg-primary/10">
              Sistema de reservas inteligente
            </Badge>
          </motion.div>

          <motion.h1
            variants={item}
            className="max-w-[10ch] text-5xl font-semibold tracking-tight text-foreground sm:text-6xl lg:text-7xl lg:leading-[0.94]"
          >
            Menos esforço.
            <span className="mt-2 block text-primary">Mais reservas.</span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-8 max-w-lg text-[1.05rem] leading-8 text-muted-foreground sm:text-lg"
          >
            Organize sua agenda, automatize atendimentos e aumente suas reservas com uma experiência
            limpa, rápida e altamente profissional.
          </motion.p>

          <motion.div variants={item} className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 px-6 text-[15px] shadow-premium">
              <Link href="/cadastrar">
                Testar grátis por 7 dias
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>

            <Button asChild variant="outline" size="lg" className="h-12 px-6 text-[15px]">
              <Link href="#contato">
                <MessageCircle className="h-4 w-4" />
                Falar no WhatsApp
              </Link>
            </Button>
          </motion.div>

          <motion.div
            variants={item}
            className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground"
          >
            {[
              { icon: ShieldCheck, label: "Configuração em 2 minutos" },
              { icon: CalendarDays, label: "Sem cartão de crédito" },
              { icon: Clock3, label: "Cancelamento fácil" }
            ].map((entry) => (
              <div key={entry.label} className="flex items-center gap-2">
                <entry.icon className="h-4 w-4 text-primary" />
                <span>{entry.label}</span>
              </div>
            ))}
          </motion.div>

          <motion.div variants={item} className="mt-12 flex flex-col gap-4">
            <div className="text-sm text-muted-foreground">
              Mais de <span className="font-semibold text-foreground">500</span> empresas já usam a AtlasReserve
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex -space-x-2">
                {["A", "B", "C", "D", "E"].map((value) => (
                  <div
                    key={value}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-background bg-primary/10 text-[11px] font-semibold text-primary shadow-soft"
                  >
                    {value}
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex text-amber-400">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">4,9/5 (128 avaliações)</span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 22, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative pt-1 lg:pt-10"
        >
          <div className="absolute -left-10 top-12 hidden h-40 w-40 rounded-full bg-primary/10 blur-3xl lg:block" />
          <div className="relative mx-auto w-full max-w-[1160px] lg:translate-x-6 xl:translate-x-10">
            <Image
              src={dashboardMockup}
              alt="Mockup do painel AtlasReserve"
              priority
              className="h-auto w-full rounded-[2rem] border border-border/70 bg-card shadow-[0_28px_90px_rgba(15,23,42,0.08)] origin-top-left lg:scale-[1.08] xl:scale-[1.12]"
              sizes="(max-width: 1024px) 100vw, 1160px"
            />
          </div>
        </motion.div>
      </div>
    </section>
  )
}
