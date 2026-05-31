export function getAuthErrorMessage(message?: string | null) {
  const normalized = message?.toLowerCase() ?? ""

  if (normalized.includes("invalid login credentials")) {
    return "E-mail ou senha incorretos."
  }

  if (normalized.includes("email not confirmed")) {
    return "Este e-mail ainda não foi confirmado. Desative a confirmação no Supabase ou confirme o usuário."
  }

  if (normalized.includes("user already registered") || normalized.includes("already registered")) {
    return "Este e-mail já está cadastrado. Entre com sua senha para continuar."
  }

  if (normalized.includes("password")) {
    return "A senha não atende aos requisitos mínimos."
  }

  if (normalized.includes("rate limit") || normalized.includes("too many")) {
    return "Muitas tentativas em sequência. Aguarde alguns minutos e tente novamente."
  }

  return message || "Não foi possível concluir a autenticação. Tente novamente."
}
