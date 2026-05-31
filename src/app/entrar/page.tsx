import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthShell } from "@/features/auth/auth-shell"
import { LoginForm } from "@/features/auth/login-form"

export const metadata: Metadata = {
  title: "Entrar",
  description: "Acesse sua conta AtlasReserve."
}

export default function EntrarPage() {
  return (
    <AuthShell
      eyebrow="Acesso rápido"
      title="Entre e volte para o painel"
      description="Faça login para continuar operando reservas, mensagens e relatórios em uma experiência limpa e premium."
    >
      <Suspense fallback={<div className="text-sm text-muted-foreground">Carregando acesso...</div>}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  )
}
