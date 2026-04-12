import { describe, it, expect, beforeEach } from 'vitest'
import { useSOCStore } from './useSOCStore'
import type { Alert } from '../types/api'

const TEST_ALERTS: Alert[] = [
  {
    id: 'ALT-TEST-1',
    severity: 'critical',
    rule: 'Test brute force alert',
    srcIp: '1.2.3.4',
    dstIp: '5.6.7.8',
    host: 'test-host',
    logType: 'auth',
    timestamp: '2026-01-01T00:00:00Z',
    status: 'new',
  },
  {
    id: 'ALT-TEST-2',
    severity: 'low',
    rule: 'Test informational alert',
    srcIp: '10.0.0.5',
    dstIp: '10.0.0.6',
    host: 'test-host',
    logType: 'wazuh',
    timestamp: '2026-01-01T00:01:00Z',
    status: 'acknowledged',
  },
]

describe('useSOCStore', () => {
  beforeEach(() => {
    useSOCStore.setState({
      alerts: TEST_ALERTS,
      unreadCount: TEST_ALERTS.filter(a => a.status === 'new').length,
      toasts: [],
      agentConfig: {
        model: 'groq',
        temperature: 0.3,
        systemPrompt: 'test'
      }
    })
  })

  it('initially has mock alerts and unread count', () => {
    const state = useSOCStore.getState()
    expect(state.alerts.length).toBeGreaterThan(0)
    expect(state.unreadCount).toBeGreaterThan(0)
  })

  it('can mark all alerts as read', () => {
    const { markAllRead } = useSOCStore.getState()
    markAllRead()
    const state = useSOCStore.getState()
    expect(state.unreadCount).toBe(0)
  })

  it('can add a new alert and increment unread count', () => {
    const initialUnread = useSOCStore.getState().unreadCount
    const { addAlert } = useSOCStore.getState()
    addAlert({
      id: 'TEST-123',
      severity: 'critical',
      rule: 'Test Alert',
      srcIp: '1.2.3.4',
      dstIp: '5.6.7.8',
      host: 'test-host',
      logType: 'auth',
      timestamp: '2026-01-01',
      status: 'new'
    })
    
    const state = useSOCStore.getState()
    expect(state.alerts[0].id).toBe('TEST-123')
    expect(state.unreadCount).toBe(initialUnread + 1)
  })

  it('can manage toasts', () => {
    const { pushToast, dismissToast } = useSOCStore.getState()
    
    pushToast({
      id: 'toast-1',
      severity: 'critical',
      title: 'Toast title',
      srcIp: '1.2.3.4',
      ts: 12345
    })
    
    expect(useSOCStore.getState().toasts).toHaveLength(1)
    
    dismissToast('toast-1')
    expect(useSOCStore.getState().toasts).toHaveLength(0)
  })
})
