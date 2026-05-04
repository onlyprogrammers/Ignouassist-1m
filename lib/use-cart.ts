'use client'

import { useEffect, useState } from 'react'
import {
  CartState,
  CartItem,
  DEFAULT_CART_STATE,
  addToCart,
  removeFromCart,
  clearCart,
  calculateCartTotal,
} from './cart-context'

const CART_STORAGE_KEY = 'ignou-cart'

export function useCart() {
  const [cartState, setCartState] = useState<CartState>(DEFAULT_CART_STATE)
  const [isLoading, setIsLoading] = useState(true)

  // Initialize cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY)
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart)
        setCartState(parsed)
      } catch (error) {
        console.error('Failed to parse cart from localStorage:', error)
        setCartState(DEFAULT_CART_STATE)
      }
    }
    setIsLoading(false)
  }, [])

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartState))
    }
  }, [cartState, isLoading])

  const handleAddToCart = (item: CartItem) => {
    setCartState((prev) => addToCart(prev, item))
  }

  const handleRemoveFromCart = (itemId: string) => {
    setCartState((prev) => removeFromCart(prev, itemId))
  }

  const handleClearCart = () => {
    setCartState(DEFAULT_CART_STATE)
    localStorage.removeItem(CART_STORAGE_KEY)
  }

  return {
    items: cartState.items,
    total: cartState.total,
    itemCount: cartState.items.length,
    addToCart: handleAddToCart,
    removeFromCart: handleRemoveFromCart,
    clearCart: handleClearCart,
    isLoading,
  }
}
