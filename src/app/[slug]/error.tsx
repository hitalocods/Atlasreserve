"use client"

import { AlertTriangle } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function PublicBookingError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="page-shell flex min-h-screen items-center justify-center">
      <div className="max-w-md rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-destructive" />
        <h1 className="mt-4 text-lg font-semibold text-foreground">Não foi possível carregar a agenda.</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Tente novamente em alguns instantes.</p>
        <Button type="button" className="mt-5" onClick={reset}>Tentar novamente</Button>
      </div>
    </main>
  )
}
