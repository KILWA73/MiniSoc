export type Severity = 'critical' | 'high' | 'medium' | 'low'
export type AlertStatus = 'new' | 'acknowledged' | 'investigating' | 'resolved'
export type IncidentStatus = 'open' | 'in_progress' | 'closed'
export type UserRole = 'admin' | 'analyst' | 'viewer'
export type AIModel = 'groq' | 'gemini' | 'ollama'
export type ServiceStatus = 'ok' | 'degraded' | 'configured' | 'disabled' | 'unknown' | 'error' | 'healthy' | 'misconfigured'
export type IntegrationState = 'healthy' | 'degraded' | 'misconfigured' | 'disabled'
export type IntegrationCategory = 'runtime' | 'integrations' | 'ai_providers' | 'threat_intel' | 'notifications'
export type IntegrationActionability = 'ready' | 'requires_config' | 'attention' | 'disabled'
export type RuntimeHealthState = 'healthy' | 'fallback' | 'degraded' | 'misconfigured' | 'disabled'
export type ConfigOwner = 'electron-secure-config' | 'backend-environment' | 'runtime-integration-db' | 'frontend-ui'

export interface MitreTechnique {
  id: string
  name: string
  tactic: string
}

export interface Alert {
  id: string
  severity: Severity
  rule: string
  srcIp: string | null
  dstIp: string | null
  host: string | null
  timestamp: string
  status: AlertStatus
  logType?: string | null
  assigneeId?: string | null
  incidentId?: string | null
  mitre?: MitreTechnique[]
}

export interface DashboardSummary {
  total_alerts: number
  new_alerts: number
  critical_alerts: number
  open_incidents: number
  top_severity_breakdown: Record<Severity, number>
}

export interface TimelinePoint {
  day: string
  critical: number
  high: number
  medium: number
  low: number
}

export interface TopSourcePoint {
  src_ip: string
  count: number
}

export interface IncidentNote {
  id: number
  incident_id: string
  author_id: string
  author_name: string
  body: string
  created_at: string
}

export interface Incident {
  id: string
  title: string
  severity: Severity
  status: IncidentStatus
  description?: string | null
  assignee_id?: string | null
  assignee_name?: string | null
  source_alert_id?: string | null
  created_at: string
  updated_at?: string | null
  closed_at?: string | null
  linked_alerts: Alert[]
  notes: IncidentNote[]
}

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface AdminModule {
  id: string
  name: string
  description: string
  url: string
  status: ServiceStatus
  enabled: boolean
}

export interface AdminUser {
  id: string
  email: string
  full_name: string
  role: UserRole
  is_active: boolean
  created_at: string
}

export interface AuditLog {
  id: number
  user_id?: string | null
  action: string
  entity_type: string
  entity_id?: string | null
  details?: Record<string, unknown> | null
  created_at: string
}

export interface AIContext {
  context_type: 'alert' | 'incident' | 'general'
  context_id: string
  context_title: string
  context_summary: string
  latest_events: string[]
}

export interface RuntimeServiceStatus {
  id: string
  name: string
  status: ServiceStatus
  configured: boolean
  enabled: boolean
  url?: string | null
  message: string
  using_fallback: boolean
  reason?: string | null
  remediation_hint?: string | null
  last_checked_at?: string | null
  last_success_at?: string | null
}

export interface RuntimeStatus {
  mode: 'desktop' | 'web'
  database: 'sqlite' | 'postgresql' | 'other'
  config_source: string
  degraded: boolean
  alerts_source: 'opensearch' | 'fallback'
  default_ai_model: string
  desktop: boolean
  runtime_health: RuntimeHealthState
  fallback_active: boolean
  fallback_reason?: string | null
  primary_remediation_hint?: string | null
  ownership: ConfigOwnership
  services: RuntimeServiceStatus[]
}

export interface ConfigOwnership {
  mode: 'desktop' | 'web'
  bootstrap_config_owner: ConfigOwner
  runtime_integration_owner: ConfigOwner
  secrets_owner: ConfigOwner
  ui_preferences_owner: ConfigOwner
}

export interface DesktopConfig {
  desktop_enabled: boolean
  mode?: 'desktop' | 'web'
  ownership?: ConfigOwnership
  config_path?: string | null
  backend_log_path?: string | null
  seeded_admin_email: string
  demo_admin_password_configured?: boolean
  default_ai_model: AIModel
  open_search_host: string
  open_search_port: number
  open_search_use_ssl: boolean
  open_search_verify_certs: boolean
  open_search_ssl_assert_hostname: boolean
  open_search_ssl_show_warn: boolean
  open_search_timeout_seconds: number
  wazuh_manager_url: string
  wazuh_api_username?: string
  wazuh_api_password_configured?: boolean
  wazuh_api_verify_ssl?: boolean
  wazuh_api_timeout_seconds?: number
  ollama_base_url: string
  groq_api_key_configured: boolean
  gemini_api_key_configured: boolean
  restart_required: boolean
  setup_completed?: boolean
  secrets_protected?: boolean
  insecure_storage_allowed?: boolean
}

export interface DesktopConfigInput {
  default_ai_model: AIModel
  open_search_host: string
  open_search_port: number
  open_search_use_ssl: boolean
  open_search_verify_certs: boolean
  open_search_ssl_assert_hostname: boolean
  open_search_ssl_show_warn: boolean
  open_search_timeout_seconds: number
  wazuh_manager_url: string
  wazuh_api_username: string
  wazuh_api_password?: string
  wazuh_api_verify_ssl: boolean
  wazuh_api_timeout_seconds: number
  ollama_base_url: string
  groq_api_key?: string
  gemini_api_key?: string
  demo_admin_password?: string
  setup_completed?: boolean
}

export interface DesktopSetupStatus {
  available: boolean
  first_run: boolean
  setup_completed: boolean
  secrets_protected: boolean
  insecure_storage_allowed?: boolean
  seeded_admin_email: string
  config_path?: string | null
  blocked_reason?: string | null
}

export interface IntegrationConfigSummary {
  id: string
  name: string
  category: IntegrationCategory | string
  enabled: boolean
  state: IntegrationState
  reason?: string | null
  last_checked_at?: string | null
  last_success_at?: string | null
  config: Record<string, unknown>
  secret_flags: Record<string, boolean>
  mode: 'desktop' | 'web'
  config_owner: ConfigOwner
  secrets_owner: ConfigOwner
  remediation_hint?: string | null
  actionability: IntegrationActionability
  supports_test_connection: boolean
}

export interface IntegrationConfigUpdateInput {
  enabled?: boolean
  config?: Record<string, unknown>
  secrets?: Record<string, string>
}

export interface IntegrationTestResult {
  id: string
  state: IntegrationState
  reason: string
  checked_at: string
  remediation_hint?: string | null
}
