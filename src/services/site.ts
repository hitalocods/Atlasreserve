import type { Feature, Metric, NavItem, PricingPlan } from "@/types/site"

export const navigation: NavItem[] = [
  { label: "Recursos", href: "#recursos" },
  { label: "Como funciona", href: "#como-funciona" },
  { label: "Preços", href: "#planos" },
  { label: "Contato", href: "#contato" }
]

export const features: Feature[] = [
  {
    title: "Agenda inteligente",
    description: "Visualize ocupação, evite conflitos e reduza atrito em cada novo agendamento.",
    icon: "CalendarCheck"
  },
  {
    title: "Automação de mensagens",
    description: "Confirmações, lembretes e reengajamento com fluxos preparados para escala.",
    icon: "MessageSquareMore"
  },
  {
    title: "Relatórios claros",
    description: "Acompanhe receita, taxa de ocupação e conversão sem ruído visual.",
    icon: "ChartColumn"
  },
  {
    title: "Times e permissões",
    description: "Organize acesso por função, unidade e operação sem complicar o dia a dia.",
    icon: "Users"
  }
]

export const metrics: Metric[] = [
  { label: "Reservas hoje", value: "23", delta: "+16%", tone: "positive" },
  { label: "Faturamento", value: "R$ 1.890", delta: "+24%", tone: "positive" },
  { label: "Ocupação", value: "78%", delta: "+8%", tone: "neutral" },
  { label: "Cancelamentos", value: "2", delta: "-12%", tone: "negative" }
]

export const pricingPlans: PricingPlan[] = [
  {
    name: "Iniciante",
    price: "R$49/mês",
    description: "Ideal para pequenos negócios.",
    features: [
      "Até 2 pessoas na equipe",
      "Agendamento inteligente",
      "Reservas online",
      "Confirmações por WhatsApp",
      "Suporte básico"
    ]
  },
  {
    name: "Pro",
    price: "R$99/mês",
    description: "Para negócios em crescimento.",
    features: [
      "Até 10 pessoas na equipe",
      "Automações",
      "Painel de análises",
      "Suporte prioritário",
      "Agendamento avançado"
    ],
    highlighted: true
  },
  {
    name: "Empresarial",
    price: "R$199/mês",
    description: "Operações com múltiplas unidades.",
    features: [
      "Equipe ilimitada",
      "Análises avançadas",
      "Permissões por equipe",
      "Fluxos personalizados",
      "Suporte premium"
    ]
  }
]
