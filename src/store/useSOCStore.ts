// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  MiniGuard — Global Zustand Store
//  Manages: alerts, unread count, AI config, toast queue
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
import { create } from 'zustand'
import { type QuickAction, QUICK_ACTIONS } from '../config/quickActions'
import type { Alert } from '../types/api'

export interface ToastItem {
  id: string
  severity: Alert['severity']
  title: string
  srcIp: string
  ts: number
}

interface AgentConfig {
  model: 'groq' | 'gemini' | 'ollama'
  temperature: number
  systemPrompt: string
}

interface SOCStore {
  // Alerts
  alerts: Alert[]
  unreadCount: number
  addAlert: (alert: Alert) => void
  markAllRead: () => void
  setUnreadCount: (count: number) => void

  // Toasts
  toasts: ToastItem[]
  pushToast: (t: ToastItem) => void
  dismissToast: (id: string) => void

  // AI Agent Config
  agentConfig: AgentConfig
  setAgentConfig: (cfg: Partial<AgentConfig>) => void

  // Quick Actions
  quickActions: QuickAction[]
  setQuickActions: (qa: QuickAction[]) => void

  // Backend Sync
  isFetching: boolean
  initData: () => Promise<void>
}

const DEFAULT_SYSTEM_PROMPT = `You are an expert SOC Analyst AI embedded in a SOC dashboard called MiniSOC.
Provide specific, technical, actionable answers.
Always reference alert IDs, source IPs, and timestamps.
Map threats to MITRE ATT&CK when relevant.
Be concise but thorough.`

export const useSOCStore = create<SOCStore>((set) => ({
  // ── Alerts ──────────────────────────────────────
  // Initially empty array; waits for initData to simulate backend payload loading
  alerts: [],
  unreadCount: 0,

  addAlert: (alert) =>
    set((state) => ({
      alerts: [alert, ...state.alerts],
      unreadCount: state.unreadCount + 1,
    })),

  markAllRead: () => set((state) => ({
    alerts: state.alerts.map(a => a.status === 'new' ? { ...a, status: 'acknowledged' } : a),
    unreadCount: 0
  })),
  setUnreadCount: (count) => set({ unreadCount: count }),

  // ── Toasts ──────────────────────────────────────
  toasts: [],
  pushToast: (t) =>
    set((state) => ({ toasts: [...state.toasts, t] })),
  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  // ── Agent Config ─────────────────────────────────
  agentConfig: {
    model: 'groq',
    temperature: 0.3,
    systemPrompt: DEFAULT_SYSTEM_PROMPT,
  },
  setAgentConfig: (cfg) =>
    set((state) => ({ agentConfig: { ...state.agentConfig, ...cfg } })),

  // ── Quick Actions ────────────────────────────────
  quickActions: QUICK_ACTIONS,
  setQuickActions: (qa) => set({ quickActions: qa }),

  // ── Backend Sync ─────────────────────────────────
  isFetching: false,
  initData: async () => undefined
}))
