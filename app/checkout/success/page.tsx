'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SlidingNavbar } from '@/components/sliding-navbar'
import { CheckCircle, Download, ArrowRight } from 'lucide-react'
import { useCart } from '@/lib/use-cart'

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { clearCart } = useCart()
  const sessionId = searchParams.get('session_id')

  useEffect(() => {
    if (sessionId) {
      // Clear cart after successful payment
      clearCart()
    }
  }, [sessionId, clearCart])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <SlidingNavbar />

      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="max-w-2xl mx-auto">
          {/* Success Message */}
          <Card className="border-0 shadow-2xl">
            <CardHeader className="text-center bg-gradient-to-r from-green-50 to-blue-50 border-b">
              <div className="flex justify-center mb-4">
                <CheckCircle className="h-16 w-16 text-green-600 animate-bounce" />
              </div>
              <CardTitle className="text-3xl text-green-700">Payment Successful!</CardTitle>
              <p className="text-gray-600 mt-2">Thank you for your purchase</p>
            </CardHeader>
            <CardContent className="p-6 lg:p-8 space-y-6">
              {/* Order Details */}
              <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Order Details</h3>
                <div className="space-y-2 text-sm">
                  {sessionId && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Session ID:</span>
                      <span className="font-mono text-gray-900">{sessionId.slice(0, 20)}...</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className="text-green-600 font-semibold">✓ Confirmed</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date:</span>
                    <span className="text-gray-900">{new Date().toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              {/* What's Next */}
              <div className="bg-green-50 rounded-lg border border-green-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Download className="h-5 w-5 text-green-600" />
                  What&apos;s Next?
                </h3>
                <ol className="space-y-2 text-sm text-gray-700">
                  <li className="flex gap-2">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-green-600 text-white text-xs flex items-center justify-center font-bold">1</span>
                    <span>Check your email for the download link</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-green-600 text-white text-xs flex items-center justify-center font-bold">2</span>
                    <span>Download your assignment materials</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-green-600 text-white text-xs flex items-center justify-center font-bold">3</span>
                    <span>Use the materials for your study/submission</span>
                  </li>
                </ol>
              </div>

              {/* Benefits */}
              <div className="bg-purple-50 rounded-lg border border-purple-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">You now have access to:</h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-center gap-2">
                    <span className="text-purple-600">✓</span>
                    <span>High-quality assignment solutions</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-purple-600">✓</span>
                    <span>24/7 access to your downloads</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-purple-600">✓</span>
                    <span>Premium support assistance</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-purple-600">✓</span>
                    <span>Money-back guarantee (7 days)</span>
                  </li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-4">
                <Link href="/assignments" className="block">
                  <Button className="w-full h-12 text-base">
                    <ArrowRight className="mr-2 h-5 w-5" />
                    Continue Shopping
                  </Button>
                </Link>
                <Link href="/" className="block">
                  <Button variant="outline" className="w-full h-12 text-base">
                    Back to Home
                  </Button>
                </Link>
              </div>

              {/* Support */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Need help?</span> Contact our support team at{' '}
                  <a href="mailto:support@ignouassi.com" className="text-blue-600 hover:underline">
                    support@ignouassi.com
                  </a>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
