type AuthMessage = {
  to: string
  subject: string
  text: string
  html?: string
}

export async function sendAuthMessage(message: AuthMessage) {
  const resendApiKey = process.env.RESEND_API_KEY
  const from = process.env.AUTH_EMAIL_FROM || 'IGNOU Study Guide <no-reply@ignoustudyguide.com>'

  if (resendApiKey) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: message.to,
        subject: message.subject,
        text: message.text,
        html: message.html,
      }),
    })

    if (!response.ok) {
      throw new Error('Auth email could not be sent')
    }

    return { delivered: true, devOnly: false }
  }

  if (process.env.NODE_ENV !== 'production') {
    console.info(`[auth email] ${message.subject} -> ${message.to}\n${message.text}`)
  }

  return { delivered: false, devOnly: process.env.NODE_ENV !== 'production' }
}

export function getAppBaseUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.APP_URL ||
    'http://localhost:3000'
  ).replace(/\/$/, '')
}
