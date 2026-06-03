"use client"

import { useState } from "react"
import type { ReactNode } from "react"
import { Loader2, ShoppingCart, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { appToast } from "@/components/app-toast"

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
  if (cart.some((existing) => existing.id === item.id)) {
    appToast.info("This item is already in your cart.")
    return
  }
  writeCart([...cart, item])
  appToast.success("Added to cart!")
}

export function removeFromCart(id: string) {
  writeCart(readCart().filter((item) => item.id !== id))
}

export function clearCart() {
  writeCart([])
}

// ── Add to Cart Button ────────────────────────────────────────────────────────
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

// ── Checkout Button ───────────────────────────────────────────────────────────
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
  const [paymentLink, setPaymentLink] = useState<{ url: string } | null>(null)

  async function checkout() {
    setLoading(true)
    setPaymentLink(null)

    try {
      const response = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materialIds, returnPath }),
      })
      const data = await response.json()

      if (data.free) {
        appToast.success("These materials are free — enjoy!")
        window.location.href = data.url
        return
      }

      if (data.url) {
        setPaymentLink({ url: data.url })
        appToast.success("Payment link ready — tap below to complete checkout.")
        return
      }

      // friendly error messages
      const raw = (data.error || "Payment could not start").toLowerCase()
      let friendly = data.error || "Payment could not start."

      if (raw.includes("already") || raw.includes("purchased") || raw.includes("duplicate")) {
        friendly = "You've already purchased this assignment. Go to My Purchases to download it."
        appToast.warn(friendly)
      } else if (raw.includes("sign in") || raw.includes("login") || raw.includes("unauthorized") || response.status === 401) {
        friendly = "Please sign in or create an account before purchasing."
        appToast.warn(friendly)
      } else if (raw.includes("not found") || response.status === 404) {
        friendly = "This material is no longer available."
        appToast.error(friendly)
      } else if (raw.includes("razorpay") || raw.includes("payment gateway") || response.status >= 500) {
        friendly = "Payment gateway is unavailable right now. Please try again in a moment."
        appToast.error(friendly)
      } else {
        appToast.error(friendly)
      }
    } catch {
      appToast.error("Something went wrong. Please check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={className}>
      <Button
        type="button"
        onClick={checkout}
        disabled={loading || materialIds.length === 0}
        className="w-full"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
        {loading ? "Starting payment…" : children}
      </Button>

      {paymentLink && (
        <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
          <p className="font-semibold mb-1">Razorpay payment ready</p>
          <p className="text-xs text-blue-600 mb-3">Complete your payment on the Razorpay page. You'll be redirected back after.</p>
          <Button asChild className="w-full bg-blue-600 hover:bg-blue-700 text-white">
            <a href={paymentLink.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" />
              Open Razorpay Payment
            </a>
          </Button>
        </div>
      )}
    </div>
  )
}
