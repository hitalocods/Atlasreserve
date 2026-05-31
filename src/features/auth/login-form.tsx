"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowRight, Chrome, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getAuthErrorMessage } from "@/lib/supabase/auth-errors"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createSupabaseBrowserClient()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [isLoading, setIsLoading] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)
    setError(null)

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (signInError) {
      setError(getAuthErrorMessage(signInError.message))
      setIsLoading(false)
      return
    }

    const next = searchParams.get("next")
    const redirectTo = next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard"

    router.replace(redirectTo)
    router.refresh()
  }

  async function handleGoogleSignIn() {
    setError(null)
    setIsLoading(true)

    const redirectTo = `${window.location.origin}/auth/callback?next=/dashboard`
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
        <div className="text-sm font-medium text-primary">Entrar</div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Volte para o painel
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Entre para continuar gerenciando reservas, clientes e automações.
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
        ou entre com e-mail
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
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
            placeholder="Sua senha"
            autoComplete="current-password"
            required
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input type="checkbox" className="h-4 w-4 rounded border-border text-primary focus:ring-primary/20" />
            Lembrar acesso
          </label>

          <Link href="/entrar" className="text-sm font-medium text-primary hover:underline">
            Esqueci a senha
          </Link>
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <Button type="submit" className="h-11 w-full rounded-xl" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Entrando...
            </>
          ) : (
            <>
              Entrar
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Ainda não tem conta?{" "}
        <Link href="/cadastrar" className="font-medium text-primary hover:underline">
          Comece agora
        </Link>
      </p>
    </div>
  )
}
