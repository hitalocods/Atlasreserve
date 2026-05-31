import Link from "next/link"

import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="page-shell flex min-h-[70vh] items-center justify-center py-16">
      <div className="max-w-lg text-center">
        <div className="text-sm font-medium text-primary">404</div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Esta página não existe.
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          O caminho pode ter mudado ou a rota ainda não foi criada. Volte para a página inicial para
          continuar navegando.
        </p>
        <div className="mt-8">
          <Button asChild size="lg">
            <Link href="/">Voltar para a página inicial</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
