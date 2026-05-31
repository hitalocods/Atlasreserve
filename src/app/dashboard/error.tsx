"use client"

import { AlertTriangle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function DashboardError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="page-shell py-10">
      <Card className="border-destructive/30 bg-destructive/5">
        <CardContent className="flex min-h-[20rem] flex-col items-center justify-center gap-4 p-6 text-center">
          <AlertTriangle className="h-8 w-8 text-destructive" />
          <div>
            <h2 className="text-lg font-semibold text-foreground">Não foi possível carregar o painel.</h2>
            <p className="mt-2 text-sm text-muted-foreground">Tente novamente para recuperar os dados da operação.</p>
          </div>
          <Button type="button" onClick={reset}>Tentar novamente</Button>
        </CardContent>
      </Card>
    </div>
  )
}
