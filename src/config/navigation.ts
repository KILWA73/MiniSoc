import type { ElementType } from 'react'
import {
  Bot,
  LayoutDashboard,
  Layers3,
  Settings,
  ShieldAlert,
  Users,
} from 'lucide-react'

import type { UserRole } from '../types/api'

export interface AppNavItem {
  id: string
  path: string
  label: string
  description: string
  icon: ElementType
  roles?: readonly UserRole[]
}

export const APP_NAV_ITEMS: readonly AppNavItem[] = [
  {
    id: 'dashboard',
    path: '/dashboard',
    label: 'Dashboard',
    description: 'Security posture and triage summary',
    icon: LayoutDashboard,
  },
  {
    id: 'alerts',
    path: '/alerts',
    label: 'Alerts',
    description: 'Live queue and alert actions',
    icon: ShieldAlert,
  },
  {
    id: 'incidents',
    path: '/incidents',
    label: 'Incidents',
    description: 'Incident workflow and analyst notes',
    icon: Layers3,
  },
  {
    id: 'ai',
    path: '/ai',
    label: 'AI Analyst',
    description: 'Contextual investigation support',
    icon: Bot,
    roles: ['admin', 'analyst'],
  },
  {
    id: 'users',
    path: '/users',
    label: 'Users',
    description: 'Operator identities and RBAC',
    icon: Users,
    roles: ['admin'],
  },
  {
    id: 'admin',
    path: '/admin',
    label: 'Admin',
    description: 'Runtime health and audit activity',
    icon: Settings,
    roles: ['admin'],
  },
]

export function canAccessNavItem(item: AppNavItem, role?: UserRole | null): boolean {
  return !item.roles || Boolean(role && item.roles.includes(role))
}

export function getNavigationItems(role?: UserRole | null): AppNavItem[] {
  return APP_NAV_ITEMS.filter((item) => canAccessNavItem(item, role))
}

export function getNavigationItemByPath(pathname: string, role?: UserRole | null): AppNavItem | undefined {
  const firstSegment = pathname === '/' ? 'dashboard' : pathname.split('/').filter(Boolean)[0]
  return getNavigationItems(role).find((item) => item.id === firstSegment)
}
