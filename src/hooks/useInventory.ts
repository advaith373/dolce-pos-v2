'use client'
// src/hooks/useInventory.ts
// Owns all product/inventory state and realtime subscriptions

import { useState, useEffect, useCallback } from 'react'
import { fetchProducts } from '@/lib/inventory'
import { supabase } from '@/lib/supabase'
import type { Product } from '@/types/index'

export function useInventory() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadProducts = useCallback(async () => {
    try {
      setError(null)
      const data = await fetchProducts()
      setProducts(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load products'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProducts()

    const channel = supabase
      .channel('products_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => loadProducts()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [loadProducts])

  return {
    products,
    loading,
    error,
    reload: loadProducts,
  }
}
