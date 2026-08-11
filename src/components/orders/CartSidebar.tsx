'use client'
// src/components/orders/CartSidebar.tsx

import { formatCurrency } from '@/lib/utils'

export interface CartItem {
  product_id: string
  product_name: string
  unit_price: number
  quantity: number
}

interface CartSidebarProps {
  cart: CartItem[]
  onUpdateQuantity: (productId: string, quantity: number) => void
  onRemoveItem: (productId: string) => void
  onClearCart: () => void
  total: number
}

export function CartSidebar({
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  total,
}: CartSidebarProps) {
  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-gray-400">
        <div className="text-4xl mb-2">🛒</div>
        <p className="text-sm">No items yet</p>
        <p className="text-xs mt-1">Add products from the catalog</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {cart.map((item) => (
        <div key={item.product_id} className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {item.product_name}
            </p>
            <p className="text-xs text-gray-500">
              {formatCurrency(item.unit_price)} × {item.quantity}
            </p>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() =>
                onUpdateQuantity(item.product_id, item.quantity - 1)
              }
              className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-xs font-bold flex items-center justify-center"
            >
              −
            </button>
            <span className="w-6 text-center text-sm font-semibold">
              {item.quantity}
            </span>
            <button
              onClick={() =>
                onUpdateQuantity(item.product_id, item.quantity + 1)
              }
              className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-xs font-bold flex items-center justify-center"
            >
              +
            </button>
          </div>

          <div className="text-right">
            <p className="text-sm font-semibold text-gray-900">
              {formatCurrency(item.unit_price * item.quantity)}
            </p>
            <button
              onClick={() => onRemoveItem(item.product_id)}
              className="text-xs text-red-400 hover:text-red-600"
            >
              remove
            </button>
          </div>
        </div>
      ))}

      <div className="border-t pt-3 mt-1">
        <div className="flex justify-between items-center">
          <span className="font-semibold text-gray-700">Total</span>
          <span className="font-bold text-lg text-gray-900">
            {formatCurrency(total)}
          </span>
        </div>
        <button
          onClick={onClearCart}
          className="text-xs text-gray-400 hover:text-gray-600 mt-2"
        >
          Clear cart
        </button>
      </div>
    </div>
  )
}
