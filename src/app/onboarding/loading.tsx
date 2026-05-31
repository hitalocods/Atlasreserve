import { Loader2 } from "lucide-react"

export default function OnboardingLoading() {
  return (
    <main className="page-shell flex min-h-screen items-center justify-center">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        Carregando onboarding...
      </div>
    </main>
  )
}
