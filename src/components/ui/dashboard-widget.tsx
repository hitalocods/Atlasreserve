import type { ReactNode } from "react"

import { ArrowUpRight } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type DashboardWidgetProps = {
  title: string
  description?: string
  value: string
  delta?: string
  tone?: "positive" | "neutral" | "negative"
  className?: string
  children?: ReactNode
}

export function DashboardWidget({
  title,
  description,
  value,
  delta,
  tone = "neutral",
  className,
  children
}: DashboardWidgetProps) {
  return (
    <Card className={cn("h-full min-w-0", className)}>
      <CardHeader className="pb-3">
        <CardDescription>{title}</CardDescription>
        <CardTitle className="break-words text-2xl tracking-tight sm:text-[1.7rem]">{value}</CardTitle>
        {description ? <p className="text-sm leading-6 text-muted-foreground">{description}</p> : null}
      </CardHeader>
      <CardContent className="flex items-end justify-between gap-4 pt-0">
        <div
          className={cn(
            "text-sm font-medium",
            tone === "positive" && "text-emerald-600",
            tone === "neutral" && "text-primary",
            tone === "negative" && "text-rose-500"
          )}
        >
          {delta}
        </div>
        {children ?? <ArrowUpRight className="h-4 w-4 text-primary" />}
      </CardContent>
    </Card>
  )
}
