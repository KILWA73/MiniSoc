import type { FC } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface ErrorStateProps {
  title: string
  error?: unknown
  onRetry: () => void
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message
  }
  return 'The request failed before the backend could return data.'
}

const ErrorState: FC<ErrorStateProps> = ({ title, error, onRetry }) => {
  return (
    <div
      role="alert"
      aria-live="polite"
      className="rounded-md border border-brand-red/25 bg-brand-red/10 p-4"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle size={18} className="mt-0.5 text-brand-red" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-text-primary">{title}</div>
          <p className="mt-1 text-xs leading-5 text-text-secondary">{getErrorMessage(error)}</p>
          <button type="button" onClick={onRetry} className="action-button-secondary mt-3 px-3 py-1.5 text-xs">
            <RefreshCw size={12} aria-hidden="true" />
            Retry
          </button>
        </div>
      </div>
    </div>
  )
}

export default ErrorState
