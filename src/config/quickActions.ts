export interface QuickAction {
  id: string
  label: string
  icon: string
  prompt: string
}

export const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'qa-1',
    label: 'Summarize Alerts',
    icon: 'Hash',
    prompt: 'Summarize all current critical and high alerts. Identify the most urgent threats and recommend immediate actions.',
  },
  {
    id: 'qa-2',
    label: 'MITRE Map',
    icon: 'Database',
    prompt: 'Map all current active alerts to MITRE ATT&CK tactics and techniques. Provide a table with alert ID, technique, and tactic.',
  },
  {
    id: 'qa-3',
    label: 'Containment Draft',
    icon: 'ShieldAlert',
    prompt: 'Draft containment steps for the selected alert or incident. Do not execute changes automatically.',
  },
  {
    id: 'qa-4',
    label: 'Risk Score',
    icon: 'Zap',
    prompt: 'Calculate an overall environment risk score from 0 to 100 based on current alerts and justify the score with concrete evidence.',
  },
  {
    id: 'qa-5',
    label: 'Incident Report',
    icon: 'Bot',
    prompt: 'Generate a formal ISO 27035 incident report for the selected incident, including timeline, impact, and recommended remediation.',
  },
]
