// src/lib/utils.ts
// Shared utility functions used across the app

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format } from 'date-fns'

// Tailwind class merging — use instead of template strings
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ─────────────────────────────────────────────
// ORDER ID HELPERS
// ─────────────────────────────────────────────

export function generateOrderId(sequenceNumber: number): string {
  const datePart = format(new Date(), 'yyMMdd')
  const sequence = String(sequenceNumber).padStart(3, '0')
  return `${datePart}-${sequence}`
}

export function getOrderIdDatePrefix(): string {
  return format(new Date(), 'yyMMdd')
}

// ─────────────────────────────────────────────
// STATUS DISPLAY HELPERS
// ─────────────────────────────────────────────

export function formatOrderStatus(status: string): string {
  const map: Record<string, string> = {
    yet: 'Pending',
    preparing: 'Preparing',
    ready: 'Ready',
    prepared: 'Prepared',
  }
  return map[status] ?? status
}

export function formatFulfillmentStatus(status: string | null): string {
  if (!status) return '—'
  const map: Record<string, string> = {
    yet_to_pickup: 'Yet to Pickup',
    picked_up: 'Picked Up',
    delivered: 'Delivered',
  }
  return map[status] ?? status
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(amount)
}
