'use client'
// src/components/orders/ProductCard.tsx

import { cn, formatCurrency } from '@/lib/utils'
import type { Product } from '@/types/index'

interface ProductCardProps {
  product: Product
  quantity: number
  onAdd: () => void
  onRemove: () => void
}

export function ProductCard({
  product,
  quantity,
  onAdd,
  onRemove,
}: ProductCardProps) {
  const inCart = quantity > 0
  const outOfStock = product.stock_quantity === 0

  return (
    <div
      className={cn(
        'relative bg-white rounded-xl border-2 p-4 transition-all',
        inCart
          ? 'border-blue-500 shadow-md'
          : 'border-gray-200 hover:border-gray-300',
        outOfStock && 'opacity-50'
      )}
    >
      {inCart && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
          <span className="text-white text-xs font-bold">{quantity}</span>
        </div>
      )}

      <div className="mb-3">
        <p className="font-medium text-gray-900 text-sm leading-tight">
          {product.product_name}
        </p>
        <p className="text-blue-600 font-semibold mt-1">
          {formatCurrency(product.price)}
        </p>
        <p className="text-xs text-gray-400 mt-0.5">
          Stock: {product.stock_quantity}
        </p>
      </div>

      {outOfStock ? (
        <div className="text-center text-xs text-red-500 font-medium py-1">
          Out of Stock
        </div>
      ) : (
        <div className="flex items-center gap-2">
          {quantity > 0 ? (
            <>
              <button
                onClick={onRemove}
                className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-600 transition-colors"
              >
                −
              </button>
              <span className="flex-1 text-center font-semibold text-gray-900">
                {quantity}
              </span>
              <button
                onClick={onAdd}
                className="w-8 h-8 rounded-lg bg-blue-500 hover:bg-blue-600 flex items-center justify-center font-bold text-white transition-colors"
              >
                +
              </button>
            </>
          ) : (
            <button
              onClick={onAdd}
              className="w-full py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 text-sm font-medium transition-colors"
            >
              Add
            </button>
          )}
        </div>
      )}
    </div>
  )
}
