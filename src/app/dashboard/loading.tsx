import { Loader2 } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"

export default function DashboardLoading() {
  return (
    <div className="page-shell py-10">
      <Card>
        <CardContent className="flex min-h-[24rem] items-center justify-center gap-3 p-6 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          Carregando painel...
        </CardContent>
      </Card>
    </div>
  )
}
