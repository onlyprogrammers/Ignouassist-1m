// Cart item type
export interface CartItem {
  id: string
  title: string
  price: number
  code: string
  program: string
  type: "free" | "premium"
}

// Cart state type
export interface CartState {
  items: CartItem[]
  total: number
}

// Default cart state
export const DEFAULT_CART_STATE: CartState = {
  items: [],
  total: 0,
}

// Calculate total price
export function calculateCartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price, 0)
}

// Add item to cart
export function addToCart(state: CartState, item: CartItem): CartState {
  const existingItem = state.items.find(
    (cartItem) => cartItem.id === item.id
  )

  if (existingItem) {
    // Item already in cart, don't add duplicate
    return state
  }

  const newItems = [...state.items, item]
  return {
    items: newItems,
    total: calculateCartTotal(newItems),
  }
}

// Remove item from cart
export function removeFromCart(state: CartState, itemId: string): CartState {
  const newItems = state.items.filter((item) => item.id !== itemId)
  return {
    items: newItems,
    total: calculateCartTotal(newItems),
  }
}

// Clear cart
export function clearCart(): CartState {
  return DEFAULT_CART_STATE
}
