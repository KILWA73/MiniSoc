import { useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AppRouter from './routes/AppRouter'
import ToastContainer from './components/ui/Toast'
import { useAuthBootstrap } from './hooks/useAuthBootstrap'
import { useRealtimeSync } from './hooks/useRealtimeSync'

const queryClient = new QueryClient()

function AppShell() {
  useAuthBootstrap()
  useRealtimeSync()

  return (
    <>
      <AppRouter />
      <ToastContainer />
    </>
  )
}

function App() {
  useEffect(() => {
    document.documentElement.classList.add('dark')
  }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <AppShell />
    </QueryClientProvider>
  )
}

export default App
