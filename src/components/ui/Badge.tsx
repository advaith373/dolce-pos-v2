// src/components/ui/Badge.tsx

import { cn } from '@/lib/utils'

interface BadgeProps {
  label: string
  variant?: 'gray' | 'yellow' | 'blue' | 'green' | 'red' | 'purple'
}

const variantStyles: Record<string, string> = {
  gray: 'bg-gray-100 text-gray-700',
  yellow: 'bg-yellow-100 text-yellow-700',
  blue: 'bg-blue-100 text-blue-700',
  green: 'bg-green-100 text-green-700',
  red: 'bg-red-100 text-red-700',
  purple: 'bg-purple-100 text-purple-700',
}

export function Badge({ label, variant = 'gray' }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variantStyles[variant]
      )}
    >
      {label}
    </span>
  )
}
