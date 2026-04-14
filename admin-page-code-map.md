# Admin Page Code Map (With Source Snippets)

## 1) Main Page Component
**File:** `src/pages/mvp/AdminPage.tsx`

```tsx
import DesktopRuntimePanel from '../../components/admin/DesktopRuntimePanel'
import { api } from '../../services/api'

async function fetchAdminModules(): Promise<AdminModule[]> {
  const response = await api.get<AdminModule[]>('/admin/modules')
  return response.data
}

async function fetchAuditLogs(): Promise<AuditLog[]> {
  const response = await api.get<AuditLog[]>('/admin/audit-logs')
  return response.data
}

const AdminPage: React.FC = () => {
  const modulesQuery = useQuery({ queryKey: ['admin-modules'], queryFn: fetchAdminModules })
  const auditLogsQuery = useQuery({ queryKey: ['admin-audit-logs'], queryFn: fetchAuditLogs })

  return (
    <div>
      <DesktopRuntimePanel />
      {/* modules + audit UI */}
    </div>
  )
}
```

## 2) Route Registration
**File:** `src/routes/AppRouter.tsx`

```tsx
const AdminPage = React.lazy(() => import('../pages/mvp/AdminPage'))

<Route element={<RoleGuard allowedRoles={['admin']} />}>
  <Route path="/users" element={<React.Suspense fallback={<RouteFallback />}><UsersPage /></React.Suspense>} />
  <Route path="/admin" element={<React.Suspense fallback={<RouteFallback />}><AdminPage /></React.Suspense>} />
</Route>
```

## 3) Sidebar Nav Link
**File:** `src/config/navigation.ts`

```ts
{
  id: 'admin',
  path: '/admin',
  label: 'Admin',
  description: 'Runtime health and audit activity',
  icon: Settings,
  roles: ['admin'],
}
```

## 4) Admin Runtime Panel Component
**File:** `src/components/admin/DesktopRuntimePanel.tsx`

```tsx
const { data: runtimeStatus } = useQuery({
  queryKey: ['runtime-status'],
  queryFn: async () => {
    const response = await api.get<RuntimeStatus>('/runtime/status')
    return response.data
  },
})

const { data: desktopConfig } = useQuery({
  queryKey: ['admin-desktop-config'],
  queryFn: loadDesktopConfig,
})

await queryClient.invalidateQueries({ queryKey: ['admin-desktop-config'] })
await queryClient.invalidateQueries({ queryKey: ['runtime-status'] })
await queryClient.invalidateQueries({ queryKey: ['admin-modules'] })
```

## 5) Backend Endpoints Used By Admin Page

### Admin APIs
**File:** `backend/app/api/routes/admin.py`

```py
@router.get("/modules", response_model=list[AdminModuleResponse], dependencies=[Depends(require_role(["admin"]))])
def get_admin_modules():
    return admin_service.list_modules()

@router.get("/audit-logs", response_model=list[AuditLogResponse], dependencies=[Depends(require_role(["admin"]))])
def get_audit_logs(db: Session = Depends(get_db)):
    return admin_service.list_audit_logs(db)

@router.get("/desktop-config", response_model=DesktopConfigResponse, dependencies=[Depends(require_role(["admin"]))])
def get_desktop_config():
    return admin_service.get_desktop_config()
```

### Runtime Status API
**File:** `backend/app/api/routes/runtime.py`

```py
@router.get("/status", response_model=RuntimeStatusResponse, dependencies=[Depends(read_current_user)])
def get_runtime_status():
    return runtime_service.get_runtime_status()
```
