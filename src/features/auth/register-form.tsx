"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Chrome, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getAuthErrorMessage } from "@/lib/supabase/auth-errors"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"

export function RegisterForm() {
  const router = useRouter()
  const supabase = createSupabaseBrowserClient()
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [isLoading, setIsLoading] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)
    setError(null)

    const {
      data: signUpData,
      error: signUpError
    } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name
        }
      }
    })

    if (signUpError) {
      setError(getAuthErrorMessage(signUpError.message))
      setIsLoading(false)
      return
    }

    if (!signUpData.session) {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (signInError) {
        setError("Conta criada, mas a sessão ainda não foi iniciada. Entre com seu e-mail e senha.")
        setIsLoading(false)
        return
      }
    }

    router.replace("/onboarding")
    router.refresh()
  }

  async function handleGoogleSignIn() {
    setError(null)
    setIsLoading(true)

    const redirectTo = `${window.location.origin}/auth/callback?next=/onboarding`
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo
      }
    })

    if (oauthError) {
      setError(getAuthErrorMessage(oauthError.message))
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm font-medium text-primary">Cadastro</div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Crie sua conta gratuita
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Leve seu negócio para um fluxo premium em poucos minutos, com 7 dias grátis e sem cartão de crédito.
        </p>
      </div>

      <div className="grid gap-3">
        <Button
          type="button"
          variant="outline"
          className="h-11 w-full rounded-xl"
          onClick={handleGoogleSignIn}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Chrome className="h-4 w-4" />}
          Continuar com Google
        </Button>
      </div>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        ou cadastre-se com e-mail
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-2">
          <label htmlFor="name" className="text-sm font-medium text-foreground">
            Nome
          </label>
          <Input
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Seu nome"
            autoComplete="name"
            required
          />
        </div>

        <div className="grid gap-2">
          <label htmlFor="email" className="text-sm font-medium text-foreground">
            E-mail
          </label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="voce@empresa.com"
            autoComplete="email"
            required
          />
        </div>

        <div className="grid gap-2">
          <label htmlFor="password" className="text-sm font-medium text-foreground">
            Senha
          </label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Crie uma senha"
            autoComplete="new-password"
            required
          />
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <Button type="submit" className="h-11 w-full rounded-xl" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Criando conta...
            </>
          ) : (
            <>
              Criar conta
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Já tem conta?{" "}
        <Link href="/entrar" className="font-medium text-primary hover:underline">
          Entrar
        </Link>
      </p>
    </div>
  )
}
