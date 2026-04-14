import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { validateSmokePayload } = require('./desktop-smoke-contract.cjs')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const exePath = process.env.MINISOC_SMOKE_EXE
  ? path.resolve(process.env.MINISOC_SMOKE_EXE)
  : path.join(repoRoot, 'release', 'win-unpacked', 'MiniSOC.exe')

if (!fs.existsSync(exePath)) {
  throw new Error(`Desktop smoke executable was not found at ${exePath}. Run npm run desktop:build first.`)
}

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'minisoc-smoke-'))
const smokeFile = path.join(userDataDir, 'desktop-smoke.json')
const child = spawn(exePath, [], {
  env: {
    ...process.env,
    MINISOC_USER_DATA_DIR: userDataDir,
    MINISOC_DESKTOP_SMOKE: '1',
    MINISOC_ALLOW_INSECURE_DESKTOP_STORAGE: process.env.MINISOC_ALLOW_INSECURE_DESKTOP_STORAGE || '1',
  },
  stdio: 'inherit',
  windowsHide: true,
})

const timeout = setTimeout(() => {
  child.kill()
  throw new Error('Desktop smoke test timed out waiting for MiniSOC to exit.')
}, 120_000)

child.on('exit', (code) => {
  clearTimeout(timeout)
  if (code !== 0) {
    throw new Error(`Desktop smoke executable exited with code ${code}`)
  }
  if (!fs.existsSync(smokeFile)) {
    throw new Error(`Desktop smoke output was not written at ${smokeFile}`)
  }
  const requireRecoveryHint = process.env.MINISOC_SMOKE_STRICT_CONTRACT === '1'
  const payload = validateSmokePayload(JSON.parse(fs.readFileSync(smokeFile, 'utf8')), { requireRecoveryHint })
  console.log(JSON.stringify(payload, null, 2))
})
