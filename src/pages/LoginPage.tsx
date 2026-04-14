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
      setError(err.response?.data?.detail || 'Invalid operator ID or password')
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg-primary px-6">
      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-[0.04]" aria-hidden="true">
        <ShieldAlert size={560} className="text-brand-blue" />
      </div>

      <div className="z-10 w-full max-w-md rounded-md border border-white/10 bg-bg-secondary/95 p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-4xl font-display font-semibold text-text-primary">
            MiniSOC
          </h1>
          <p className="text-sm text-text-tertiary">
            Sign in to the local security operations workspace.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-md border border-brand-red/30 bg-brand-red/10 px-4 py-3 text-center text-sm text-brand-red">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-secondary">Operator ID</label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                data-testid="login-email"
                className="field-control w-full px-4 py-3 font-mono"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-text-secondary">Operator Password</label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                data-testid="login-password"
                className="field-control w-full px-4 py-3 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            data-testid="login-submit"
            className="action-button-primary mt-4 w-full py-3"
          >
            <KeyRound size={14} /> Start session
          </button>
        </form>
      </div>
    </div>
  )
}

export default LoginPage
