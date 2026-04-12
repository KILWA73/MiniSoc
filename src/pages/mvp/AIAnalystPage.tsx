import React, { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import rehypeSanitize from 'rehype-sanitize'
import { Bot, ChevronRight, Database, Hash, Search, Send, ShieldAlert, Terminal, User, Zap } from 'lucide-react'

import { api } from '../../services/api'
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
    queryKey: ['ai-context', contextType, contextId],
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
    <div className="h-[calc(100vh-140px)] flex flex-col space-y-6 animate-in fade-in duration-700">
      <div className="flex justify-between items-end border-b border-white/5 pb-4">
        <div>
          <h2 className="text-4xl font-display font-extrabold tracking-tighter text-text-primary uppercase leading-tight">
            AI Analyst
          </h2>
          <p className="text-xs font-mono text-text-tertiary mt-2">
            CONTEXTUAL TRIAGE // <span className="text-brand-purple font-bold">{context ? context.context_title.toUpperCase() : 'GENERAL MODE'}</span>
          </p>
        </div>
        <div className="px-3 py-1 bg-brand-purple/10 border-l-2 border-brand-purple text-[10px] font-mono text-brand-purple uppercase">
          Model: {agentConfig.model}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-6 min-h-0">
        <section className="col-span-12 lg:col-span-8 flex flex-col glass-panel border border-white/5 relative overflow-hidden h-full">
          <div className="p-4 border-b border-white/5 flex items-center justify-between bg-bg-tertiary/40 shrink-0">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded bg-gradient-to-br from-brand-purple to-brand-blue flex items-center justify-center">
                <Bot size={16} className="text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-text-primary uppercase">MiniSOC Analyst</span>
                <span className="text-[10px] font-mono text-brand-green uppercase animate-pulse-fast">Online</span>
              </div>
            </div>
            <button
              onClick={() => setMessages([])}
              className="p-1 px-2 bg-bg-elevated text-[9px] font-mono text-text-tertiary hover:text-brand-red border border-white/5 rounded"
            >
              CLEAR
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
            {messages.length === 0 && (
              <div className="text-[11px] font-mono text-text-tertiary">
                Ask for triage, impact, MITRE mapping, remediation steps, or a concise executive summary.
              </div>
            )}
            {messages.map((msg, index) => (
              <div key={`${msg.timestamp}-${index}`} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-4 rounded-lg border flex gap-4 ${
                  msg.role === 'user'
                    ? 'bg-brand-blue/10 border-brand-blue/20 flex-row-reverse'
                    : 'bg-bg-tertiary border-white/5'
                }`}>
                  <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center border ${
                    msg.role === 'user' ? 'bg-bg-primary border-brand-blue/30' : 'bg-bg-elevated border-brand-purple/30 text-brand-purple'
                  }`}>
                    {msg.role === 'user' ? <User size={14} /> : <Zap size={14} />}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-mono text-text-tertiary mb-1 uppercase tracking-widest">
                      {msg.role === 'user' ? 'Operator' : 'AI Analysis'} // {msg.timestamp}
                    </span>
                    <div className="text-xs text-text-primary leading-relaxed font-body break-words">
                      {msg.role === 'ai' ? (
                        <ReactMarkdown
                          rehypePlugins={[rehypeSanitize]}
                          components={{
                            p: ({ ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                            code: ({ ...props }) => <code className="bg-bg-primary text-brand-blue px-1 py-0.5 rounded text-[10px] font-mono" {...props} />,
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

          <div className="p-6 border-t border-white/5 bg-bg-tertiary/20 shrink-0">
            <div className="flex flex-wrap gap-2 mb-4">
              {quickActions.map((action) => {
                const Icon = ICON_MAP[action.icon] ?? Zap
                return (
                  <button
                    key={action.id}
                    onClick={() => sendMessage(action.prompt)}
                    className="flex items-center space-x-2 px-3 py-1 bg-bg-elevated border border-white/5 hover:border-brand-blue transition-all rounded text-[10px] font-mono text-text-secondary hover:text-brand-blue"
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
                className="w-full bg-bg-elevated border border-white/10 p-3 pr-12 text-xs font-body text-text-primary focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/30 outline-none rounded-md transition-all shadow-inner"
              />
              <button
                onClick={() => sendMessage(inputValue)}
                className="absolute right-2 top-1.5 p-2 bg-brand-blue/80 hover:bg-brand-blue text-white rounded transition-colors"
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </section>

        <section className="col-span-12 lg:col-span-4 space-y-6 overflow-y-auto pr-1">
          <div className="glass-panel p-5 border-l-4 border-brand-purple h-full flex flex-col">
            <h3 className="text-xs font-display font-bold text-text-primary uppercase tracking-widest mb-6 border-b border-white/5 pb-2">Analysis Context</h3>
            {context ? (
              <div className="space-y-6 flex-1">
                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-text-tertiary uppercase">Active Context</span>
                  <div className="p-4 bg-bg-tertiary border border-brand-purple/30 rounded">
                    <div className="text-xs font-bold text-brand-purple">{context.context_title}</div>
                    <p className="text-xs font-body text-text-primary mt-2">{context.context_summary}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <span className="text-[10px] font-mono text-text-tertiary uppercase">Latest Events</span>
                  <div className="space-y-2">
                    {context.latest_events.map((event) => (
                      <div key={event} className="flex items-center justify-between p-3 bg-bg-tertiary/40 border border-white/5 rounded group hover:border-brand-blue/30 transition-all">
                        <div className="flex items-center space-x-3">
                          <Terminal size={14} className="text-brand-blue" />
                          <span className="text-xs text-text-primary font-mono">{event}</span>
                        </div>
                        <ChevronRight size={12} className="text-text-tertiary" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-[10px] font-mono text-text-tertiary">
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
