import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const backendDir = path.join(root, 'backend')
const repoPython = path.join(backendDir, '.venv', 'Scripts', 'python.exe')
const python = process.env.PYTHON ?? (fs.existsSync(repoPython) ? repoPython : 'python')

const env = {
  ...process.env,
  ENVIRONMENT: process.env.ENVIRONMENT ?? 'test',
  DATABASE_URL: process.env.DATABASE_URL ?? 'sqlite://',
  SECRET_KEY: process.env.SECRET_KEY ?? 'test-secret-key-at-least-32-characters-long',
  DEMO_ADMIN_PASSWORD: process.env.DEMO_ADMIN_PASSWORD ?? 'Test_Admin_Pass_123!',
  LOGIN_RATE_LIMIT: process.env.LOGIN_RATE_LIMIT ?? '100/minute',
  OPEN_SEARCH_HOST: process.env.OPEN_SEARCH_HOST ?? '127.0.0.1',
  OPEN_SEARCH_PORT: process.env.OPEN_SEARCH_PORT ?? '9201',
  OPEN_SEARCH_USE_SSL: process.env.OPEN_SEARCH_USE_SSL ?? 'false',
  OPEN_SEARCH_VERIFY_CERTS: process.env.OPEN_SEARCH_VERIFY_CERTS ?? 'false',
  OPEN_SEARCH_SSL_ASSERT_HOSTNAME: process.env.OPEN_SEARCH_SSL_ASSERT_HOSTNAME ?? 'false',
  OPEN_SEARCH_SSL_SHOW_WARN: process.env.OPEN_SEARCH_SSL_SHOW_WARN ?? 'false',
  WAZUH_MANAGER_URL: process.env.WAZUH_MANAGER_URL ?? 'http://127.0.0.1:55000',
  WAZUH_API_VERIFY_SSL: process.env.WAZUH_API_VERIFY_SSL ?? 'true',
}

function runMigrationSmoke() {
  const smokeDir = fs.mkdtempSync(path.join(os.tmpdir(), 'minisoc-migration-smoke-'))
  const smokeDbPath = path.join(smokeDir, 'migration-smoke.db')
  const smokeEnv = {
    ...env,
    DATABASE_URL: `sqlite:///${smokeDbPath.replace(/\\/g, '/')}`,
  }

  execFileSync(python, ['-m', 'alembic', 'upgrade', 'head'], {
    cwd: backendDir,
    env: smokeEnv,
    stdio: 'inherit',
  })
}

runMigrationSmoke()

execFileSync(python, ['-m', 'unittest', 'discover', '-s', 'tests'], {
  cwd: backendDir,
  env,
  stdio: 'inherit',
})
