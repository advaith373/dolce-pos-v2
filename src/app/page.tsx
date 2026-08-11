// src/app/page.tsx
// Navigation hub — links to all modules

import Link from 'next/link'

const modules = [
  {
    href: '/orders',
    label: 'Orders',
    description: 'Create and manage orders',
    emoji: '🛒',
  },
  {
    href: '/billing',
    label: 'Billing',
    description: 'Process payments',
    emoji: '💳',
  },
  {
    href: '/kitchen',
    label: 'Kitchen',
    description: 'View and update order status',
    emoji: '👨‍🍳',
  },
  {
    href: '/inventory',
    label: 'Inventory',
    description: 'Manage products and stock',
    emoji: '📦',
  },
  {
    href: '/dashboard',
    label: 'Dashboard',
    description: 'Sales analytics',
    emoji: '📊',
  },
  {
    href: '/preorder',
    label: 'Preorders',
    description: 'Schedule future orders',
    emoji: '📅',
  },
]

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900">🍰 Dolce POS v2</h1>
          <p className="text-gray-500 mt-1">Select a module to get started</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {modules.map((mod) => (
            <Link
              key={mod.href}
              href={mod.href}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:border-blue-400 hover:shadow-md transition-all"
            >
              <div className="text-3xl mb-3">{mod.emoji}</div>
              <div className="font-semibold text-gray-900">{mod.label}</div>
              <div className="text-sm text-gray-500 mt-1">
                {mod.description}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
