# Cart & Payment Implementation Guide

## Overview
This document describes the new cart functionality and payment integration added to the IGNOU Study Guide platform.

## New Features Implemented

### 1. **Shopping Cart System**
- ✅ Add items to cart from assignment cards
- ✅ View cart with all items
- ✅ Remove items from cart
- ✅ Cart persists across page reloads (localStorage)
- ✅ Real-time cart count in navbar

### 2. **Checkout & Payment**
- ✅ Stripe integration for secure payments
- ✅ "Buy Now" button navigates to cart page
- ✅ Checkout process with order summary
- ✅ Success page after payment
- ✅ Loading states during operations

### 3. **User Experience Improvements**
- ✅ Loading indicators while fetching data
- ✅ Cart badge in navbar showing item count
- ✅ Loading skeletons for product cards
- ✅ Error handling and messaging
- ✅ Responsive design for mobile & desktop

## Files Created/Modified

### New Files Created:
1. **`lib/cart-context.ts`** - Cart state management utilities
   - CartItem interface
   - CartState interface
   - Functions: addToCart, removeFromCart, clearCart, calculateCartTotal

2. **`lib/use-cart.ts`** - Custom React hook for cart
   - useCart() hook with localStorage persistence
   - Methods: addToCart, removeFromCart, clearCart
   - Loading state management

3. **`app/cart/page.tsx`** - Shopping cart page
   - Display cart items
   - Remove items functionality
   - Order summary panel
   - Checkout button (calls Stripe API)
   - Error handling and messaging

4. **`app/checkout/success/page.tsx`** - Payment success page
   - Order confirmation display
   - Download instructions
   - Support information
   - Links to continue shopping

5. **`components/product-card-skeleton.tsx`** - Loading skeletons
   - ProductCardSkeleton component
   - ProductGridSkeleton component for multiple items

### Modified Files:
1. **`components/product-card.tsx`**
   - Added useState for loading state
   - Integrated useCart hook
   - Changed "Buy Now" button to add-to-cart functionality
   - Added loading spinner to "Buy Now" button
   - Navigate to cart after adding item

2. **`components/sliding-navbar.tsx`**
   - Added useCart hook integration
   - Added cart button in desktop navigation
   - Added cart button in mobile navigation
   - Shows item count as badge

3. **`app/api/payments/checkout/route.ts`**
   - Updated success URL to `/checkout/success?session_id={CHECKOUT_SESSION_ID}`
   - Changed cancel URL from materials page to cart

## How It Works

### Adding to Cart Flow:
```
1. User clicks "Buy Now" button on assignment card
2. Product added to cart via useCart hook
3. Cart persisted to localStorage
4. Loading spinner shows briefly
5. User redirected to /cart page
6. Cart badge in navbar updates
```

### Checkout Flow:
```
1. User reviews items in /cart page
2. User clicks "Proceed to Checkout"
3. API call to /api/payments/checkout
4. Stripe checkout session created
5. User redirected to Stripe payment page
6. After successful payment → /checkout/success page
7. Cart cleared automatically
```

### Cart Persistence:
```
- Cart stored in localStorage with key: "ignou-cart"
- Automatically restored on page reload
- Cleared after successful payment
```

## API Endpoints

### POST `/api/payments/checkout`
Creates a Stripe checkout session for cart items.

**Request Body:**
```json
{
  "materialId": "string"
}
```

**Response:**
```json
{
  "url": "https://checkout.stripe.com/..." // Stripe checkout URL
}
```

## Component Usage

### useCart Hook:
```typescript
import { useCart } from '@/lib/use-cart'

function MyComponent() {
  const { items, total, addToCart, removeFromCart, clearCart, itemCount } = useCart()
  
  // Use in your component
}
```

### Adding Item to Cart:
```typescript
const cartItem: CartItem = {
  id: "assignment-1",
  title: "BCSL-045 Assignment",
  price: 10,
  code: "BCSL-045",
  program: "BCA",
  type: "premium"
}

addToCart(cartItem)
```

## Loading States

The implementation includes loading indicators for:
1. **Adding to Cart**: Spinner in "Buy Now" button
2. **Checkout Process**: Spinner during payment initiation
3. **Cart Loading**: Full page loader while cart initializes
4. **Product Cards**: Skeleton loaders for product grids

## Error Handling

- Invalid cart state gracefully handled
- Checkout errors display user-friendly messages
- Network errors handled with retry options
- Missing Stripe configuration warnings

## Security Considerations

1. **Stripe Integration**:
   - Uses Stripe API with secret key (server-side only)
   - No sensitive data exposed to client
   - Uses environment variable: `STRIPE_SECRET_KEY`

2. **Cart Data**:
   - Stored in localStorage (client-safe)
   - Only contains product info, no payment data
   - Payment handled entirely by Stripe

3. **Input Validation**:
   - Material ID validated on server
   - Item IDs validated before checkout
   - Proper error responses

## Environment Variables Required

```
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_SITE_URL=https://yourdomain.com (optional)
```

## Testing the Implementation

### Test Flow:
1. Navigate to `/assignments`
2. Click "Buy Now" on any premium item
3. Review cart at `/cart`
4. Click "Proceed to Checkout"
5. Complete Stripe test payment (use: 4242 4242 4242 4242, any future date, any CVC)
6. Verify success page shows `/checkout/success`
7. Verify cart is cleared

### Test Cases:
- ✅ Add single item to cart
- ✅ Add multiple items to cart
- ✅ Remove item from cart
- ✅ Cart persists on page reload
- ✅ Checkout initiates payment
- ✅ Success page displays after payment
- ✅ Cart badge updates correctly
- ✅ Error handling works as expected

## Future Improvements

- [ ] Multiple items checkout (batch Stripe session)
- [ ] Coupon/discount codes
- [ ] Cart item quantity management
- [ ] Wishlist functionality
- [ ] Order history in user dashboard
- [ ] Email receipt after payment
- [ ] Refund management portal
- [ ] Analytics integration

## Troubleshooting

### Cart items not persisting:
- Check browser localStorage is enabled
- Check browser console for errors
- Clear cache and reload

### Checkout fails:
- Verify STRIPE_SECRET_KEY is set
- Check Stripe API keys are valid
- Verify materialId exists in database
- Check network console for error details

### Items not updating in navbar:
- useCart hook may still be loading
- Check useCart() isLoading state
- Refresh page if stuck

## Support

For issues or questions:
- Check console logs for errors
- Review network requests in DevTools
- Contact: support@ignouassi.com
