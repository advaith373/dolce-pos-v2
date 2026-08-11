// src/types/index.ts
// Single source of truth for all TypeScript types
// Field names mirror database column names exactly

// ─────────────────────────────────────────────
// ENUMS — identical to PostgreSQL enum values
// ─────────────────────────────────────────────

export type OrderType = 'walk_in' | 'preorder'
export type FulfillmentType = 'pickup' | 'delivery'
export type OrderStatus = 'yet' | 'preparing' | 'ready' | 'prepared'
export type FulfillmentStatus = 'yet_to_pickup' | 'picked_up' | 'delivered'
export type ProductCategory =
  | 'Cakes'
  | 'Pastries'
  | 'Brownies'
  | 'Beverages'
  | 'Others'

// ─────────────────────────────────────────────
// DATABASE ROW TYPES
// ─────────────────────────────────────────────

export interface Product {
  id: string
  product_name: string
  category: ProductCategory
  price: number
  stock_quantity: number
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  order_id: string
  order_type: OrderType
  fulfillment_type: FulfillmentType
  order_status: OrderStatus
  fulfillment_status: FulfillmentStatus | null
  customer_name: string
  customer_phone: string | null
  notes: string | null
  total_amount: number
  scheduled_at: string | null
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  subtotal: number
  created_at: string
}

export interface OrderWithItems extends Order {
  order_items: OrderItem[]
}

// ─────────────────────────────────────────────
// INPUT TYPES (for creating / updating)
// ─────────────────────────────────────────────

export interface CreateOrderInput {
  order_type: OrderType
  fulfillment_type: FulfillmentType
  customer_name: string
  customer_phone?: string
  notes?: string
  scheduled_at?: string
  items: {
    product_id: string
    product_name: string
    quantity: number
    unit_price: number
  }[]
}

export interface UpdateOrderStatusInput {
  order_status: OrderStatus
  fulfillment_status?: FulfillmentStatus
}

// ─────────────────────────────────────────────
// SUPABASE DATABASE TYPE MAP
// ─────────────────────────────────────────────

export type Database = {
  public: {
    Tables: {
      products: {
        Row: Product
        Insert: Omit<Product, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Product, 'id' | 'created_at' | 'updated_at'>>
      }
      orders: {
        Row: Order
        Insert: Omit<
          Order,
          'id' | 'order_id' | 'total_amount' | 'created_at' | 'updated_at'
        >
        Update: Partial<
          Omit<Order, 'id' | 'order_id' | 'created_at' | 'updated_at'>
        >
      }
      order_items: {
        Row: OrderItem
        Insert: Omit<OrderItem, 'id' | 'subtotal' | 'created_at'>
        Update: Partial<Omit<OrderItem, 'id' | 'subtotal' | 'created_at'>>
      }
    }
  }
}
