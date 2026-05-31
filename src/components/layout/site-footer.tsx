"use client"

import Image from "next/image"
import Link from "next/link"
import { ChevronDown, Facebook, Globe, Instagram, Linkedin, Youtube } from "lucide-react"

import logo from "../../../img/logo.png"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { siteConfig } from "@/lib/site"

const productLinks = [
  { label: "Recursos", href: "#recursos" },
  { label: "Preços", href: "#planos" },
  { label: "Integrações", href: "#integracoes" }
]

const solutionLinks = [
  { label: "Barbearias", href: "#barbearias" },
  { label: "Salões de beleza", href: "#saloes" },
  { label: "Studios", href: "#studios" }
]

const companyLinks = [
  { label: "Sobre nós", href: "#sobre" },
  { label: "Blog", href: "#blog" },
  { label: "Contato", href: "#contato" }
]

const socialLinks = [
  { label: "Instagram", href: "https://instagram.com", icon: Instagram },
  { label: "Facebook", href: "https://facebook.com", icon: Facebook },
  { label: "LinkedIn", href: "https://linkedin.com", icon: Linkedin },
  { label: "YouTube", href: "https://youtube.com", icon: Youtube }
]

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-background">
      <div className="page-shell py-4 sm:py-5">
        <div className="rounded-[1.5rem] border border-border/80 bg-card px-5 py-5 shadow-premium sm:px-6 sm:py-6 lg:px-7 lg:py-7">
          <div className="grid gap-8 xl:grid-cols-[1.1fr_minmax(0,0.7fr)_minmax(0,0.7fr)_minmax(0,0.7fr)_0.95fr]">
            <div className="space-y-3">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <Image src={logo} alt={siteConfig.name} className="h-9 w-9 rounded-xl" />
                <span className="text-sm font-semibold tracking-tight text-foreground">{siteConfig.name}</span>
              </Link>
              <p className="max-w-xs text-sm leading-6 text-muted-foreground">
                Reservas claras para equipes que precisam de velocidade, controle e escala.
              </p>
            </div>

            <nav className="space-y-3">
              <div className="text-sm font-medium text-foreground">Produto</div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {productLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="transition-colors hover:text-foreground">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav className="space-y-3">
              <div className="text-sm font-medium text-foreground">Soluções</div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {solutionLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="transition-colors hover:text-foreground">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav className="space-y-3">
              <div className="text-sm font-medium text-foreground">Empresa</div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {companyLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="transition-colors hover:text-foreground">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="space-y-3">
              <div className="space-y-1">
                <div className="text-sm font-medium text-foreground">Receba novidades</div>
                <p className="text-sm leading-6 text-muted-foreground">
                  Atualizações curtas sobre produto, operação e boas práticas.
                </p>
              </div>

              <form className="space-y-2">
                <Input type="email" placeholder="Seu e-mail" className="h-10 rounded-xl bg-background" />
                <Button className="h-10 w-full rounded-xl shadow-none" size="sm">
                  Inscrever-se
                </Button>
              </form>
            </div>
          </div>

          <div className="mt-6 border-t border-border/70 pt-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:gap-4">
                <span>
                  Copyright {new Date().getFullYear()} {siteConfig.name}. Todos os direitos reservados.
                </span>
                <label className="inline-flex items-center gap-2">
                  <span className="sr-only">Selecionar idioma</span>
                  <span className="relative inline-flex items-center gap-1.5 text-foreground">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <select className="h-9 appearance-none rounded-full border border-border bg-background px-3 pr-9 text-sm text-foreground outline-none transition-colors focus:border-primary">
                      <option>Português (BR)</option>
                      <option>Inglês</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 h-3.5 w-3.5 text-muted-foreground" />
                  </span>
                </label>
              </div>

              <div className="flex items-center gap-1.5">
                {socialLinks.map((item) => {
                  const Icon = item.icon

                  return (
                    <Button key={item.label} asChild variant="ghost" size="icon-sm" className="rounded-full">
                      <Link href={item.href} aria-label={item.label}>
                        <Icon className="h-4 w-4" />
                      </Link>
                    </Button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
