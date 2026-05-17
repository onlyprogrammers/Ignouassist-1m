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

function isLocalOrigin(origin: string) {
  try {
    const { hostname } = new URL(origin)
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname.endsWith('.localhost')
  } catch {
    return false
  }
}

/** Canonical origin for Google OAuth redirect_uri (must match Google Cloud Console exactly). */
export function getGoogleOAuthRedirectOrigin(requestOrigin: string) {
  if (isLocalOrigin(requestOrigin)) {
    return requestOrigin.replace(/\/$/, '')
  }

  const configured =
    process.env.GOOGLE_OAUTH_REDIRECT_ORIGIN?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.APP_URL?.trim()

  if (configured) {
    return configured.replace(/\/$/, '')
  }

  return requestOrigin.replace(/\/$/, '')
}

export function getGoogleOAuthRedirectUri(requestOrigin: string) {
  return `${getGoogleOAuthRedirectOrigin(requestOrigin)}/api/auth/google/callback`
}
