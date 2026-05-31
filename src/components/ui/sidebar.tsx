import Link from "next/link"
import { ChevronRight } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type SidebarItem = {
  label: string
  href: string
  active?: boolean
}

type SidebarProps = {
  title?: string
  description?: string
  items: SidebarItem[]
  footerLabel?: string
  className?: string
}

export function Sidebar({ title = "AtlasReserve", description, items, footerLabel, className }: SidebarProps) {
  return (
    <aside className={cn("surface flex h-full flex-col p-4", className)}>
      <div className="flex items-center justify-between gap-4 px-2 pb-4">
        <div>
          <div className="text-sm font-semibold text-foreground">{title}</div>
          {description ? <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p> : null}
        </div>
        <Badge variant="secondary">Ao vivo</Badge>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors",
              item.active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <span>{item.label}</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        ))}
      </nav>

      <div className="pt-4">
        <Button variant="outline" className="w-full">
          {footerLabel ?? "Configurações"}
        </Button>
      </div>
    </aside>
  )
}
