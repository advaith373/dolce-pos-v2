// src/lib/analytics.ts
// Sales analytics queries — used by Dashboard (Phase 8)

import { supabase } from '@/lib/supabase'
import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns'

export interface SalesSummary {
  total_orders: number
  total_revenue: number
  average_order_value: number
}

export interface BestSellingProduct {
  product_name: string
  total_quantity: number
  total_revenue: number
}

// ─────────────────────────────────────────────
// SALES SUMMARIES
// ─────────────────────────────────────────────

export async function fetchTodaysSales(): Promise<SalesSummary> {
  const now = new Date()
  const { data, error } = await supabase
    .from('orders')
    .select('total_amount')
    .gte('created_at', startOfDay(now).toISOString())
    .lte('created_at', endOfDay(now).toISOString())
    .eq('order_status', 'prepared')

  if (error) throw new Error(error.message)

  const total_orders = data.length
  const total_revenue = data.reduce((sum, o) => sum + Number(o.total_amount), 0)
  return {
    total_orders,
    total_revenue,
    average_order_value: total_orders > 0 ? total_revenue / total_orders : 0,
  }
}

export async function fetchWeeklySales(): Promise<SalesSummary> {
  const now = new Date()
  const { data, error } = await supabase
    .from('orders')
    .select('total_amount')
    .gte('created_at', startOfWeek(now).toISOString())
    .lte('created_at', endOfWeek(now).toISOString())
    .eq('order_status', 'prepared')

  if (error) throw new Error(error.message)

  const total_orders = data.length
  const total_revenue = data.reduce((sum, o) => sum + Number(o.total_amount), 0)
  return {
    total_orders,
    total_revenue,
    average_order_value: total_orders > 0 ? total_revenue / total_orders : 0,
  }
}

export async function fetchMonthlySales(): Promise<SalesSummary> {
  const now = new Date()
  const { data, error } = await supabase
    .from('orders')
    .select('total_amount')
    .gte('created_at', startOfMonth(now).toISOString())
    .lte('created_at', endOfMonth(now).toISOString())
    .eq('order_status', 'prepared')

  if (error) throw new Error(error.message)

  const total_orders = data.length
  const total_revenue = data.reduce((sum, o) => sum + Number(o.total_amount), 0)
  return {
    total_orders,
    total_revenue,
    average_order_value: total_orders > 0 ? total_revenue / total_orders : 0,
  }
}

// ─────────────────────────────────────────────
// BEST SELLING PRODUCTS
// ─────────────────────────────────────────────

export async function fetchBestSellingProducts(
  limit = 5
): Promise<BestSellingProduct[]> {
  const { data, error } = await supabase
    .from('order_items')
    .select('product_name, quantity, subtotal')

  if (error) throw new Error(error.message)

  // Aggregate by product name
  const map = new Map<string, { total_quantity: number; total_revenue: number }>()

  for (const item of data) {
    const existing = map.get(item.product_name) ?? {
      total_quantity: 0,
      total_revenue: 0,
    }
    map.set(item.product_name, {
      total_quantity: existing.total_quantity + item.quantity,
      total_revenue: existing.total_revenue + Number(item.subtotal),
    })
  }

  return Array.from(map.entries())
    .map(([product_name, stats]) => ({ product_name, ...stats }))
    .sort((a, b) => b.total_quantity - a.total_quantity)
    .slice(0, limit)
}
