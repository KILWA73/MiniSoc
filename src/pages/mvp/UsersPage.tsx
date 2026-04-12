import React, { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Shield, UserPlus, Users, XCircle } from 'lucide-react'

import { api } from '../../services/api'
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
    queryKey: ['admin-users'],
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
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      queryClient.invalidateQueries({ queryKey: ['admin-audit-logs'] })
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({ userId, payload }: { userId: string; payload: Partial<EditUserForm> }) => {
      const response = await api.patch<AdminUser>(`/admin/users/${userId}`, payload)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      queryClient.invalidateQueries({ queryKey: ['admin-audit-logs'] })
    },
  })

  const totalUsers = users.length
  const activeUsers = users.filter((user) => user.is_active).length
  const adminUsers = users.filter((user) => user.role === 'admin').length

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-4xl font-display font-extrabold tracking-tighter text-text-primary uppercase leading-tight">
            User Management
          </h2>
          <p className="text-xs font-mono text-text-tertiary mt-2">
            LIVE DIRECTORY // <span className="text-brand-blue font-bold">{activeUsers} ACTIVE</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="px-3 py-1 bg-brand-blue/10 border-l-2 border-brand-blue text-[10px] font-mono text-brand-blue uppercase">
            {totalUsers} Total Users
          </div>
          <div className="px-3 py-1 bg-brand-red/10 border-l-2 border-brand-red text-[10px] font-mono text-brand-red uppercase">
            {adminUsers} Admins
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <section className="col-span-12 xl:col-span-7 glass-panel border border-white/5 overflow-hidden">
          <div className="p-4 border-b border-white/5 bg-bg-tertiary/40 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-display font-bold text-text-primary uppercase tracking-widest flex items-center gap-2">
                <Users size={16} className="text-brand-blue" />
                Operator Directory
              </h3>
              <p className="text-[10px] font-mono text-text-tertiary mt-1">Database-backed RBAC identities</p>
            </div>
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search operators..."
              className="w-full max-w-56 bg-bg-secondary border border-white/10 px-3 py-2 text-[11px] font-mono text-text-primary rounded focus:border-brand-blue/60 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1.5fr)_110px_120px_150px] gap-4 px-5 py-3 border-b border-white/5 bg-bg-tertiary/20 text-[9px] font-mono text-text-tertiary uppercase tracking-widest">
            <span>Name</span>
            <span>Email</span>
            <span>Role</span>
            <span>Status</span>
            <span>Created</span>
          </div>

          <div className="max-h-[560px] overflow-y-auto">
            {isLoading && (
              <div className="p-6 text-center text-[10px] font-mono text-text-tertiary">Loading operators...</div>
            )}
            {isError && (
              <div className="p-6 text-center text-[10px] font-mono text-brand-red">Unable to load users.</div>
            )}
            {!isLoading && filteredUsers.length === 0 && (
              <div className="p-6 text-center text-[10px] font-mono text-text-tertiary">No users match this filter.</div>
            )}
            {filteredUsers.map((user) => (
              <button
                key={user.id}
                onClick={() => setSelectedId(user.id)}
                className={`grid w-full grid-cols-[minmax(0,1.5fr)_minmax(0,1.5fr)_110px_120px_150px] gap-4 px-5 py-4 text-left border-b border-white/5 transition-colors ${
                  selectedId === user.id ? 'bg-brand-blue/10' : 'hover:bg-bg-tertiary/20'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-text-primary truncate">{user.full_name}</div>
                  <div className="text-[10px] font-mono text-text-tertiary mt-1">{user.id}</div>
                </div>
                <div className="text-xs text-text-secondary truncate pt-0.5">{user.email}</div>
                <div className="pt-0.5">
                  <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded border text-[9px] font-mono uppercase ${
                    user.role === 'admin'
                      ? 'bg-brand-red/10 border-brand-red/30 text-brand-red'
                      : user.role === 'analyst'
                        ? 'bg-brand-blue/10 border-brand-blue/30 text-brand-blue'
                        : 'bg-bg-elevated border-white/10 text-text-secondary'
                  }`}>
                    <Shield size={10} />
                    {user.role}
                  </span>
                </div>
                <div className="pt-0.5">
                  <span className={`inline-flex items-center gap-1.5 text-[10px] font-mono uppercase ${
                    user.is_active ? 'text-brand-green' : 'text-text-tertiary'
                  }`}>
                    {user.is_active ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                    {user.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="pt-0.5 text-[10px] font-mono text-text-tertiary">
                  {user.created_at.slice(0, 19).replace('T', ' ')}
                </div>
              </button>
            ))}
          </div>
        </section>

        <div className="col-span-12 xl:col-span-5 space-y-6">
          <section className="glass-panel border border-white/5 overflow-hidden">
            <div className="p-4 border-b border-white/5 bg-bg-tertiary/40 flex items-center gap-2">
              <UserPlus size={16} className="text-brand-amber" />
              <h3 className="text-sm font-display font-bold text-text-primary uppercase tracking-widest">Create User</h3>
            </div>

            <form
              className="p-5 space-y-4"
              onSubmit={(event) => {
                event.preventDefault()
                createMutation.mutate(createForm)
              }}
            >
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-text-tertiary uppercase">Full Name</label>
                <input
                  type="text"
                  value={createForm.full_name}
                  onChange={(event) => setCreateForm((current) => ({ ...current, full_name: event.target.value }))}
                  className="w-full bg-bg-secondary border border-white/10 px-3 py-2 text-xs text-text-primary rounded focus:border-brand-blue/60 focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-mono text-text-tertiary uppercase">Email</label>
                <input
                  type="email"
                  value={createForm.email}
                  onChange={(event) => setCreateForm((current) => ({ ...current, email: event.target.value }))}
                  className="w-full bg-bg-secondary border border-white/10 px-3 py-2 text-xs text-text-primary rounded focus:border-brand-blue/60 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-text-tertiary uppercase">Role</label>
                  <select
                    value={createForm.role}
                    onChange={(event) => setCreateForm((current) => ({ ...current, role: event.target.value as UserRole }))}
                    className="w-full bg-bg-secondary border border-white/10 px-3 py-2 text-xs text-text-primary rounded focus:border-brand-blue/60 focus:outline-none"
                  >
                    <option value="viewer">Viewer</option>
                    <option value="analyst">Analyst</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-text-tertiary uppercase">Temporary Password</label>
                  <input
                    type="password"
                    value={createForm.password}
                    onChange={(event) => setCreateForm((current) => ({ ...current, password: event.target.value }))}
                    className="w-full bg-bg-secondary border border-white/10 px-3 py-2 text-xs text-text-primary rounded focus:border-brand-blue/60 focus:outline-none"
                    required
                  />
                </div>
              </div>

              {createMutation.isError && (
                <div className="text-[10px] font-mono text-brand-red">
                  {(createMutation.error as Error).message || 'User creation failed.'}
                </div>
              )}

              <button
                type="submit"
                disabled={createMutation.isPending}
                className="w-full flex items-center justify-center gap-2 py-3 bg-brand-blue text-white text-[11px] font-mono uppercase tracking-widest rounded hover:bg-brand-blue/80 transition-all disabled:opacity-50"
              >
                <UserPlus size={14} />
                {createMutation.isPending ? 'Creating...' : 'Create Operator'}
              </button>
            </form>
          </section>

          <section className="glass-panel border border-white/5 overflow-hidden">
            <div className="p-4 border-b border-white/5 bg-bg-tertiary/40">
              <h3 className="text-sm font-display font-bold text-text-primary uppercase tracking-widest">
                Selected User
              </h3>
              <p className="text-[10px] font-mono text-text-tertiary mt-1">Role, status, and password maintenance</p>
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
                <div className="text-[10px] font-mono text-text-tertiary">
                  {selectedUser.email}
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-text-tertiary uppercase">Full Name</label>
                  <input
                    type="text"
                    value={editForm.full_name}
                    onChange={(event) => setEditForm((current) => ({ ...current, full_name: event.target.value }))}
                    className="w-full bg-bg-secondary border border-white/10 px-3 py-2 text-xs text-text-primary rounded focus:border-brand-blue/60 focus:outline-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono text-text-tertiary uppercase">Role</label>
                    <select
                      value={editForm.role}
                      onChange={(event) => setEditForm((current) => ({ ...current, role: event.target.value as UserRole }))}
                      className="w-full bg-bg-secondary border border-white/10 px-3 py-2 text-xs text-text-primary rounded focus:border-brand-blue/60 focus:outline-none"
                    >
                      <option value="viewer">Viewer</option>
                      <option value="analyst">Analyst</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-mono text-text-tertiary uppercase">Reset Password</label>
                    <input
                      type="password"
                      value={editForm.password}
                      onChange={(event) => setEditForm((current) => ({ ...current, password: event.target.value }))}
                      placeholder="Leave blank"
                      className="w-full bg-bg-secondary border border-white/10 px-3 py-2 text-xs text-text-primary rounded focus:border-brand-blue/60 focus:outline-none"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-3 rounded border border-white/5 bg-bg-secondary/30 px-3 py-3">
                  <input
                    type="checkbox"
                    checked={editForm.is_active}
                    onChange={(event) => setEditForm((current) => ({ ...current, is_active: event.target.checked }))}
                    className="accent-brand-blue"
                  />
                  <div>
                    <div className="text-[11px] font-mono text-text-primary uppercase">Account Active</div>
                    <div className="text-[10px] font-mono text-text-tertiary">Inactive users are blocked at login.</div>
                  </div>
                </label>

                {updateMutation.isError && (
                  <div className="text-[10px] font-mono text-brand-red">
                    {(updateMutation.error as Error).message || 'User update failed.'}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="w-full py-3 bg-brand-amber text-bg-primary text-[11px] font-mono font-bold uppercase tracking-widest rounded hover:bg-brand-amber/90 transition-all disabled:opacity-50"
                >
                  {updateMutation.isPending ? 'Saving...' : 'Save User Changes'}
                </button>
              </form>
            ) : (
              <div className="p-6 text-[10px] font-mono text-text-tertiary">Select a user to edit RBAC settings.</div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

export default UsersPage
