export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  alerts: {
    all: ['alerts'] as const,
    unread: ['alerts', 'unread'] as const,
    dashboardHighlights: ['alerts', 'dashboard-highlights'] as const,
  },
  incidents: {
    all: ['incidents'] as const,
  },
  dashboard: {
    all: ['dashboard'] as const,
    summary: ['dashboard', 'summary'] as const,
    timeline: ['dashboard', 'timeline'] as const,
    topSources: ['dashboard', 'top-sources'] as const,
  },
  ai: {
    context: (contextType: string | null, contextId: string | null) =>
      ['ai-context', contextType, contextId] as const,
  },
  runtime: {
    status: ['runtime-status'] as const,
  },
  admin: {
    modules: ['admin-modules'] as const,
    desktopConfig: ['admin-desktop-config'] as const,
    integrations: ['admin-integrations'] as const,
    auditLogs: ['admin-audit-logs'] as const,
    users: ['admin-users'] as const,
  },
  desktop: {
    setupStatus: ['desktop-setup-status'] as const,
    config: ['desktop-config'] as const,
  },
}
