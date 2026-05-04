'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SlidingNavbar } from '@/components/sliding-navbar'
import { useCart } from '@/lib/use-cart'
import { X, ShoppingCart, ArrowLeft, Loader } from 'lucide-react'

export default function CartPage() {
  const { items, total, removeFromCart, clearCart, isLoading } = useCart()
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <SlidingNavbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Loading cart...</p>
          </div>
        </div>
      </div>
    )
  }

  const handleCheckout = async () => {
    if (items.length === 0) {
      setError('Your cart is empty')
      return
    }

    setIsProcessing(true)
    setError(null)

    try {
      // Find the first premium item to checkout (or you can modify this to handle multiple items)
      const firstPremiumItem = items.find((item) => item.type === 'premium')

      if (!firstPremiumItem) {
        setError('No premium items in cart')
        return
      }

      // Call the checkout API
      const response = await fetch('/api/payments/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ materialId: firstPremiumItem.id }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Failed to initiate checkout')
        return
      }

      if (data.free) {
        // Handle free item
        router.push(data.url)
        clearCart()
      } else if (data.url) {
        // Redirect to Stripe checkout
        window.location.href = data.url
      } else {
        setError('Invalid response from server')
      }
    } catch (err) {
      console.error('Checkout error:', err)
      setError('Failed to process checkout. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <SlidingNavbar />

      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-4 lg:py-6">
          <div className="flex items-center gap-2 mb-3">
            <Link href="/assignments" className="text-blue-600 hover:text-blue-800 flex items-center gap-1">
              <ArrowLeft className="h-4 w-4" />
              Back to Assignments
            </Link>
          </div>
          <h1 className="text-xl lg:text-3xl font-bold text-gray-900">Shopping Cart</h1>
          <p className="text-gray-600 text-sm lg:text-base mt-2">Review your items before checkout</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 lg:py-8">
        {items.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Add some assignments to get started</p>
            <Link href="/assignments">
              <Button>Continue Shopping</Button>
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <Card key={item.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-gray-900">{item.code}</h3>
                          <Badge variant={item.type === 'free' ? 'secondary' : 'default'}>
                            {item.type.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{item.title}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>{item.program}</span>
                          <span className="text-lg font-semibold text-gray-900">₹{item.price}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <X className="h-5 w-5 text-red-600" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Checkout Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-4 shadow-lg">
                <CardHeader className="border-b bg-blue-50">
                  <CardTitle className="text-lg">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-4">
                    {/* Items Summary */}
                    <div className="space-y-2 pb-4 border-b">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Items:</span>
                        <span className="font-semibold text-gray-900">{items.length}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Subtotal:</span>
                        <span className="font-semibold text-gray-900">₹{total.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Free Items Note */}
                    {items.some((item) => item.type === 'free') && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <p className="text-sm text-green-700">
                          {items.filter((item) => item.type === 'free').length} free item(s) included
                        </p>
                      </div>
                    )}

                    {/* Total */}
                    <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-gray-900">Total:</span>
                        <span className="text-2xl font-bold text-blue-600">₹{total.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                        <p className="text-sm text-red-700">{error}</p>
                      </div>
                    )}

                    {/* Checkout Button */}
                    <Button
                      onClick={handleCheckout}
                      disabled={isProcessing || items.length === 0}
                      className="w-full h-12 text-base"
                    >
                      {isProcessing ? (
                        <>
                          <Loader className="mr-2 h-5 w-5 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="mr-2 h-5 w-5" />
                          Proceed to Checkout
                        </>
                      )}
                    </Button>

                    {/* Continue Shopping */}
                    <Link href="/assignments" className="block">
                      <Button variant="outline" className="w-full">
                        Continue Shopping
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Security & Info */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-gray-900 mb-2 text-sm">Secure Checkout</h4>
                <ul className="space-y-1 text-xs text-gray-600">
                  <li>✓ Powered by Stripe</li>
                  <li>✓ Secure payment processing</li>
                  <li>✓ Instant access after payment</li>
                  <li>✓ Money-back guarantee</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
