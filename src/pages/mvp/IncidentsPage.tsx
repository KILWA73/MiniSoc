import React, { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bot, CheckCircle2, Layers3, Send, ShieldCheck } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { api } from '../../services/api'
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
    queryKey: ['incidents'],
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
      queryClient.invalidateQueries({ queryKey: ['incidents'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  const addNoteMutation = useMutation({
    mutationFn: async ({ incidentId, body }: { incidentId: string; body: string }) => {
      const response = await api.post<Incident>(`/incidents/${incidentId}/notes`, { body })
      return response.data
    },
    onSuccess: () => {
      setNoteBody('')
      queryClient.invalidateQueries({ queryKey: ['incidents'] })
    },
  })

  const closeMutation = useMutation({
    mutationFn: async (incidentId: string) => {
      const response = await api.post<Incident>(`/incidents/${incidentId}/close`)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incidents'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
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
    <div className="space-y-6 flex flex-col h-full animate-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-end border-b border-white/5 pb-4">
        <div>
          <h2 className="text-4xl font-display font-extrabold tracking-tighter text-text-primary uppercase leading-tight">
            Incident Command
          </h2>
          <p className="text-xs font-mono text-text-tertiary mt-2">
            KANBAN MVP // <span className="text-brand-amber font-bold">WORKFLOW ENABLED</span>
          </p>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 gap-6">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 flex-1 min-h-0 overflow-hidden pr-2">
          {groupedIncidents.map(({ status, items }) => {
            const title = status.replace('_', ' ').toUpperCase()
            return (
              <div key={status} className="flex flex-col bg-bg-secondary/40 border border-white/5 rounded min-h-0">
                <div className="p-3 border-b border-white/5 bg-bg-tertiary/40">
                  <h3 className="text-[11px] font-mono font-bold text-text-secondary uppercase">{title} ({items.length})</h3>
                </div>
                <div className="p-4 overflow-y-auto space-y-3">
                  {isLoading && <p className="text-[10px] font-mono text-text-tertiary text-center">LOADING...</p>}
                  {isError && <p className="text-[10px] font-mono text-brand-red text-center">API FETCH ERROR</p>}
                  {!isLoading && items.length === 0 && (
                    <p className="text-center text-[10px] font-mono text-text-tertiary mt-4">NO INCIDENTS</p>
                  )}
                  {items.map((incident) => (
                    <button
                      key={incident.id}
                      onClick={() => setSelectedId(incident.id)}
                      className={`w-full text-left p-3 bg-bg-primary/80 border rounded transition-colors ${
                        selectedId === incident.id ? 'border-brand-amber/40' : 'border-white/10 hover:border-brand-amber/30'
                      }`}
                    >
                      <div className="flex justify-between">
                        <span className="text-[10px] font-mono text-text-secondary">{incident.id}</span>
                        <span className="text-[8px] px-1.5 rounded font-mono uppercase bg-brand-blue/10 text-brand-blue border border-brand-blue/30">
                          {incident.severity}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-text-primary mt-2">{incident.title}</p>
                      <p className="text-[10px] font-mono text-text-tertiary mt-1">{incident.assignee_name ?? 'Unassigned'}</p>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        <aside className="w-80 shrink-0 glass-panel border border-white/5 rounded p-5 overflow-y-auto">
          {selectedIncident ? (
            <div className="space-y-5">
              <div className="border-b border-white/5 pb-4">
                <div className="text-[10px] font-mono text-text-tertiary">{selectedIncident.id}</div>
                <h3 className="text-xl font-display font-bold text-text-primary mt-2">{selectedIncident.title}</h3>
                <p className="text-[10px] font-mono text-text-tertiary mt-2">
                  {selectedIncident.assignee_name ?? 'Unassigned'} // {selectedIncident.status}
                </p>
              </div>

              <div>
                <div className="text-[10px] font-mono text-text-tertiary uppercase mb-2">Description</div>
                <p className="text-xs text-text-primary leading-relaxed">{selectedIncident.description ?? 'No description provided.'}</p>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-mono text-text-tertiary uppercase">Workflow</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => updateIncidentMutation.mutate({ incidentId: selectedIncident.id, payload: { status: 'in_progress' } })}
                    disabled={!canMutateIncidents}
                    className="py-2 text-[9px] font-mono bg-bg-elevated border border-white/10 rounded hover:border-brand-blue/40"
                  >
                    <ShieldCheck size={12} className="inline mr-2" />
                    Investigate
                  </button>
                  <button
                    onClick={() => closeMutation.mutate(selectedIncident.id)}
                    disabled={!canMutateIncidents}
                    className="py-2 text-[9px] font-mono bg-bg-elevated border border-white/10 rounded hover:border-brand-green/40"
                  >
                    <CheckCircle2 size={12} className="inline mr-2" />
                    Close
                  </button>
                </div>
                <button
                  onClick={() => navigate(`/ai?contextType=incident&contextId=${selectedIncident.id}`)}
                  className="w-full py-2 text-[9px] font-mono bg-brand-purple/90 text-white rounded hover:bg-brand-purple"
                >
                  <Bot size={12} className="inline mr-2" />
                  Analyze In AI
                </button>
              </div>

              <div>
                <div className="text-[10px] font-mono text-text-tertiary uppercase mb-2">Linked Alerts</div>
                <div className="space-y-2">
                  {selectedIncident.linked_alerts.map((alert) => (
                    <div key={alert.id} className="p-3 bg-bg-tertiary/20 border border-white/5 rounded">
                      <div className="text-[10px] font-mono text-brand-blue">{alert.id}</div>
                      <div className="text-xs text-text-primary mt-1">{alert.rule}</div>
                    </div>
                  ))}
                  {selectedIncident.linked_alerts.length === 0 && (
                    <div className="text-[10px] font-mono text-text-tertiary">No linked alerts.</div>
                  )}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-mono text-text-tertiary uppercase mb-2">Notes</div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedIncident.notes.map((note) => (
                    <div key={note.id} className="p-3 bg-bg-tertiary/20 border border-white/5 rounded">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-brand-blue">{note.author_name}</span>
                        <span className="text-[9px] font-mono text-text-tertiary">{note.created_at.slice(0, 16).replace('T', ' ')}</span>
                      </div>
                      <p className="text-xs text-text-primary mt-2 leading-relaxed">{note.body}</p>
                    </div>
                  ))}
                  {selectedIncident.notes.length === 0 && (
                    <div className="text-[10px] font-mono text-text-tertiary">No notes yet.</div>
                  )}
                </div>
                <div className="mt-3 flex gap-2">
                  <textarea
                    value={noteBody}
                    onChange={(event) => setNoteBody(event.target.value)}
                    placeholder="Add analyst note..."
                    disabled={!canMutateIncidents}
                    className="flex-1 min-h-20 bg-bg-primary border border-white/10 rounded p-3 text-xs text-text-primary"
                  />
                </div>
                <button
                  onClick={() => selectedIncident && addNoteMutation.mutate({ incidentId: selectedIncident.id, body: noteBody })}
                  disabled={!noteBody.trim() || !canMutateIncidents}
                  className="mt-2 w-full py-2 text-[9px] font-mono bg-brand-blue/90 text-white rounded disabled:opacity-40"
                >
                  <Send size={12} className="inline mr-2" />
                  Save Note
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center text-text-tertiary">
              <Layers3 size={28} className="mb-3 text-brand-blue" />
              <div className="text-[11px] font-mono uppercase tracking-widest">Select an incident to inspect</div>
              <div className="text-[10px] font-mono mt-2">Status updates, notes, and AI triage appear here.</div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

export default IncidentsPage
