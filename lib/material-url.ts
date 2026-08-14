export function isLikelyPdfUrl(url: string) {
  return /\.pdf($|[?#])/i.test(url) || url.includes('/viewFile/')
}

export function isLikelyImageUrl(url: string) {
  return /\.(?:avif|gif|jpe?g|png|svg|webp)($|[?#])/i.test(url)
}
