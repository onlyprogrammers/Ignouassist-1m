"use client"

import { useState } from "react"
import type { ReactNode } from "react"
import { Loader2, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"

export type CartMaterial = {
  id: string
  title: string
  programme?: string | null
  courseCode?: string | null
  semester?: string | null
  materialType?: string | null
  pricePaise: number
  image?: string | null
}

const CART_KEY = "ignouStudyGuideCart"

export function readCart(): CartMaterial[] {
  if (typeof window === "undefined") return []

  try {
    const parsed = JSON.parse(window.localStorage.getItem(CART_KEY) || "[]")
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function writeCart(items: CartMaterial[]) {
  window.localStorage.setItem(CART_KEY, JSON.stringify(items))
  window.dispatchEvent(new Event("ignou-cart-updated"))
}

export function addToCart(item: CartMaterial) {
  const cart = readCart()
  if (!cart.some((existing) => existing.id === item.id)) {
    writeCart([...cart, item])
  }
}

export function removeFromCart(id: string) {
  writeCart(readCart().filter((item) => item.id !== id))
}

export function clearCart() {
  writeCart([])
}

export function AddToCartButton({
  item,
  className,
  size = "sm",
  label = "Add Cart",
}: {
  item: CartMaterial
  className?: string
  size?: "default" | "sm" | "lg" | "icon"
  label?: string
}) {
  const [added, setAdded] = useState(false)

  return (
    <Button
      type="button"
      size={size}
      variant="outline"
      className={className}
      onClick={() => {
        addToCart(item)
        setAdded(true)
      }}
    >
      <ShoppingCart className="h-3 w-3" />
      {label && <span>{added ? "Added" : label}</span>}
    </Button>
  )
}

export function CheckoutButton({
  materialIds,
  returnPath,
  className,
  children,
}: {
  materialIds: string[]
  returnPath: string
  className?: string
  children: ReactNode
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [paymentLink, setPaymentLink] = useState<{ url: string } | null>(null)

  async function checkout() {
    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materialIds, returnPath }),
      })
      const data = await response.json()

      if (data.url) {
        setPaymentLink({ url: data.url })
        return
      }

      setError(data.error || "Payment could not start")
    } catch {
      setError("Payment could not start")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={className}>
      <Button type="button" onClick={checkout} disabled={loading || materialIds.length === 0} className="w-full">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
        {loading ? "Starting payment..." : children}
      </Button>

      {paymentLink ? (
        <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
          <p className="font-semibold">Razorpay payment ready</p>
          <p className="mt-2">Open the Razorpay payment page to complete checkout; Razorpay may display its own QR there.</p>
          <Button asChild variant="outline" className="mt-2 w-full">
            <a href={paymentLink.url} target="_blank" rel="noopener noreferrer">
              Open Razorpay payment link
            </a>
          </Button>
          <p className="mt-2 text-xs text-gray-500">After payment, you will be redirected back to confirm access.</p>
        </div>
      ) : null}

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  )
}
