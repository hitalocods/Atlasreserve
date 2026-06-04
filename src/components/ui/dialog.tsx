"use client"

import * as React from "react"
import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type DialogContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
}

const DialogContext = React.createContext<DialogContextValue | null>(null)

function Dialog({
  open,
  onOpenChange,
  children
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}) {
  return <DialogContext.Provider value={{ open, setOpen: onOpenChange }}>{children}</DialogContext.Provider>
}

function DialogTrigger({ children }: { children: React.ReactNode }) {
  const context = React.useContext(DialogContext)

  if (!context) {
    throw new Error("DialogTrigger must be used within Dialog")
  }

  return (
    <button type="button" onClick={() => context.setOpen(true)}>
      {children}
    </button>
  )
}

function DialogContent({
  className,
  children
}: React.HTMLAttributes<HTMLDivElement>) {
  const context = React.useContext(DialogContext)
  const ref = React.useRef<HTMLDialogElement>(null)

  React.useEffect(() => {
    if (!ref.current || !context) return
    if (context.open && !ref.current.open) ref.current.showModal()
    else if (!context.open && ref.current.open) ref.current.close()
  }, [context?.open, context])

  React.useEffect(() => {
    const dialog = ref.current
    if (!dialog || !context) return

    const onCancel = (event: Event) => {
      event.preventDefault()
      context.setOpen(false)
    }

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (target === dialog) {
        context.setOpen(false)
      }
    }

    dialog.addEventListener("cancel", onCancel)
    dialog.addEventListener("click", onClick)

    return () => {
      dialog.removeEventListener("cancel", onCancel)
      dialog.removeEventListener("click", onClick)
    }
  }, [context])

  return (
    <dialog
      ref={ref}
      className={cn(
        "max-h-[calc(100dvh-2rem)] w-[min(92vw,42rem)] overflow-hidden rounded-2xl border border-border bg-card p-0 shadow-premium backdrop:bg-slate-950/35",
        className
      )}
    >
      {children}
    </dialog>
  )
}

function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex items-start justify-between gap-4 border-b border-border p-4 sm:p-6", className)} {...props} />
}

function DialogTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-lg font-semibold tracking-tight text-foreground", className)} {...props} />
}

function DialogDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("mt-1 text-sm leading-6 text-muted-foreground", className)} {...props} />
}

function DialogBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("max-h-[calc(100dvh-14rem)] overflow-y-auto p-4 sm:p-6", className)} {...props} />
}

function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col-reverse gap-3 border-t border-border p-4 [&>*]:w-full sm:flex-row sm:items-center sm:justify-end sm:p-6 sm:[&>*]:w-auto",
        className
      )}
      {...props}
    />
  )
}

function DialogClose({ children = <X className="h-4 w-4" /> }: { children?: React.ReactNode }) {
  const context = React.useContext(DialogContext)

  if (!context) {
    throw new Error("DialogClose must be used within Dialog")
  }

  return (
    <Button variant="outline" size="icon-sm" onClick={() => context.setOpen(false)} aria-label="Fechar modal">
      {children}
    </Button>
  )
}

export { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter, DialogClose }
