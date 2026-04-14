import React, { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { UserPlus, Users } from 'lucide-react'

import { api } from '../../services/api'
import PageHeader from '../../components/ui/PageHeader'
import StatusPill from '../../components/ui/StatusPill'
import EmptyState from '../../components/shared/EmptyState'
import StatusBadge from '../../components/shared/StatusBadge'
import { invalidateRuntimeAdminState } from '../../lib/queryInvalidation'
import { queryKeys } from '../../lib/queryKeys'
import type { AdminUser, UserRole } from '../../types/api'

interface CreateUserForm {
  email: string
  full_name: string
  role: UserRole
  password: string
}

interface EditUserForm {
  full_name: string
  role: UserRole
  is_active: boolean
  password: string
}

const EMPTY_CREATE_FORM: CreateUserForm = {
  email: '',
  full_name: '',
  role: 'viewer',
  password: '',
}

const UsersPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [createForm, setCreateForm] = useState<CreateUserForm>(EMPTY_CREATE_FORM)
  const [editForm, setEditForm] = useState<EditUserForm>({
    full_name: '',
    role: 'viewer',
    is_active: true,
    password: '',
  })

  const { data: users = [], isLoading, isError } = useQuery({
    queryKey: queryKeys.admin.users,
    queryFn: async () => {
      const response = await api.get<AdminUser[]>('/admin/users')
      return response.data
    },
  })

  useEffect(() => {
    if (!selectedId && users.length > 0) {
      setSelectedId(users[0].id)
      return
    }
    if (selectedId && !users.some((user) => user.id === selectedId)) {
      setSelectedId(users[0]?.id ?? null)
    }
  }, [selectedId, users])

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const haystack = `${user.full_name} ${user.email} ${user.role}`.toLowerCase()
      return haystack.includes(search.toLowerCase())
    })
  }, [search, users])

  const selectedUser = filteredUsers.find((user) => user.id === selectedId) ?? users.find((user) => user.id === selectedId) ?? null

  useEffect(() => {
    if (!selectedUser) {
      return
    }
    setEditForm({
      full_name: selectedUser.full_name,
      role: selectedUser.role,
      is_active: selectedUser.is_active,
      password: '',
    })
  }, [selectedUser])

  const createMutation = useMutation({
    mutationFn: async (payload: CreateUserForm) => {
      const response = await api.post<AdminUser>('/admin/users', payload)
      return response.data
    },
    onSuccess: (user) => {
      setCreateForm(EMPTY_CREATE_FORM)
      setSelectedId(user.id)
      void invalidateRuntimeAdminState(queryClient)
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({ userId, payload }: { userId: string; payload: Partial<EditUserForm> }) => {
      const response = await api.patch<AdminUser>(`/admin/users/${userId}`, payload)
      return response.data
    },
    onSuccess: () => {
      void invalidateRuntimeAdminState(queryClient)
    },
  })

  const totalUsers = users.length
  const activeUsers = users.filter((user) => user.is_active).length
  const adminUsers = users.filter((user) => user.role === 'admin').length

  return (
    <div className="density-comfortable space-y-6 animate-in slide-in-from-bottom-4 duration-700">
      <PageHeader
        title="User Management"
        eyebrow="Identity and access"
        description="Manage operator accounts, roles, account status, and password maintenance."
        actions={(
          <>
            <StatusPill tone="info">{totalUsers} users</StatusPill>
            <StatusPill tone="success">{activeUsers} active</StatusPill>
            <StatusPill tone="danger">{adminUsers} admins</StatusPill>
          </>
        )}
      />

      <div className="grid grid-cols-12 gap-6">
        <section className="col-span-12 table-shell xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-bg-tertiary/50 p-4">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-display font-semibold text-text-primary">
                <Users size={16} className="text-brand-blue" />
                Operator Directory
              </h3>
              <p className="mt-1 text-sm text-text-tertiary">Database-backed RBAC identities</p>
            </div>
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search operators..."
              className="field-control w-full max-w-64"
            />
          </div>

          <div className="overflow-x-auto">
            <div className="table-header-row grid min-w-[820px] grid-cols-[minmax(0,1.5fr)_minmax(0,1.5fr)_110px_120px_150px] gap-4">
              <span>Name</span>
              <span>Email</span>
              <span>Role</span>
              <span>Status</span>
              <span>Created</span>
            </div>

            <div className="max-h-[560px] min-w-[820px] overflow-y-auto">
            {isLoading && (
              <div className="p-6 text-center text-sm text-text-tertiary">Loading operators...</div>
            )}
            {isError && (
              <div className="p-6 text-center text-sm text-brand-red">Unable to load users.</div>
            )}
            {!isLoading && filteredUsers.length === 0 && (
              <div className="p-6"><EmptyState icon={Users} title="No users match this filter" description="Try a broader search to find operators." /></div>
            )}
            {filteredUsers.map((user) => (
              <button
                key={user.id}
                onClick={() => setSelectedId(user.id)}
                className={`table-body-row grid w-full grid-cols-[minmax(0,1.5fr)_minmax(0,1.5fr)_110px_120px_150px] gap-4 text-left transition-colors ${
                  selectedId === user.id ? 'bg-brand-blue/10' : 'hover:bg-bg-tertiary/20'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-text-primary truncate">{user.full_name}</div>
                  <div className="text-[10px] font-mono text-text-tertiary mt-1">{user.id}</div>
                </div>
                <div className="text-xs text-text-secondary truncate pt-0.5">{user.email}</div>
                <div className="pt-0.5">
                  <StatusBadge
                    status={user.role === 'admin' ? 'misconfigured' : user.role === 'analyst' ? 'configured' : 'unknown'}
                    label={user.role}
                    className="gap-1.5"
                  />
                </div>
                <div className="pt-0.5">
                  <StatusBadge status={user.is_active ? 'enabled' : 'disabled'} label={user.is_active ? 'active' : 'inactive'} />
                </div>
                <div className="pt-0.5 text-[10px] font-mono text-text-tertiary">
                  {user.created_at.slice(0, 19).replace('T', ' ')}
                </div>
              </button>
            ))}
            </div>
          </div>
        </section>

        <div className="col-span-12 xl:col-span-5 space-y-6">
          <section className="overflow-hidden rounded-md border border-white/10 bg-bg-secondary/90">
            <div className="flex items-center gap-2 border-b border-white/10 bg-bg-tertiary/50 p-4">
              <UserPlus size={16} className="text-brand-amber" />
              <h3 className="text-lg font-display font-semibold text-text-primary">Create User</h3>
            </div>

            <form
              className="p-5 space-y-4"
              onSubmit={(event) => {
                event.preventDefault()
                createMutation.mutate(createForm)
              }}
            >
              <div className="space-y-2">
                <label className="text-xs font-medium text-text-tertiary">Full Name</label>
                <input
                  type="text"
                  value={createForm.full_name}
                  onChange={(event) => setCreateForm((current) => ({ ...current, full_name: event.target.value }))}
                  className="field-control w-full"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-text-tertiary">Email</label>
                <input
                  type="email"
                  value={createForm.email}
                  onChange={(event) => setCreateForm((current) => ({ ...current, email: event.target.value }))}
                  className="field-control w-full"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-tertiary">Role</label>
                  <select
                    value={createForm.role}
                    onChange={(event) => setCreateForm((current) => ({ ...current, role: event.target.value as UserRole }))}
                    className="field-control w-full"
                  >
                    <option value="viewer">Viewer</option>
                    <option value="analyst">Analyst</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-tertiary">Temporary Password</label>
                  <input
                    type="password"
                    value={createForm.password}
                    onChange={(event) => setCreateForm((current) => ({ ...current, password: event.target.value }))}
                    className="field-control w-full"
                    required
                  />
                </div>
              </div>

              {createMutation.isError && (
                <div className="text-xs text-brand-red">
                  {(createMutation.error as Error).message || 'User creation failed.'}
                </div>
              )}

              <button
                type="submit"
                disabled={createMutation.isPending}
                className="action-button-primary w-full py-3"
              >
                <UserPlus size={14} />
                {createMutation.isPending ? 'Creating...' : 'Create Operator'}
              </button>
            </form>
          </section>

          <section className="overflow-hidden rounded-md border border-white/10 bg-bg-secondary/90">
            <div className="border-b border-white/10 bg-bg-tertiary/50 p-4">
              <h3 className="text-lg font-display font-semibold text-text-primary">
                Selected User
              </h3>
              <p className="mt-1 text-sm text-text-tertiary">Role, status, and password maintenance</p>
            </div>

            {selectedUser ? (
              <form
                className="p-5 space-y-4"
                onSubmit={(event) => {
                  event.preventDefault()
                  updateMutation.mutate({
                    userId: selectedUser.id,
                    payload: {
                      full_name: editForm.full_name,
                      role: editForm.role,
                      is_active: editForm.is_active,
                      password: editForm.password || undefined,
                    },
                  })
                }}
              >
                <div className="text-xs font-mono text-text-tertiary">
                  {selectedUser.email}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-tertiary">Full Name</label>
                  <input
                    type="text"
                    value={editForm.full_name}
                    onChange={(event) => setEditForm((current) => ({ ...current, full_name: event.target.value }))}
                    className="field-control w-full"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-text-tertiary">Role</label>
                    <select
                      value={editForm.role}
                      onChange={(event) => setEditForm((current) => ({ ...current, role: event.target.value as UserRole }))}
                      className="field-control w-full"
                    >
                      <option value="viewer">Viewer</option>
                      <option value="analyst">Analyst</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-medium text-text-tertiary">Reset Password</label>
                    <input
                      type="password"
                      value={editForm.password}
                      onChange={(event) => setEditForm((current) => ({ ...current, password: event.target.value }))}
                      placeholder="Leave blank"
                      className="field-control w-full"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-3 rounded-md border border-white/10 bg-bg-tertiary/40 px-3 py-3">
                  <input
                    type="checkbox"
                    checked={editForm.is_active}
                    onChange={(event) => setEditForm((current) => ({ ...current, is_active: event.target.checked }))}
                    className="accent-brand-blue"
                  />
                  <div>
                    <div className="text-sm font-medium text-text-primary">Account active</div>
                    <div className="text-xs text-text-tertiary">Inactive users are blocked at login.</div>
                  </div>
                </label>

                {updateMutation.isError && (
                  <div className="text-xs text-brand-red">
                    {(updateMutation.error as Error).message || 'User update failed.'}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="action-button-primary w-full bg-brand-amber py-3 text-bg-primary hover:bg-brand-amber/90"
                >
                  {updateMutation.isPending ? 'Saving...' : 'Save User Changes'}
                </button>
              </form>
            ) : (
              <div className="p-6 text-sm text-text-tertiary">Select a user to edit RBAC settings.</div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

export default UsersPage
