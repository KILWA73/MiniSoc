import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const backendDir = path.join(root, 'backend')

const repoPython =
  process.platform === 'win32'
    ? path.join(backendDir, '.venv', 'Scripts', 'python.exe')
    : path.join(backendDir, '.venv', 'bin', 'python')
const python = process.env.PYTHON ?? (fs.existsSync(repoPython) ? repoPython : 'python')

const env = {
  ...process.env,
  ENVIRONMENT: process.env.ENVIRONMENT ?? 'development',
  DATABASE_URL: process.env.DATABASE_URL ?? 'sqlite:///./minisoc.db',
  SECRET_KEY: process.env.SECRET_KEY ?? 'dev-secret-key-at-least-32-characters-long',
  DEMO_ADMIN_EMAIL: process.env.DEMO_ADMIN_EMAIL ?? 'admin@minisoc.local',
  DEMO_ADMIN_PASSWORD: process.env.DEMO_ADMIN_PASSWORD ?? 'AdminPass123!',
  LOGIN_RATE_LIMIT: process.env.LOGIN_RATE_LIMIT ?? '100/minute',
  FRONTEND_URL: process.env.FRONTEND_URL ?? 'http://127.0.0.1:5173',
  FRONTEND_URLS: process.env.FRONTEND_URLS ?? 'http://127.0.0.1:5173,null',
  OPEN_SEARCH_HOST: process.env.OPEN_SEARCH_HOST ?? '127.0.0.1',
  OPEN_SEARCH_PORT: process.env.OPEN_SEARCH_PORT ?? '9201',
  OPEN_SEARCH_USE_SSL: process.env.OPEN_SEARCH_USE_SSL ?? 'false',
  OPEN_SEARCH_VERIFY_CERTS: process.env.OPEN_SEARCH_VERIFY_CERTS ?? 'false',
  OPEN_SEARCH_SSL_ASSERT_HOSTNAME: process.env.OPEN_SEARCH_SSL_ASSERT_HOSTNAME ?? 'false',
  OPEN_SEARCH_SSL_SHOW_WARN: process.env.OPEN_SEARCH_SSL_SHOW_WARN ?? 'false',
  WAZUH_MANAGER_URL: process.env.WAZUH_MANAGER_URL ?? 'http://127.0.0.1:55000',
  WAZUH_API_VERIFY_SSL: process.env.WAZUH_API_VERIFY_SSL ?? 'false',
}

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { cwd: backendDir, env, stdio: 'inherit', shell: false })
    p.on('error', reject)
    p.on('close', (code) => {
      if (code === 0) resolve()
      else reject(new Error(`${cmd} ${args.join(' ')} exited ${code}`))
    })
  })
}

function isPortInUse(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = new net.Socket()
    socket.setTimeout(1000)
    socket.once('connect', () => {
      socket.destroy()
      resolve(true)
    })
    const closeAsFree = () => {
      socket.destroy()
      resolve(false)
    }
    socket.once('timeout', closeAsFree)
    socket.once('error', closeAsFree)
    socket.connect(port, host)
  })
}

try {
  await run(python, ['-m', 'alembic', 'upgrade', 'head'])
  await run(python, ['-m', 'app.seed'])
} catch (e) {
  console.error(e)
  process.exit(1)
}

if (await isPortInUse(8000)) {
  console.log('Backend already running on 127.0.0.1:8000, reusing existing process.')
  // Keep this process alive so `concurrently -k` does not terminate sibling processes.
  const keepAlive = setInterval(() => {}, 60_000)
  const shutdown = () => {
    clearInterval(keepAlive)
    process.exit(0)
  }
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
} else {
const uvicorn = spawn(
  python,
  ['-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', '8000'],
  { cwd: backendDir, env, stdio: 'inherit', shell: false }
)

uvicorn.on('exit', (code) => process.exit(code ?? 0))

const shutdown = () => {
  try {
    uvicorn.kill('SIGTERM')
  } catch {
    /* ignore */
  }
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
}
