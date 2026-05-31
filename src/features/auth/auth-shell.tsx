"use client"

import Image from "next/image"
import { motion } from "framer-motion"
import { ArrowRight, BadgeCheck, Chrome, ShieldCheck, Sparkles } from "lucide-react"

import mockup from "../../../img/primeira.png"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"

const wrapper = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } }
}

const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 }
}

type AuthShellProps = {
  eyebrow: string
  title: string
  description: string
  children: React.ReactNode
}

export function AuthShell({ eyebrow, title, description, children }: AuthShellProps) {
  return (
    <main className="bg-background">
      <div className="page-shell py-6 sm:py-8 lg:py-10">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <motion.section
            variants={wrapper}
            initial="hidden"
            animate="show"
            className="hidden lg:block"
          >
            <motion.div variants={item} className="max-w-xl">
              <Badge className="bg-primary/10 text-primary hover:bg-primary/10">{eyebrow}</Badge>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-foreground xl:text-5xl">
                {title}
              </h1>
              <p className="mt-4 max-w-lg text-base leading-7 text-muted-foreground">{description}</p>

              <div className="mt-8 flex flex-wrap gap-2">
                <Badge variant="secondary">7 dias grátis</Badge>
                <Badge variant="outline">Sem cartão de crédito</Badge>
                <Badge variant="outline">Fluxo mobile-first</Badge>
              </div>
            </motion.div>

            <motion.div variants={item} className="mt-10 grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: BadgeCheck,
                  title: "Conversão sem atrito",
                  description: "Entrada curta, clara e sem passos desnecessários."
                },
                {
                  icon: ShieldCheck,
                  title: "Experiência segura",
                  description: "Interface limpa e moderna para o cliente confiar."
                },
                {
                  icon: Sparkles,
                  title: "Visual premium",
                  description: "Espaçamento amplo, sombras suaves e contraste elegante."
                },
                {
                  icon: Chrome,
                  title: "Google sign-in",
                  description: "Uma opção rápida para reduzir fricção no acesso."
                }
              ].map((feature) => {
                const Icon = feature.icon

                return (
                  <Card key={feature.title} className="h-full">
                    <CardContent className="p-5">
                      <Icon className="h-5 w-5 text-primary" />
                      <div className="mt-4 text-sm font-medium text-foreground">{feature.title}</div>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                )
              })}
            </motion.div>

            <motion.div variants={item} className="mt-10 overflow-hidden rounded-[2rem] border border-border bg-card shadow-premium">
              <Image
                src={mockup}
                alt="Prévia do produto AtlasReserve"
                className="h-auto w-full"
                priority={false}
              />
            </motion.div>

            <motion.div variants={item} className="mt-8 flex items-center gap-3 text-sm text-muted-foreground">
              <ArrowRight className="h-4 w-4 text-primary" />
              <span>Comece em minutos e leve o usuário direto ao próximo passo.</span>
            </motion.div>
          </motion.section>

          <div className="mx-auto w-full max-w-xl">
            <div className="rounded-[2rem] border border-border bg-card p-6 shadow-premium sm:p-8">
              {children}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
