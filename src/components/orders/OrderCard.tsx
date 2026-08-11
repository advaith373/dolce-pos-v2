'use client'
// src/components/orders/OrderCard.tsx

import {
  formatCurrency,
  formatOrderStatus,
  formatFulfillmentStatus,
} from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import { format } from 'date-fns'
import type { OrderWithItems, OrderStatus, OrderItem } from '@/types/index'

const statusVariant: Record<
  OrderStatus,
  'yellow' | 'blue' | 'green' | 'purple'
> = {
  yet: 'yellow',
  preparing: 'blue',
  ready: 'green',
  prepared: 'purple',
}

interface OrderCardProps {
  order: OrderWithItems
}

export function OrderCard({ order }: OrderCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="font-bold text-gray-900">{order.order_id}</p>
          <p className="text-sm text-gray-500">{order.customer_name}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Badge
            label={formatOrderStatus(order.order_status)}
            variant={statusVariant[order.order_status]}
          />
          <Badge
            label={order.order_type === 'walk_in' ? 'Walk-in' : 'Preorder'}
            variant={order.order_type === 'walk_in' ? 'gray' : 'blue'}
          />
        </div>
      </div>

      <div className="space-y-1 mb-3">
        {order.order_items.map((item: OrderItem) => (
          <div key={item.id} className="flex justify-between text-sm">
            <span className="text-gray-600">
              {item.product_name} × {item.quantity}
            </span>
            <span className="text-gray-800 font-medium">
              {formatCurrency(item.subtotal)}
            </span>
          </div>
        ))}
      </div>

      <div className="border-t pt-3 flex justify-between items-center">
        <div className="text-xs text-gray-400">
          {format(new Date(order.created_at), 'hh:mm a')}
          {order.fulfillment_status && (
            <span className="ml-2">
              · {formatFulfillmentStatus(order.fulfillment_status)}
            </span>
          )}
        </div>
        <p className="font-bold text-gray-900">
          {formatCurrency(order.total_amount)}
        </p>
      </div>
    </div>
  )
}
