import Link from "next/link"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type SectionTitleProps = {
  kicker?: string
  title: string
  description?: string
  action?: {
    label: string
    href: string
  }
  className?: string
}

export function SectionTitle({ kicker, title, description, action, className }: SectionTitleProps) {
  return (
    <div className={cn("flex flex-col gap-4 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        {kicker ? <div className="title-kicker">{kicker}</div> : null}
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{title}</h2>
        {description ? <p className="mt-4 text-base leading-7 text-muted-foreground">{description}</p> : null}
      </div>
      {action ? (
        <Button asChild variant="outline" className="self-start md:self-auto">
          <Link href={action.href}>{action.label}</Link>
        </Button>
      ) : null}
    </div>
  )
}
