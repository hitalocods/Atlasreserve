"use client"

import { usePathname } from "next/navigation"

import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"

const hiddenRoutes = ["/entrar", "/cadastrar", "/onboarding", "/reservar", "/dashboard", "/auth/callback"]
const chromeRoutes = ["/"]

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isSingleSegmentPublicPage = /^\/[^/]+$/.test(pathname) && !chromeRoutes.includes(pathname)
  const hideChrome = hiddenRoutes.some((route) => pathname.startsWith(route)) || isSingleSegmentPublicPage

  return (
    <div className="flex min-h-screen flex-col">
      {hideChrome ? null : <SiteHeader />}
      <main className="flex-1">{children}</main>
      {hideChrome ? null : <SiteFooter />}
    </div>
  )
}
