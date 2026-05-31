"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type CalendarProps = {
  value?: Date
  month?: Date
  onMonthChange?: (date: Date) => void
  onSelect?: (date: Date) => void
  isDateDisabled?: (date: Date) => boolean
  className?: string
}

const monthFormatter = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" })
const weekdayFormatter = new Intl.DateTimeFormat("pt-BR", { weekday: "short" })

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

function daysInMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
}

function isSameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString()
}

export function Calendar({ value, month = new Date(), onMonthChange, onSelect, isDateDisabled, className }: CalendarProps) {
  const currentMonth = startOfMonth(month)
  const firstDayIndex = currentMonth.getDay()
  const totalDays = daysInMonth(currentMonth)
  const weekdays = React.useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) =>
        weekdayFormatter.format(new Date(2024, 0, index + 7)).replace(".", "")
      ),
    []
  )
  const blanks = Array.from({ length: firstDayIndex })
  const days = Array.from({ length: totalDays }, (_, index) => new Date(currentMonth.getFullYear(), currentMonth.getMonth(), index + 1))

  return (
    <div className={cn("surface p-4", className)}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="title-kicker">Calendário</div>
          <div className="mt-1 text-base font-semibold text-foreground">
            {monthFormatter.format(currentMonth)}
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={() => onMonthChange?.(addMonths(currentMonth, -1))}
            aria-label="Mês anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={() => onMonthChange?.(addMonths(currentMonth, 1))}
            aria-label="Próximo mês"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-7 gap-2 text-center text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
        {weekdays.map((day) => (
          <div key={day} className="py-2">
            {day}
          </div>
        ))}
      </div>

      <div className="mt-2 grid grid-cols-7 gap-2">
        {blanks.map((_, index) => (
          <div key={`blank-${index}`} className="aspect-square rounded-xl border border-transparent" />
        ))}
        {days.map((day) => {
          const selected = value ? isSameDay(day, value) : false
          const disabled = isDateDisabled?.(day) ?? false
          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => {
                if (!disabled) {
                  onSelect?.(day)
                }
              }}
              aria-pressed={selected}
              disabled={disabled}
              className={cn(
                "aspect-square rounded-xl border text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20",
                disabled && "cursor-not-allowed border-border bg-muted/60 text-muted-foreground/50",
                selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : !disabled && "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              {day.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}
