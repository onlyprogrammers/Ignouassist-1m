import type { Metadata } from "next"
import { SlidingNavbar } from "@/components/sliding-navbar"
import CartClient from "./cart-client"

export const metadata: Metadata = {
  title: "Cart | IGNOU Study Guide",
  description: "Review IGNOU study materials in your cart before checkout or download.",
  alternates: { canonical: "/cart" },
}

export default function CartPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <SlidingNavbar />
      <section className="bg-white border-b">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900">Cart</h1>
          <p className="mt-2 text-gray-600">Review selected materials before payment.</p>
        </div>
      </section>
      <CartClient />
    </main>
  )
}
