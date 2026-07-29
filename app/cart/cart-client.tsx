"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Download, Loader2, ShieldCheck, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CheckoutButton, CartMaterial, clearCart, readCart, removeFromCart, writeCart } from "@/components/material-actions"
import { PaymentDownloads } from "@/components/payment-downloads"
import { getMaterialPath } from "@/lib/seo"
import { materialThumbnailSrc } from "@/lib/thumbnail-url"

type DbMaterial = {
  id: string
  title: string
  material_type: string
  programme: string | null
  course_code: string | null
  semester: string | null
  price_paise: number
  file_url: string
  preview_url: string | null
  thumbnail_url?: string | null
}

export default function CartClient() {
  const searchParams = useSearchParams()
  const [items, setItems] = useState<CartMaterial[]>([])
  const [resolved, setResolved] = useState<Record<string, DbMaterial>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (searchParams.get("payment") === "success") {
      clearCart()
    }

    const stored = readCart()
    setItems(stored)

    if (stored.length === 0) {
      setLoading(false)
      return
    }

    fetch(`/api/materials?ids=${encodeURIComponent(stored.map((item) => item.id).join(","))}`)
      .then((response) => response.json())
      .then((data) => {
        const rows: DbMaterial[] = data.materials || []
        setResolved(Object.fromEntries(rows.map((row) => [row.id, row])))
      })
      .catch(() => setResolved({}))
      .finally(() => setLoading(false))
  }, [searchParams])

  const displayItems = useMemo(() => {
    return items.map((item) => {
      const dbItem = resolved[item.id]
      return {
        ...item,
        title: dbItem?.title || item.title,
        programme: dbItem?.programme ?? item.programme,
        courseCode: dbItem?.course_code ?? item.courseCode,
        semester: dbItem?.semester ?? item.semester,
        materialType: dbItem?.material_type ?? item.materialType,
        pricePaise: dbItem?.price_paise ?? item.pricePaise,
        fileUrl: dbItem?.file_url,
        image: dbItem ? materialThumbnailSrc(dbItem) || item.image : item.image,
      }
    })
  }, [items, resolved])

  const paidItems = displayItems.filter((item) => item.pricePaise > 0)
  const totalPaise = paidItems.reduce((sum, item) => sum + item.pricePaise, 0)

  function remove(id: string) {
    removeFromCart(id)
    setItems(readCart())
  }

  function emptyCart() {
    clearCart()
    setItems([])
    setResolved({})
  }

  function syncResolvedCart() {
    writeCart(displayItems.map(({ fileUrl, ...item }) => item))
  }

  if (loading) {
    return (
      <div className="container mx-auto flex items-center justify-center px-4 py-16 text-blue-600">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading cart...
      </div>
    )
  }

  return (
    <section className="container mx-auto grid gap-6 px-4 py-6 sm:py-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        {searchParams.get("payment") === "success" && (
          <PaymentDownloads
            sessionId={
              searchParams.get("session_id")
              || searchParams.get("razorpay_payment_link_id")
              || undefined
            }
          />
        )}
        {searchParams.get("payment") === "cancelled" && (
          <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
            Payment was cancelled. Your cart is still saved.
          </div>
        )}

        {displayItems.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 bg-white p-6 text-center shadow-sm sm:p-10">
            <h2 className="text-lg font-semibold text-gray-900">Your cart is empty</h2>
            <p className="mt-2 text-sm text-gray-600">Add study materials from the marketplace or assignment pages.</p>
            <Button asChild className="mt-5">
              <Link href="/materials">Browse Marketplace</Link>
            </Button>
          </div>
        ) : (
          displayItems.map((item) => (
            <article key={item.id} className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm sm:p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 gap-3">
                  <Link href={getMaterialPath({
                    id: item.id,
                    title: item.title,
                    material_type: item.materialType,
                    programme: item.programme,
                    course_code: item.courseCode,
                    semester: item.semester,
                  })} className="block h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
                    <img
                      src={item.image || "/placeholder.svg"}
                      alt={`${item.title} thumbnail`}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                    {item.materialType && <span className="rounded-md bg-blue-50 px-2 py-1 text-blue-700">{item.materialType}</span>}
                    {item.programme && <span>{item.programme}</span>}
                    {item.courseCode && <span>{item.courseCode}</span>}
                    {item.semester && <span>{item.semester}</span>}
                  </div>
                  <Link href={getMaterialPath({
                    id: item.id,
                    title: item.title,
                    material_type: item.materialType,
                    programme: item.programme,
                    course_code: item.courseCode,
                    semester: item.semester,
                  })} className="line-clamp-2 font-semibold text-gray-900 hover:text-blue-600">
                    {item.title}
                  </Link>
                  <p className="mt-2 text-sm font-bold text-gray-900">
                    {item.pricePaise > 0 ? `Rs ${item.pricePaise / 100}` : "Free"}
                  </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
                  {item.pricePaise === 0 && item.fileUrl && (
                    <Button asChild size="sm" className="bg-emerald-600 hover:bg-emerald-700">
                      <a href={`/api/materials/${item.id}/download`} download>
                        <Download className="h-4 w-4" />
                        Download
                      </a>
                    </Button>
                  )}
                  <Button size="sm" variant="outline" className="bg-transparent" onClick={() => remove(item.id)}>
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </Button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {displayItems.length > 0 && (
        <aside className="h-fit rounded-lg border border-gray-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <h2 className="text-lg font-semibold text-gray-900">Order summary</h2>
          </div>
          <div className="mt-4 space-y-2 text-sm text-gray-600">
            <div className="flex justify-between">
              <span>Paid items</span>
              <span>{paidItems.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Total</span>
              <span className="font-bold text-gray-900">Rs {totalPaise / 100}</span>
            </div>
          </div>
          {paidItems.length > 0 ? (
            <CheckoutButton
              materialIds={paidItems.map((item) => item.id)}
              returnPath="/cart"
              className="mt-5"
            >
              Pay with Razorpay
            </CheckoutButton>
          ) : (
            <p className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              All items in this cart are free. Use the download button beside each material.
            </p>
          )}
          <Button
            variant="outline"
            className="mt-3 w-full bg-transparent"
            onClick={() => {
              syncResolvedCart()
              emptyCart()
            }}
          >
            Clear Cart
          </Button>
        </aside>
      )}
    </section>
  )
}
