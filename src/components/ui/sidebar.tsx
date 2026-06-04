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
  compact?: boolean
  onNavigate?: () => void
}

export function Sidebar({
  title = "AtlasReserve",
  description,
  items,
  footerLabel,
  className,
  compact = false,
  onNavigate
}: SidebarProps) {
  return (
    <aside className={cn("surface flex h-full min-h-0 flex-col p-3 sm:p-4", compact && "items-center px-2", className)}>
      <div className={cn("flex w-full items-center justify-between gap-4 px-2 pb-4", compact && "justify-center px-0")}>
        <div className={cn("min-w-0", compact && "sr-only")}>
          <div className="truncate text-sm font-semibold text-foreground">{title}</div>
          {description ? <p className="mt-1 truncate text-xs leading-5 text-muted-foreground">{description}</p> : null}
        </div>
        <Badge variant="secondary" className={cn(compact && "px-2 text-[10px]")}>
          {compact ? "Live" : "Ao vivo"}
        </Badge>
      </div>

      <nav className="flex w-full flex-1 flex-col gap-1">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            title={compact ? item.label : undefined}
            onClick={onNavigate}
            className={cn(
              "flex min-h-11 items-center rounded-xl px-3 py-2.5 text-sm transition-colors",
              compact ? "justify-center px-2" : "justify-between",
              item.active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <span className={cn(compact ? "sr-only" : "truncate")}>{item.label}</span>
            {compact ? (
              <span aria-hidden="true" className="text-sm font-semibold">
                {item.label.slice(0, 1)}
              </span>
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0" />
            )}
          </Link>
        ))}
      </nav>

      <div className="w-full pt-4">
        <Button variant="outline" size={compact ? "icon-sm" : "default"} className="w-full" title={compact ? (footerLabel ?? "Configuracoes") : undefined}>
          {compact ? <span aria-hidden="true">C</span> : null}
          <span className={cn(compact && "sr-only")}>{footerLabel ?? "Configuracoes"}</span>
        </Button>
      </div>
    </aside>
  )
}
