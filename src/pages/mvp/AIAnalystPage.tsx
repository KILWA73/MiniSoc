import React, { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import rehypeSanitize from 'rehype-sanitize'
import { Bot, ChevronRight, Database, Hash, Search, Send, ShieldAlert, Terminal, User, Zap } from 'lucide-react'

import { queryKeys } from '../../lib/queryKeys'
import { api } from '../../services/api'
import PageHeader from '../../components/ui/PageHeader'
import StatusPill from '../../components/ui/StatusPill'
import { useSOCStore } from '../../store/useSOCStore'
import type { AIContext } from '../../types/api'

const ICON_MAP: Record<string, React.ElementType> = {
  Hash,
  Database,
  ShieldAlert,
  Zap,
  Bot,
  Search,
}

interface ChatMessage {
  role: 'user' | 'ai'
  text: string
  timestamp: string
}

function nowTimestamp(): string {
  return new Date().toTimeString().slice(0, 8)
}

const AIAnalystPage: React.FC = () => {
  const quickActions = useSOCStore((state) => state.quickActions)
  const agentConfig = useSOCStore((state) => state.agentConfig)
  const [searchParams] = useSearchParams()
  const contextType = (searchParams.get('contextType') as 'alert' | 'incident' | null) ?? null
  const contextId = searchParams.get('contextId')

  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const { data: context } = useQuery({
    queryKey: queryKeys.ai.context(contextType, contextId),
    queryFn: async () => {
      if (!contextType || !contextId) {
        return null
      }
      const response = await api.get<AIContext>(`/ai/context/${contextType}/${contextId}`)
      return response.data
    },
    enabled: Boolean(contextType && contextId),
  })

  const chatMutation = useMutation({
    mutationFn: async (text: string) => {
      if (contextType === 'alert' && contextId) {
        const response = await api.post('/ai/analyze-alert', {
          model: agentConfig.model,
          prompt: text,
          context_type: 'alert',
          context_id: contextId,
          system_prompt: agentConfig.systemPrompt,
        })
        return response.data.response as string
      }
      if (contextType === 'incident' && contextId) {
        const response = await api.post('/ai/analyze-incident', {
          model: agentConfig.model,
          prompt: text,
          context_type: 'incident',
          context_id: contextId,
          system_prompt: agentConfig.systemPrompt,
        })
        return response.data.response as string
      }
      const response = await api.post('/ai/chat', {
        model: agentConfig.model,
        prompt: text,
        context_type: 'general',
        context_id: 'general',
        system_prompt: agentConfig.systemPrompt,
      })
      return response.data.response as string
    },
    onSuccess: (response) => {
      setMessages((current) => [
        ...current,
        {
          role: 'ai',
          text: response,
          timestamp: nowTimestamp(),
        },
      ])
    },
    onError: () => {
      setMessages((current) => [
        ...current,
        {
          role: 'ai',
          text: '[SYSTEM ERROR] Remote generation model failed to respond. Please check configuration.',
          timestamp: nowTimestamp(),
        },
      ])
    },
  })

  const sendMessage = (text: string) => {
    if (!text.trim()) {
      return
    }
    setMessages((current) => [
      ...current,
      {
        role: 'user',
        text,
        timestamp: nowTimestamp(),
      },
    ])
    setInputValue('')
    chatMutation.mutate(text)
  }

  return (
    <div className="density-comfortable flex min-h-[620px] flex-col space-y-6 animate-in fade-in duration-700">
      <PageHeader
        title="AI Analyst"
        eyebrow="Contextual triage"
        description={context ? `Active context: ${context.context_title}` : 'Ask for triage guidance, impact, MITRE mapping, remediation steps, or a concise summary.'}
        actions={<StatusPill tone="info">Model: {agentConfig.model}</StatusPill>}
      />

      <div className="grid min-h-0 flex-1 grid-cols-12 gap-6">
        <section className="col-span-12 flex min-h-[560px] flex-col overflow-hidden rounded-md border border-white/10 bg-bg-secondary/90 lg:col-span-8">
          <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-bg-tertiary/50 p-4">
            <div className="flex items-center space-x-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-brand-blue/30 bg-brand-blue/10">
                <Bot size={16} className="text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-text-primary">MiniSOC Analyst</span>
                <span className="text-xs text-brand-green">Ready</span>
              </div>
            </div>
            <button
              onClick={() => setMessages([])}
              className="action-button-secondary px-3 py-1.5 text-xs hover:border-brand-red/40 hover:text-brand-red"
            >
              Clear
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto p-5 scroll-smooth sm:p-6">
            {messages.length === 0 && (
              <div className="surface-card-muted text-sm text-text-tertiary">
                Ask for triage, impact, MITRE mapping, remediation steps, or a concise executive summary.
              </div>
            )}
            {messages.map((msg, index) => (
              <div key={`${msg.timestamp}-${index}`} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex max-w-[92%] gap-4 rounded-md border p-4 ${
                  msg.role === 'user'
                    ? 'bg-brand-blue/10 border-brand-blue/20 flex-row-reverse'
                    : 'bg-bg-tertiary border-white/5'
                }`}>
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${
                    msg.role === 'user' ? 'bg-bg-primary border-brand-blue/30' : 'bg-bg-elevated border-brand-blue/30 text-brand-blue'
                  }`}>
                    {msg.role === 'user' ? <User size={14} /> : <Zap size={14} />}
                  </div>
                  <div className="flex flex-col">
                    <span className="mb-1 text-xs text-text-tertiary">
                      {msg.role === 'user' ? 'Operator' : 'AI analysis'} / {msg.timestamp}
                    </span>
                    <div className="text-sm leading-relaxed text-text-primary break-words">
                      {msg.role === 'ai' ? (
                        <ReactMarkdown
                          rehypePlugins={[rehypeSanitize]}
                          components={{
                            p: ({ ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                            code: ({ ...props }) => <code className="rounded bg-bg-primary px-1 py-0.5 text-xs font-mono text-brand-blue" {...props} />,
                            strong: ({ ...props }) => <strong className="font-bold text-white" {...props} />,
                            a: ({ href, children, ...props }) => {
                              const safeHttp =
                                typeof href === 'string' &&
                                (href.startsWith('https://') || href.startsWith('http://'))
                              return (
                                <a
                                  href={href}
                                  {...props}
                                  {...(safeHttp ? { target: '_blank', rel: 'noopener noreferrer' } : { rel: 'noopener noreferrer' })}
                                >
                                  {children}
                                </a>
                              )
                            },
                          }}
                        >
                          {msg.text}
                        </ReactMarkdown>
                      ) : (
                        <div className="whitespace-pre-wrap">{msg.text}</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="shrink-0 border-t border-white/10 bg-bg-tertiary/30 p-5 sm:p-6">
            <div className="flex flex-wrap gap-2 mb-4">
              {quickActions.map((action) => {
                const Icon = ICON_MAP[action.icon] ?? Zap
                return (
                  <button
                    key={action.id}
                    onClick={() => sendMessage(action.prompt)}
                    className="action-button-secondary px-3 py-1.5 text-xs"
                    title={action.prompt}
                  >
                    <Icon size={11} />
                    <span>{action.label}</span>
                  </button>
                )
              })}
            </div>

            <div className="relative">
              <input
                type="text"
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && sendMessage(inputValue)}
                placeholder="Ask MiniSOC about the selected context..."
                className="field-control w-full pr-12"
              />
              <button
                onClick={() => sendMessage(inputValue)}
                className="absolute right-2 top-1.5 rounded-md bg-brand-blue/90 p-2 text-white transition-colors hover:bg-brand-blue"
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </section>

        <section className="col-span-12 space-y-6 overflow-y-auto lg:col-span-4">
          <div className="flex h-full flex-col rounded-md border border-white/10 bg-bg-secondary/90 p-5">
            <h3 className="mb-6 border-b border-white/10 pb-3 text-lg font-display font-semibold text-text-primary">Analysis Context</h3>
            {context ? (
              <div className="space-y-6 flex-1">
                <div className="space-y-2">
                  <span className="text-xs font-medium text-text-tertiary">Active context</span>
                  <div className="rounded-md border border-brand-blue/30 bg-brand-blue/10 p-4">
                    <div className="text-sm font-semibold text-brand-blue">{context.context_title}</div>
                    <p className="mt-2 text-sm text-text-primary">{context.context_summary}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <span className="text-xs font-medium text-text-tertiary">Latest events</span>
                  <div className="space-y-2">
                    {context.latest_events.map((event) => (
                      <div key={event} className="group flex items-center justify-between rounded-md border border-white/10 bg-bg-tertiary/40 p-3 transition-colors hover:border-brand-blue/30">
                        <div className="flex items-center space-x-3">
                          <Terminal size={14} className="text-brand-blue" />
                          <span className="text-sm font-mono text-text-primary">{event}</span>
                        </div>
                        <ChevronRight size={12} className="text-text-tertiary" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-sm leading-6 text-text-tertiary">
                Open AI from an alert or incident to get contextual analysis, or use general mode for ad-hoc SOC questions.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default AIAnalystPage
