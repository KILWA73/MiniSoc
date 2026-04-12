import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const repoRoot = path.resolve(__dirname, '..')
const backendRoot = path.join(repoRoot, 'backend')
const buildVenvRoot = path.join(backendRoot, '.desktop-build')
const buildPython = path.join(buildVenvRoot, 'Scripts', 'python.exe')
const requirementsPath = path.join(backendRoot, 'requirements-desktop-build.txt')
const specPath = path.join(backendRoot, 'minisoc_backend.spec')
const distPath = path.join(backendRoot, 'dist-desktop')
const workPath = path.join(backendRoot, 'build-desktop')

function run(command, args, options = {}) {
  execFileSync(command, args, {
    cwd: repoRoot,
    stdio: 'inherit',
    ...options,
  })
}

function canRun(command, args) {
  try {
    execFileSync(command, args, { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

function resolveBootstrapPython() {
  const override = process.env.MINISOC_BACKEND_BUILD_PYTHON
  if (override && canRun(override, ['--version'])) {
    return { command: override, args: [] }
  }

  const repoVenv = path.join(backendRoot, '.venv', 'Scripts', 'python.exe')
  if (existsSync(repoVenv) && canRun(repoVenv, ['--version'])) {
    return { command: repoVenv, args: [] }
  }

  const py313 = { command: 'py', args: ['-3.13'] }
  if (canRun(py313.command, [...py313.args, '--version'])) {
    return py313
  }

  const pyDefault = { command: 'py', args: ['-3'] }
  if (canRun(pyDefault.command, [...pyDefault.args, '--version'])) {
    return pyDefault
  }

  if (canRun('python', ['--version'])) {
    return { command: 'python', args: [] }
  }

  throw new Error('Unable to locate a Python interpreter for desktop backend packaging.')
}

function ensureBuildVirtualenv() {
  if (existsSync(buildPython)) {
    return
  }

  mkdirSync(buildVenvRoot, { recursive: true })
  const bootstrap = resolveBootstrapPython()
  run(bootstrap.command, [...bootstrap.args, '-m', 'venv', buildVenvRoot])
}

function installBuildDependencies() {
  run(buildPython, ['-m', 'pip', 'install', '--upgrade', 'pip', 'wheel'])
  run(buildPython, ['-m', 'pip', 'install', '-r', requirementsPath])
}

function cleanBuildOutputs() {
  rmSync(distPath, { recursive: true, force: true })
  rmSync(workPath, { recursive: true, force: true })
}

function buildBackend() {
  run(buildPython, [
    '-m',
    'PyInstaller',
    '--noconfirm',
    '--clean',
    '--distpath',
    distPath,
    '--workpath',
    workPath,
    specPath,
  ])
}

function verifyOutput() {
  const runtimeExe = path.join(distPath, 'minisoc-backend', 'minisoc-backend.exe')
  if (!existsSync(runtimeExe)) {
    throw new Error(`Desktop backend build did not produce ${runtimeExe}`)
  }

  const metadata = {
    builtAt: new Date().toISOString(),
    runtimeExe,
    requirementsHash: readFileSync(requirementsPath, 'utf8').length,
  }

  console.log(`Desktop backend ready: ${runtimeExe}`)
  console.log(JSON.stringify(metadata, null, 2))
}

ensureBuildVirtualenv()
installBuildDependencies()
cleanBuildOutputs()
buildBackend()
verifyOutput()
