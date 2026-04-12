import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldAlert, KeyRound } from 'lucide-react'
import { api } from '../services/api'
import { useAuthStore } from '../store/useAuthStore'

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('admin@minisoc.local')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const login = useAuthStore(s => s.login)
  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      const params = new URLSearchParams()
      params.append('username', email)
      params.append('password', password)

      const response = await api.post('/auth/login', params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })
      
      const { access_token, user } = response.data
      login(access_token, user)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid operator ID or security key')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#060606] relative overflow-hidden">
      {/* Background visual element */}
      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-5">
        <ShieldAlert size={600} className="text-brand-blue" />
      </div>

      <div className="w-full max-w-md z-10 p-8 glass-panel border border-white/10 rounded">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-display font-extrabold tracking-tighter text-brand-blue text-glow mb-2">
            MINISOC
          </h1>
          <p className="text-[10px] font-mono text-text-tertiary uppercase tracking-widest">
            Restricted Access Terminal
          </p>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 bg-brand-red/10 border border-brand-red/30 rounded text-brand-red text-[11px] font-mono text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-text-secondary uppercase">Operator ID</label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                data-testid="login-email"
                className="w-full bg-bg-secondary border border-white/10 px-4 py-3 text-xs font-mono text-text-primary rounded focus:border-brand-blue focus:outline-none focus:ring-1 focus:ring-brand-blue/50 outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-mono text-text-secondary uppercase">Security Key</label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                data-testid="login-password"
                className="w-full bg-bg-secondary border border-white/10 px-4 py-3 text-xs font-mono text-text-primary rounded focus:border-brand-blue focus:outline-none focus:ring-1 focus:ring-brand-blue/50 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            data-testid="login-submit"
            className="w-full flex items-center justify-center gap-2 py-3 bg-brand-blue text-white text-[11px] font-mono uppercase tracking-widest rounded hover:bg-brand-blue/80 transition-all font-bold mt-4"
          >
            <KeyRound size={14} /> INITIALIZE SESSION
          </button>
        </form>
      </div>
    </div>
  )
}

export default LoginPage
