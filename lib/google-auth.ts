function isPlaceholder(value: string) {
  const normalized = value.trim().toLowerCase()
  return (
    normalized.startsWith('your-') ||
    normalized.includes('change_me') ||
    normalized.includes('example.com')
  )
}

export function isGoogleOAuthConfigured() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim()
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim()
  if (!clientId || !clientSecret) return false
  if (isPlaceholder(clientId) || isPlaceholder(clientSecret)) return false
  return true
}

export function getGoogleOAuthRedirectUri(origin: string) {
  return `${origin.replace(/\/$/, '')}/api/auth/google/callback`
}
