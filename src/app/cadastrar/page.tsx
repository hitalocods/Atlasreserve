import type { Metadata } from "next"

import { AuthShell } from "@/features/auth/auth-shell"
import { RegisterForm } from "@/features/auth/register-form"

export const metadata: Metadata = {
  title: "Cadastrar",
  description: "Crie sua conta AtlasReserve."
}

export default function CadastrarPage() {
  return (
    <AuthShell
      eyebrow="Teste grátis"
      title="Comece com 7 dias grátis"
      description="Crie sua conta para experimentar a AtlasReserve sem cartão de crédito e com onboarding guiado."
    >
      <RegisterForm />
    </AuthShell>
  )
}
