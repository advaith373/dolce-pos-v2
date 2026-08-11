// src/components/ui/ErrorMessage.tsx

import { Button } from './Button'

interface ErrorMessageProps {
  message: string
  onRetry?: () => void
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="text-red-500 text-4xl">⚠️</div>
      <p className="text-gray-700 font-medium">Something went wrong</p>
      <p className="text-gray-500 text-sm">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  )
}
