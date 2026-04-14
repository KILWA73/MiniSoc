/**
 * Starts uvicorn for Playwright E2E (web stack). Uses a disposable SQLite file, migrates, seeds admin.
 * Expects PYTHON on PATH with backend dependencies installed (same as local dev).
 */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const backendDir = path.join(root, 'backend')
const dbFile = path.join(os.tmpdir(), `minisoc-e2e-${process.pid}.db`)
const dbUrl = `sqlite:///${dbFile.replace(/\\/g, '/')}`
const repoPython = path.join(backendDir, '.venv', 'Scripts', 'python.exe')

const python = process.env.PYTHON ?? (fs.existsSync(repoPython) ? repoPython : 'python')

const env = {
  ...process.env,
  DATABASE_URL: dbUrl,
  SECRET_KEY: 'e2e-test-secret-key-at-least-32-characters-long',
  DEMO_ADMIN_PASSWORD: 'E2E_Test_Admin_Pass_12',
  LOGIN_RATE_LIMIT: '100/minute',
  FRONTEND_URL: 'http://127.0.0.1:5174',
  FRONTEND_URLS: 'http://127.0.0.1:5174,null',
  ENVIRONMENT: 'test',
  OPEN_SEARCH_HOST: '127.0.0.1',
  OPEN_SEARCH_PORT: '9201',
  OPEN_SEARCH_USE_SSL: 'false',
  OPEN_SEARCH_VERIFY_CERTS: 'false',
  OPEN_SEARCH_SSL_ASSERT_HOSTNAME: 'false',
  OPEN_SEARCH_SSL_SHOW_WARN: 'false',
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

try {
  if (fs.existsSync(dbFile)) fs.unlinkSync(dbFile)
  await run(python, ['-m', 'alembic', 'upgrade', 'head'])
  await run(python, ['-m', 'app.seed'])
} catch (e) {
  console.error(e)
  process.exit(1)
}

const uvicorn = spawn(
  python,
  ['-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', '8799'],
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
