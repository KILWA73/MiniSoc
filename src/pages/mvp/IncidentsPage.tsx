import React, { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bot, CheckCircle2, Layers3, Send, ShieldCheck } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { api } from '../../services/api'
import PageHeader from '../../components/ui/PageHeader'
import StatusPill from '../../components/ui/StatusPill'
import EmptyState from '../../components/shared/EmptyState'
import StatusBadge from '../../components/shared/StatusBadge'
import { invalidateDashboardState, invalidateIncidentsState } from '../../lib/queryInvalidation'
import { queryKeys } from '../../lib/queryKeys'
import { useAuthStore } from '../../store/useAuthStore'
import type { Incident, IncidentStatus } from '../../types/api'

const COLUMNS: IncidentStatus[] = ['open', 'in_progress', 'closed']

const IncidentsPage: React.FC = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const currentUser = useAuthStore((state) => state.user)
  const canMutateIncidents = currentUser?.role === 'admin' || currentUser?.role === 'analyst'
  const [searchParams] = useSearchParams()
  const requestedIncidentId = searchParams.get('incidentId')
  const [selectedId, setSelectedId] = useState<string | null>(requestedIncidentId)
  const [noteBody, setNoteBody] = useState('')

  const { data: incidents = [], isLoading, isError } = useQuery({
    queryKey: queryKeys.incidents.all,
    queryFn: async () => {
      const response = await api.get<Incident[]>('/incidents/')
      return response.data
    },
  })

  useEffect(() => {
    if (requestedIncidentId) {
      setSelectedId(requestedIncidentId)
      return
    }
    if (!selectedId && incidents.length > 0) {
      setSelectedId(incidents[0].id)
    }
  }, [incidents, requestedIncidentId, selectedId])

  const selectedIncident = incidents.find((incident) => incident.id === selectedId) ?? null

  const updateIncidentMutation = useMutation({
    mutationFn: async ({ incidentId, payload }: { incidentId: string; payload: Partial<Incident> }) => {
      const response = await api.patch<Incident>(`/incidents/${incidentId}`, payload)
      return response.data
    },
    onSuccess: () => {
      void invalidateIncidentsState(queryClient)
      void invalidateDashboardState(queryClient)
    },
  })

  const addNoteMutation = useMutation({
    mutationFn: async ({ incidentId, body }: { incidentId: string; body: string }) => {
      const response = await api.post<Incident>(`/incidents/${incidentId}/notes`, { body })
      return response.data
    },
    onSuccess: () => {
      setNoteBody('')
      void invalidateIncidentsState(queryClient)
    },
  })

  const closeMutation = useMutation({
    mutationFn: async (incidentId: string) => {
      const response = await api.post<Incident>(`/incidents/${incidentId}/close`)
      return response.data
    },
    onSuccess: () => {
      void invalidateIncidentsState(queryClient)
      void invalidateDashboardState(queryClient)
    },
  })

  const groupedIncidents = useMemo(
    () =>
      COLUMNS.map((status) => ({
        status,
        items: incidents.filter((incident) => incident.status === status),
      })),
    [incidents]
  )

  return (
    <div className="density-comfortable flex min-h-full flex-col space-y-6 animate-in slide-in-from-bottom-4 duration-700">
      <PageHeader
        title="Incident Command"
        eyebrow="Response workflow"
        description="Track open investigations, move incidents through response, and keep analyst notes close to the case."
        actions={(
          <>
            <StatusPill tone="warning">{incidents.filter((incident) => incident.status === 'open').length} open</StatusPill>
            <StatusPill tone="info">{incidents.filter((incident) => incident.status === 'in_progress').length} investigating</StatusPill>
          </>
        )}
      />

      <div className="flex min-h-[620px] flex-1 flex-col gap-6 2xl:flex-row">
        <div className="grid flex-1 grid-cols-1 gap-5 xl:grid-cols-3">
          {groupedIncidents.map(({ status, items }) => {
            const title = status.replace('_', ' ')
            return (
              <div key={status} className="flex min-h-[320px] flex-col rounded-md border border-white/10 bg-bg-secondary/80">
                <div className="border-b border-white/10 bg-bg-tertiary/50 p-4">
                  <h3 className="text-sm font-semibold capitalize text-text-primary">{title} ({items.length})</h3>
                </div>
                <div className="space-y-3 overflow-y-auto p-4">
                  {isLoading && <p className="text-center text-sm text-text-tertiary">Loading incidents...</p>}
                  {isError && <p className="text-center text-sm text-brand-red">Unable to load incidents.</p>}
                  {!isLoading && items.length === 0 && (
                    <EmptyState icon={Layers3} title="No incidents in this lane" description="New incidents will appear here when created." />
                  )}
                  {items.map((incident) => (
                    <button
                      key={incident.id}
                      onClick={() => setSelectedId(incident.id)}
                      className={`w-full rounded-md border bg-bg-primary/70 p-4 text-left transition-colors ${
                        selectedId === incident.id ? 'border-brand-blue/45' : 'border-white/10 hover:border-brand-blue/30'
                      }`}
                    >
                      <div className="flex justify-between">
                        <span className="text-xs font-mono text-text-secondary">{incident.id}</span>
                        <StatusBadge status="configured" label={incident.severity} />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-text-primary">{incident.title}</p>
                      <p className="mt-1 text-xs text-text-tertiary">{incident.assignee_name ?? 'Unassigned'}</p>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        <aside className="w-full shrink-0 overflow-y-auto rounded-md border border-white/10 bg-bg-secondary/90 p-5 2xl:w-96">
          {selectedIncident ? (
            <div className="space-y-5">
              <div className="border-b border-white/10 pb-4">
                <div className="text-xs font-mono text-text-tertiary">{selectedIncident.id}</div>
                <h3 className="mt-2 text-xl font-display font-semibold text-text-primary">{selectedIncident.title}</h3>
                <p className="mt-2 text-xs text-text-tertiary">
                  {selectedIncident.assignee_name ?? 'Unassigned'} // {selectedIncident.status}
                </p>
              </div>

              <div>
                <div className="mb-2 text-xs font-medium text-text-tertiary">Description</div>
                <p className="text-sm leading-relaxed text-text-primary">{selectedIncident.description ?? 'No description provided.'}</p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-text-tertiary">Workflow</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => updateIncidentMutation.mutate({ incidentId: selectedIncident.id, payload: { status: 'in_progress' } })}
                    disabled={!canMutateIncidents}
                    className="action-button-secondary px-2 py-2 text-xs"
                  >
                    <ShieldCheck size={12} className="inline mr-2" />
                    Investigate
                  </button>
                  <button
                    onClick={() => closeMutation.mutate(selectedIncident.id)}
                    disabled={!canMutateIncidents}
                    className="action-button-secondary px-2 py-2 text-xs hover:border-brand-green/40"
                  >
                    <CheckCircle2 size={12} className="inline mr-2" />
                    Close
                  </button>
                </div>
                <button
                  onClick={() => navigate(`/ai?contextType=incident&contextId=${selectedIncident.id}`)}
                  className="action-button-secondary w-full border-brand-blue/30 bg-brand-blue/10 text-text-primary"
                >
                  <Bot size={12} className="inline mr-2" />
                  Analyze In AI
                </button>
              </div>

              <div>
                <div className="mb-2 text-xs font-medium text-text-tertiary">Linked Alerts</div>
                <div className="space-y-2">
                  {selectedIncident.linked_alerts.map((alert) => (
                    <div key={alert.id} className="rounded-md border border-white/10 bg-bg-tertiary/40 p-3">
                      <div className="text-xs font-mono text-brand-blue">{alert.id}</div>
                      <div className="mt-1 text-sm text-text-primary">{alert.rule}</div>
                    </div>
                  ))}
                  {selectedIncident.linked_alerts.length === 0 && (
                    <EmptyState icon={ShieldCheck} title="No linked alerts" description="Convert or attach related alerts to enrich this incident." />
                  )}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-medium text-text-tertiary">Notes</div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedIncident.notes.map((note) => (
                    <div key={note.id} className="rounded-md border border-white/10 bg-bg-tertiary/40 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-brand-blue">{note.author_name}</span>
                        <span className="text-xs font-mono text-text-tertiary">{note.created_at.slice(0, 16).replace('T', ' ')}</span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-text-primary">{note.body}</p>
                    </div>
                  ))}
                  {selectedIncident.notes.length === 0 && (
                    <EmptyState icon={Send} title="No notes yet" description="Add analyst notes to preserve investigation context." />
                  )}
                </div>
                <div className="mt-3 flex gap-2">
                  <textarea
                    value={noteBody}
                    onChange={(event) => setNoteBody(event.target.value)}
                    placeholder="Add analyst note..."
                    disabled={!canMutateIncidents}
                    className="field-control min-h-20 flex-1"
                  />
                </div>
                <button
                  onClick={() => selectedIncident && addNoteMutation.mutate({ incidentId: selectedIncident.id, body: noteBody })}
                  disabled={!noteBody.trim() || !canMutateIncidents}
                  className="action-button-primary mt-2 w-full"
                >
                  <Send size={12} className="inline mr-2" />
                  Save Note
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center text-text-tertiary">
              <Layers3 size={28} className="mb-3 text-brand-blue" />
              <div className="text-sm font-medium">Select an incident to inspect</div>
              <div className="mt-2 text-sm">Status updates, notes, and AI triage appear here.</div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

export default IncidentsPage
