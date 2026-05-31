# AtlasReserve

SaaS de reservas premium construído com Next.js, Supabase, Tailwind CSS e Framer Motion.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Auth, Database, Storage e Realtime
- Server Actions
- Framer Motion
- Lucide React

## Rodar localmente

```bash
npm install
npm run dev
```

Crie `.env.local` com base em `.env.example`:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Supabase

O schema fica em `supabase/migrations`.

Para aplicar migrations no projeto remoto:

```bash
npx supabase login
npx supabase link --project-ref bcslvwaqvhzuadjfjbhm
npx supabase db push
```

## Fluxos principais

- Cadastro/login com Supabase Auth
- Onboarding com empresa, serviços, logo, banner e cores
- Dashboard com reservas, serviços, clientes, equipe e realtime
- Agenda pública por slug: `/{slug}`
- Reserva pública com seleção de serviço, profissional, data, horário e confirmação por WhatsApp

## Deploy na Vercel

Configure as variáveis no painel da Vercel:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL`

Depois conecte o repositório GitHub à Vercel e use o build padrão:

```bash
npm run build
```
