// src/lib/inventory.ts
// All Supabase product/inventory operations

import { supabase } from '@/lib/supabase'
import type { Product, ProductCategory } from '@/types/index'

// ─────────────────────────────────────────────
// FETCH
// ─────────────────────────────────────────────

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('category', { ascending: true })
    .order('product_name', { ascending: true })

  if (error) throw new Error(error.message)
  return data as Product[]
}

export async function fetchProductsByCategory(
  category: ProductCategory
): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('category', category)
    .order('product_name', { ascending: true })

  if (error) throw new Error(error.message)
  return data as Product[]
}

// ─────────────────────────────────────────────
// CREATE
// ─────────────────────────────────────────────

export async function createProduct(
  input: Omit<Product, 'id' | 'created_at' | 'updated_at'>
): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .insert(input)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Product
}

// ─────────────────────────────────────────────
// UPDATE
// ─────────────────────────────────────────────

export async function updateProduct(
  id: string,
  input: Partial<Omit<Product, 'id' | 'created_at' | 'updated_at'>>
): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .update(input)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Product
}

// ─────────────────────────────────────────────
// DELETE
// ─────────────────────────────────────────────

export async function deleteProduct(id: string): Promise<void> {
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
