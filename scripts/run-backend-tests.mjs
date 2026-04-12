import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const backendDir = path.join(root, 'backend')
const repoPython = path.join(backendDir, '.venv', 'Scripts', 'python.exe')
const python = process.env.PYTHON ?? (fs.existsSync(repoPython) ? repoPython : 'python')

execFileSync(python, ['-m', 'unittest', 'discover', '-s', 'tests'], {
  cwd: backendDir,
  stdio: 'inherit',
})
