"use client"

import { AlertTriangle } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function OnboardingError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="page-shell flex min-h-screen items-center justify-center">
      <div className="max-w-md rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-destructive" />
        <h2 className="mt-4 text-lg font-semibold text-foreground">Não foi possível carregar o onboarding.</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Tente novamente para continuar a configuração da empresa.</p>
        <Button type="button" className="mt-5" onClick={reset}>Tentar novamente</Button>
      </div>
    </main>
  )
}
