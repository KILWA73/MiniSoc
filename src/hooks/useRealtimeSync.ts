import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'

import { invalidateAlertsState, invalidateDashboardState, invalidateIncidentsState } from '../lib/queryInvalidation'
import { buildWebSocketUrl } from '../lib/runtime'
import { api } from '../services/api'
import { useAuthStore } from '../store/useAuthStore'

export function useRealtimeSync() {
  const token = useAuthStore((state) => state.token)
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!token) {
      return
    }

    let socket: WebSocket | null = null
    let cancelled = false
    let pingInterval = 0

    async function connect() {
      const response = await api.post<{ ticket: string }>('/auth/ws-ticket')
      if (cancelled) {
        return
      }
      socket = new WebSocket(buildWebSocketUrl(), ['minisoc.ws.v1', `ticket.${response.data.ticket}`])
      pingInterval = window.setInterval(() => {
        if (socket?.readyState === WebSocket.OPEN) {
          socket.send('ping')
        }
      }, 20_000)

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data)
          if (payload.type?.startsWith('alert')) {
            void invalidateAlertsState(queryClient)
            void invalidateDashboardState(queryClient)
          }
          if (payload.type?.startsWith('incident')) {
            void invalidateIncidentsState(queryClient)
            void invalidateDashboardState(queryClient)
          }
        } catch {
          // Ignore malformed websocket frames.
        }
      }
    }

    void connect().catch(() => {
      // Polling remains the fallback when realtime auth or startup fails.
    })

    return () => {
      cancelled = true
      window.clearInterval(pingInterval)
      socket?.close()
    }
  }, [queryClient, token])
}
