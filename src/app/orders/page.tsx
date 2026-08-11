'use client'
// src/app/orders/page.tsx

import { useState, useMemo } from 'react'
import { useOrders } from '@/hooks/useOrders'
import { useInventory } from '@/hooks/useInventory'
import { ProductCard } from '@/components/orders/ProductCard'
import { CartSidebar } from '@/components/orders/CartSidebar'
import type { CartItem } from '@/components/orders/CartSidebar'
import { OrderCard } from '@/components/orders/OrderCard'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { formatCurrency } from '@/lib/utils'
import type { ProductCategory, OrderType, FulfillmentType } from '@/types/index'

const CATEGORIES: (ProductCategory | 'All')[] = [
  'All',
  'Cakes',
  'Pastries',
  'Brownies',
  'Beverages',
  'Others',
]

export default function OrdersPage() {
  const {
    orders,
    loading: ordersLoading,
    error: ordersError,
    submitOrder,
    reload,
  } = useOrders()
  const { products, loading: productsLoading } = useInventory()

  // ── UI state ─────────────────────────────────
  const [activeCategory, setActiveCategory] = useState<ProductCategory | 'All'>('All')
  const [cart, setCart] = useState<CartItem[]>([])
  const [orderType, setOrderType] = useState<OrderType>('walk_in')
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('pickup')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'new_order' | 'today_orders'>('new_order')

  // ── Derived state ─────────────────────────────
  const filteredProducts = useMemo(() => {
    if (activeCategory === 'All') return products
    return products.filter((p) => p.category === activeCategory)
  }, [products, activeCategory])

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unit_price * item.quantity, 0),
    [cart]
  )

  const getCartQuantity = (productId: string) =>
    cart.find((item) => item.product_id === productId)?.quantity ?? 0

  // ── Cart actions ──────────────────────────────
  const addToCart = (productId: string) => {
    const product = products.find((p) => p.id === productId)
    if (!product) return

    setCart((prev) => {
      const existing = prev.find((item) => item.product_id === productId)
      if (existing) {
        return prev.map((item) =>
          item.product_id === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [
        ...prev,
        {
          product_id: product.id,
          product_name: product.product_name,
          unit_price: product.price,
          quantity: 1,
        },
      ]
    })
  }

  const removeFromCart = (productId: string) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product_id === productId)
      if (!existing) return prev
      if (existing.quantity === 1) {
        return prev.filter((item) => item.product_id !== productId)
      }
      return prev.map((item) =>
        item.product_id === productId
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
    })
  }

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.product_id !== productId))
      return
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product_id === productId ? { ...item, quantity } : item
      )
    )
  }

  const clearCart = () => setCart([])

  // ── Submit order ──────────────────────────────
  const handleSubmitOrder = async () => {
    setSubmitError(null)

    if (!customerName.trim()) {
      setSubmitError('Customer name is required')
      return
    }
    if (cart.length === 0) {
      setSubmitError('Add at least one item to the cart')
      return
    }
    if (orderType === 'preorder' && !scheduledAt) {
      setSubmitError('Scheduled date and time is required for preorders')
      return
    }

    setSubmitting(true)
    try {
      const newOrder = await submitOrder({
        order_type: orderType,
        fulfillment_type: fulfillmentType,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim() || undefined,
        notes: notes.trim() || undefined,
        scheduled_at: scheduledAt || undefined,
        items: cart,
      })

      clearCart()
      setCustomerName('')
      setCustomerPhone('')
      setNotes('')
      setScheduledAt('')
      setOrderType('walk_in')
      setFulfillmentType('pickup')

      setSuccessMessage(`Order ${newOrder.order_id} created successfully!`)
      setTimeout(() => setSuccessMessage(null), 4000)
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Failed to create order'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (productsLoading) return <LoadingSpinner message="Loading products..." />

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <a href="/" className="text-gray-400 hover:text-gray-600 text-sm">
            ← Home
          </a>
          <h1 className="text-xl font-bold text-gray-900">🛒 Orders</h1>
        </div>

        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('new_order')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'new_order'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            New Order
          </button>
          <button
            onClick={() => setActiveTab('today_orders')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'today_orders'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Today&apos;s Orders
            {orders.length > 0 && (
              <span className="ml-1.5 bg-blue-500 text-white text-xs rounded-full px-1.5 py-0.5">
                {orders.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Success toast */}
      {successMessage && (
        <div className="fixed top-4 right-4 z-50 bg-green-600 text-white px-4 py-3 rounded-lg shadow-lg text-sm font-medium">
          ✅ {successMessage}
        </div>
      )}

      {/* ── NEW ORDER TAB ── */}
      {activeTab === 'new_order' && (
        <div className="flex h-[calc(100vh-65px)]">
          {/* Left: Product Catalog */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="flex gap-2 mb-5 flex-wrap">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    activeCategory === cat
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  quantity={getCartQuantity(product.id)}
                  onAdd={() => addToCart(product.id)}
                  onRemove={() => removeFromCart(product.id)}
                />
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-16 text-gray-400">
                <div className="text-4xl mb-2">📦</div>
                <p>No products in this category</p>
              </div>
            )}
          </div>

          {/* Right: Cart + Order Details */}
          <div className="w-96 bg-white border-l flex flex-col overflow-y-auto">
            {/* Order Type */}
            <div className="p-4 border-b">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Order Type
              </p>
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setOrderType('walk_in')}
                  className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    orderType === 'walk_in'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500'
                  }`}
                >
                  Walk-in
                </button>
                <button
                  onClick={() => setOrderType('preorder')}
                  className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    orderType === 'preorder'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500'
                  }`}
                >
                  Preorder
                </button>
              </div>
            </div>

            {/* Fulfillment Type */}
            <div className="p-4 border-b">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Fulfillment
              </p>
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setFulfillmentType('pickup')}
                  className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    fulfillmentType === 'pickup'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500'
                  }`}
                >
                  🏪 Pickup
                </button>
                <button
                  onClick={() => setFulfillmentType('delivery')}
                  className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    fulfillmentType === 'delivery'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500'
                  }`}
                >
                  🚚 Delivery
                </button>
              </div>
            </div>

            {/* Customer Details */}
            <div className="p-4 border-b space-y-3">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Customer Details
              </p>
              <input
                type="text"
                placeholder="Customer name *"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="tel"
                placeholder="Phone number (optional)"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {orderType === 'preorder' && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">
                    Scheduled Date &amp; Time *
                  </p>
                  <input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
              <textarea
                placeholder="Notes (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            {/* Cart */}
            <div className="p-4 flex-1">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Cart ({cart.length} items)
              </p>
              <CartSidebar
                cart={cart}
                onUpdateQuantity={updateCartQuantity}
                onRemoveItem={(id) =>
                  setCart((prev) =>
                    prev.filter((i) => i.product_id !== id)
                  )
                }
                onClearCart={clearCart}
                total={cartTotal}
              />
            </div>

            {/* Submit */}
            <div className="p-4 border-t bg-gray-50">
              {submitError && (
                <p className="text-red-500 text-sm mb-3">⚠️ {submitError}</p>
              )}
              <Button
                onClick={handleSubmitOrder}
                disabled={submitting || cart.length === 0}
                size="lg"
                className="w-full"
              >
                {submitting
                  ? 'Creating Order...'
                  : `Place Order · ${formatCurrency(cartTotal)}`}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── TODAY'S ORDERS TAB ── */}
      {activeTab === 'today_orders' && (
        <div className="p-6 max-w-4xl mx-auto">
          {ordersLoading ? (
            <LoadingSpinner message="Loading orders..." />
          ) : ordersError ? (
            <ErrorMessage message={ordersError} onRetry={reload} />
          ) : orders.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <div className="text-5xl mb-3">📋</div>
              <p className="text-lg font-medium">No orders today</p>
              <p className="text-sm mt-1">
                Orders will appear here as they come in
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
