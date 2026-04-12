import { execSync, spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const frontendPort = 5174
const apiBaseUrl = 'http://127.0.0.1:8799/api'

const env = {
  ...process.env,
  VITE_API_BASE_URL: apiBaseUrl,
}

execSync('npx vite build', {
  cwd: root,
  env,
  stdio: 'inherit',
  shell: true,
})

const preview = spawn(
  `npx vite preview --host 127.0.0.1 --port ${frontendPort} --strictPort`,
  {
    cwd: root,
    env,
    stdio: 'inherit',
    shell: true,
  }
)

preview.on('exit', (code) => process.exit(code ?? 0))

const shutdown = () => {
  try {
    preview.kill('SIGTERM')
  } catch {
    /* ignore */
  }
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
