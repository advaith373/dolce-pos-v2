'use client'
// src/hooks/useOrders.ts
// Owns all order state and realtime subscriptions
// This is the ONLY place realtime order subscriptions are set up

import { useState, useEffect, useCallback } from 'react'
import {
  fetchTodaysOrders,
  createOrder,
  updateOrderStatus,
  deleteOrder,
} from '@/lib/orders'
import { supabase } from '@/lib/supabase'
import type {
  OrderWithItems,
  CreateOrderInput,
  UpdateOrderStatusInput,
} from '@/types/index'

export function useOrders() {
  const [orders, setOrders] = useState<OrderWithItems[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // ── Load orders ──────────────────────────────
  const loadOrders = useCallback(async () => {
    try {
      setError(null)
      const data = await fetchTodaysOrders()
      setOrders(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders')
    } finally {
      setLoading(false)
    }
  }, [])

  // ── Realtime subscription ─────────────────────
  useEffect(() => {
    loadOrders()

    const channel = supabase
      .channel('orders_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => loadOrders()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'order_items' },
        () => loadOrders()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [loadOrders])

  // ── Actions ───────────────────────────────────
  const submitOrder = useCallback(
    async (input: CreateOrderInput) => {
      try {
        setError(null)
        const newOrder = await createOrder(input)
        setOrders((prev) => [newOrder, ...prev])
        return newOrder
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to create order'
        )
        throw err
      }
    },
    []
  )

  const changeOrderStatus = useCallback(
    async (id: string, input: UpdateOrderStatusInput) => {
      try {
        setError(null)
        await updateOrderStatus(id, input)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to update order'
        )
        throw err
      }
    },
    []
  )

  const removeOrder = useCallback(async (id: string) => {
    try {
      setError(null)
      await deleteOrder(id)
      setOrders((prev) => prev.filter((o) => o.id !== id))
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete order'
      )
      throw err
    }
  }, [])

  return {
    orders,
    loading,
    error,
    submitOrder,
    changeOrderStatus,
    removeOrder,
    reload: loadOrders,
  }
}
