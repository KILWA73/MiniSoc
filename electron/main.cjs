const { app, BrowserWindow, dialog, ipcMain, shell } = require('electron')
const path = require('node:path')
const fs = require('node:fs')
const net = require('node:net')
const { spawn } = require('node:child_process')
const { restartBackendLifecycle, waitForBackendHealth } = require('./backend-lifecycle.cjs')
const {
  ensureDesktopConfig,
  getDesktopConfigForRenderer,
  getDesktopSetupStatus,
  saveDesktopConfig,
} = require('./desktop-config.cjs')

const BACKEND_HOST = '127.0.0.1'
const DEFAULT_BACKEND_PORT = Number(process.env.MINISOC_BACKEND_PORT || 8000)
const DEV_SERVER_URL = process.env.ELECTRON_RENDERER_URL

if (process.env.MINISOC_USER_DATA_DIR) {
  app.setPath('userData', path.resolve(process.env.MINISOC_USER_DATA_DIR))
}

let mainWindow = null
let splashWindow = null
let backendProcess = null
let isQuitting = false
let backendPort = DEFAULT_BACKEND_PORT
let backendLogFd = null
const hasSingleInstanceLock = app.requestSingleInstanceLock()

function isSecureStorageUnavailableError(error) {
  return error instanceof Error && error.message.includes('secure desktop storage is unavailable')
}

function fileExists(targetPath) {
  return Boolean(targetPath) && fs.existsSync(targetPath)
}

function getBackendApiUrl() {
  return `http://${BACKEND_HOST}:${backendPort}/api`
}

function getBackendHealthUrl() {
  return `http://${BACKEND_HOST}:${backendPort}/health`
}

function toSqliteUrl(filePath) {
  return `sqlite:///${filePath.replace(/\\/g, '/')}`
}

function getAppRoot() {
  return app.isPackaged ? process.resourcesPath : path.resolve(__dirname, '..')
}

function getSplashEntryPath() {
  return path.join(__dirname, 'splash.html')
}

function getRendererEntryPath() {
  if (app.isPackaged) {
    return path.join(app.getAppPath(), 'dist', 'index.html')
  }

  return path.join(path.resolve(__dirname, '..'), 'dist', 'index.html')
}

function getBackendRoot() {
  return path.join(getAppRoot(), 'backend')
}

function getPackagedBackendExecutablePath() {
  return path.join(process.resourcesPath, 'backend-runtime', 'minisoc-backend.exe')
}

function getDesktopDatabaseUrl() {
  const databasePath = path.join(app.getPath('userData'), 'minisoc-desktop.db')
  return toSqliteUrl(databasePath)
}

function getBackendLogPath() {
  return path.join(app.getPath('userData'), 'backend.log')
}

const ALLOWED_EXTERNAL_HOSTS = [
  'mitre.org',
  'attack.mitre.org',
  'github.com',
  'docs.minisoc.local'
]

function openExternalUrl(url) {
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && parsed.hostname === 'localhost')) {
      return false
    }
    if (
      parsed.hostname !== 'localhost' && 
      !ALLOWED_EXTERNAL_HOSTS.includes(parsed.hostname) && 
      !ALLOWED_EXTERNAL_HOSTS.some(host => parsed.hostname.endsWith('.' + host))
    ) {
      return false
    }
    void shell.openExternal(url)
    return true
  } catch {
    return false
  }
}

function resolvePythonExecutable(backendRoot) {
  const candidates = [
    process.env.MINISOC_BACKEND_PYTHON,
    path.join(backendRoot, '.venv', 'Scripts', 'python.exe'),
    path.join(backendRoot, '.venv', 'bin', 'python'),
    'python',
  ]

  return candidates.find((candidate) => candidate === 'python' || fileExists(candidate)) || null
}

function resolveBackendEnvironment(desktopConfig, backendRoot = null) {
  const env = { ...process.env }
  env.MINISOC_DESKTOP = '1'
  env.MINISOC_BACKEND_HOST = BACKEND_HOST
  env.MINISOC_BACKEND_PORT = String(backendPort)
  env.DATABASE_URL = env.DATABASE_URL || getDesktopDatabaseUrl()
  env.FRONTEND_URL = env.FRONTEND_URL || 'http://localhost:5173'
  env.FRONTEND_URLS = env.FRONTEND_URLS || 'http://localhost:5173,null'
  env.MINISOC_DESKTOP_CONFIG_PATH = getDesktopConfigPath()
  env.MINISOC_BACKEND_LOG_PATH = getBackendLogPath()
  // Electron-owned desktop config is the source of truth for runtime secrets and integrations.
  env.SECRET_KEY = desktopConfig.security.secretKey
  env.DEMO_ADMIN_EMAIL = desktopConfig.auth.demoAdminEmail
  env.DEMO_ADMIN_NAME = desktopConfig.auth.demoAdminName
  env.DEMO_ADMIN_ROLE = desktopConfig.auth.demoAdminRole
  env.DEMO_ADMIN_PASSWORD = desktopConfig.auth.demoAdminPassword
  env.DEFAULT_AI_MODEL = desktopConfig.ai.defaultModel
  env.GROQ_API_KEY = desktopConfig.ai.groqApiKey || ''
  env.GEMINI_API_KEY = desktopConfig.ai.geminiApiKey || ''
  env.OLLAMA_BASE_URL = desktopConfig.ai.ollamaBaseUrl
  env.OPEN_SEARCH_HOST = desktopConfig.siem.openSearchHost
  env.OPEN_SEARCH_PORT = String(desktopConfig.siem.openSearchPort)
  env.OPEN_SEARCH_USE_SSL = String(desktopConfig.siem.openSearchUseSSL)
  env.OPEN_SEARCH_VERIFY_CERTS = String(desktopConfig.siem.openSearchVerifyCerts)
  env.OPEN_SEARCH_SSL_ASSERT_HOSTNAME = String(desktopConfig.siem.openSearchSslAssertHostname)
  env.OPEN_SEARCH_SSL_SHOW_WARN = String(desktopConfig.siem.openSearchSslShowWarn)
  env.OPEN_SEARCH_TIMEOUT_SECONDS = String(desktopConfig.siem.openSearchTimeoutSeconds)
  env.WAZUH_MANAGER_URL = desktopConfig.siem.wazuhManagerUrl
  env.WAZUH_API_USERNAME = desktopConfig.siem.wazuhApiUsername || ''
  env.WAZUH_API_PASSWORD = desktopConfig.siem.wazuhApiPassword || ''
  env.WAZUH_API_VERIFY_SSL = String(desktopConfig.siem.wazuhApiVerifySSL)
  env.WAZUH_API_TIMEOUT_SECONDS = String(desktopConfig.siem.wazuhApiTimeoutSeconds)
  env.MINISOC_API_BASE_URL = getBackendApiUrl()
  env.MINISOC_DESKTOP_MODE = 'embedded'
  if (backendRoot) {
    env.PYTHONPATH = [backendRoot, env.PYTHONPATH].filter(Boolean).join(path.delimiter)
  }
  return env
}

function getDesktopConfigPath() {
  return path.join(app.getPath('userData'), 'desktop-config.json')
}

function createSplashWindow() {
  if (splashWindow && !splashWindow.isDestroyed()) {
    return splashWindow
  }

  splashWindow = new BrowserWindow({
    width: 620,
    height: 360,
    frame: false,
    resizable: false,
    minimizable: false,
    maximizable: false,
    show: false,
    center: true,
    backgroundColor: '#030712',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: !app.isPackaged,
    },
  })

  splashWindow.loadFile(getSplashEntryPath())
  splashWindow.once('ready-to-show', () => {
    splashWindow?.show()
  })

  return splashWindow
}

function closeSplashWindow() {
  if (splashWindow && !splashWindow.isDestroyed()) {
    splashWindow.close()
  }
  splashWindow = null
}

async function waitForBackend(timeoutMs = 60_000) {
  return waitForBackendHealth({
    getHealthUrl: getBackendHealthUrl,
    timeoutMs,
    isBackendRunning: () => Boolean(backendProcess && !backendProcess.killed),
  })
}

function canListenOnPort(port) {
  return new Promise((resolve) => {
    const server = net.createServer()

    server.once('error', () => {
      resolve(false)
    })

    server.once('listening', () => {
      server.close(() => resolve(true))
    })

    server.listen(port, BACKEND_HOST)
  })
}

async function reserveBackendPort() {
  const maxAttempts = 20
  for (let offset = 0; offset < maxAttempts; offset += 1) {
    const candidate = DEFAULT_BACKEND_PORT + offset
    const available = await canListenOnPort(candidate)
    if (available) {
      backendPort = candidate
      return
    }
  }

  throw new Error(`Unable to reserve a local backend port starting at ${DEFAULT_BACKEND_PORT}.`)
}

function stopBackend(timeoutMs = 10_000) {
  if (!backendProcess || backendProcess.killed) {
    backendProcess = null
    return Promise.resolve()
  }

  const processToStop = backendProcess

  return new Promise((resolve) => {
    let settled = false

    const finish = () => {
      if (settled) {
        return
      }
      settled = true
      if (backendProcess === processToStop) {
        backendProcess = null
      }
      resolve()
    }

    processToStop.once('exit', finish)

    try {
      processToStop.kill()
    } catch {
      finish()
      return
    }

    setTimeout(finish, timeoutMs)
  })
}

async function startBackend() {
  if (backendProcess) {
    return backendProcess
  }

  await reserveBackendPort()
  const { config: desktopConfig } = ensureDesktopConfig(app.getPath('userData'))
  process.env.MINISOC_API_BASE_URL = getBackendApiUrl()

  let launchCommand = null
  let launchArgs = []
  let launchCwd = app.isPackaged ? path.dirname(getPackagedBackendExecutablePath()) : getBackendRoot()

  if (app.isPackaged) {
    launchCommand = getPackagedBackendExecutablePath()
    if (!fileExists(launchCommand)) {
      throw new Error(`Bundled backend runtime was not found at ${launchCommand}`)
    }
  } else {
    const backendRoot = getBackendRoot()
    const pythonExecutable = resolvePythonExecutable(backendRoot)
    if (!pythonExecutable) {
      throw new Error('Unable to locate a Python runtime for the backend.')
    }
    launchCommand = pythonExecutable
    launchArgs = [path.join(backendRoot, 'app', 'desktop_entry.py')]
    launchCwd = backendRoot
  }

  const backendEnv = resolveBackendEnvironment(desktopConfig, app.isPackaged ? null : getBackendRoot())

  const spawnOptions = {
    cwd: launchCwd,
    env: backendEnv,
    windowsHide: true,
  }

  if (app.isPackaged) {
    backendLogFd = fs.openSync(getBackendLogPath(), 'a')
    spawnOptions.stdio = ['ignore', backendLogFd, backendLogFd]
  } else {
    spawnOptions.stdio = 'pipe'
  }

  backendProcess = spawn(launchCommand, launchArgs, {
    ...spawnOptions,
  })

  if (!app.isPackaged) {
    backendProcess.stdout.on('data', (chunk) => {
      process.stdout.write(`[minisoc-backend] ${chunk}`)
    })

    backendProcess.stderr.on('data', (chunk) => {
      process.stderr.write(`[minisoc-backend] ${chunk}`)
    })
  }

  const activeProcess = backendProcess

  backendProcess.on('exit', (code) => {
    if (backendLogFd !== null) {
      fs.closeSync(backendLogFd)
      backendLogFd = null
    }

    if (!isQuitting && code !== 0) {
      dialog.showErrorBox(
        'MiniSOC backend stopped',
        `The local API exited unexpectedly with code ${code ?? 'unknown'}. Check ${getBackendLogPath()} for details.`
      )
    }
    if (backendProcess === activeProcess) {
      backendProcess = null
    }
  })

  return backendProcess
}

async function createMainWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (mainWindow.isMinimized()) {
      mainWindow.restore()
    }
    mainWindow.focus()
    return
  }

  createSplashWindow()
  let backendReady = false
  try {
    await startBackend()
    await waitForBackend()
    backendReady = true
  } catch (error) {
    if (!isSecureStorageUnavailableError(error)) {
      throw error
    }
    console.warn(error.message)
  }

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 1180,
    minHeight: 760,
    backgroundColor: '#050814',
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      devTools: !app.isPackaged,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    openExternalUrl(url)
    return { action: 'deny' }
  })

  mainWindow.once('ready-to-show', () => {
    closeSplashWindow()
    mainWindow?.show()
    if (process.env.MINISOC_DESKTOP_SMOKE === '1') {
      const smokeOutput = {
        ok: true,
        backendReady,
        apiBaseUrl: getBackendApiUrl(),
        userDataDir: app.getPath('userData'),
        secureSetupBlocked: !backendReady,
        recoveryHint: backendReady
          ? 'Runtime healthy. Continue normal operations.'
          : 'Review docs/operations/recovery-runbook.md and backend.log before retrying.',
      }
      fs.writeFileSync(
        path.join(app.getPath('userData'), 'desktop-smoke.json'),
        JSON.stringify(smokeOutput, null, 2),
        'utf8'
      )
      setTimeout(() => app.quit(), 500)
    }
  })

  if (DEV_SERVER_URL) {
    await mainWindow.loadURL(DEV_SERVER_URL)
  } else {
    await mainWindow.loadFile(getRendererEntryPath())
  }

  if (!app.isPackaged) {
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  }
}

ipcMain.handle('desktop:get-setup-status', async () => {
  try {
    return getDesktopSetupStatus(app.getPath('userData'))
  } catch (error) {
    return {
      available: false,
      first_run: true,
      setup_completed: false,
      secrets_protected: false,
      insecure_storage_allowed: false,
      seeded_admin_email: 'admin@minisoc.local',
      config_path: getDesktopConfigPath(),
      blocked_reason: error instanceof Error ? error.message : 'Desktop secure storage is unavailable.',
    }
  }
})

ipcMain.handle('desktop:get-config', async () => {
  return getDesktopConfigForRenderer(app.getPath('userData'))
})

ipcMain.handle('desktop:save-config', async (_event, payload) => {
  try {
    saveDesktopConfig(app.getPath('userData'), payload)
    await restartBackendLifecycle({
      stopBackend,
      startBackend,
      waitForBackend,
      operation: 'save-config',
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Backend restart failed during save-config.'
    throw new Error(message)
  }
  return getDesktopConfigForRenderer(app.getPath('userData'))
})

ipcMain.handle('desktop:restart-backend', async () => {
  try {
    await restartBackendLifecycle({
      stopBackend,
      startBackend,
      waitForBackend,
      operation: 'restart-backend',
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Backend restart failed during restart-backend.'
    throw new Error(message)
  }
  return {
    apiBaseUrl: getBackendApiUrl(),
  }
})

let backendStopped = false
app.on('before-quit', (event) => {
  isQuitting = true
  if (backendProcess && !backendProcess.killed && !backendStopped) {
    event.preventDefault()
    stopBackend().then(() => {
      backendStopped = true
      app.quit()
    })
  } else if (!backendStopped) {
    backendStopped = true
    void stopBackend()
  }
})

if (!hasSingleInstanceLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore()
      }
      mainWindow.focus()
      return
    }

    void createMainWindow()
  })
}

if (hasSingleInstanceLock) {
  app.whenReady().then(async () => {
    try {
      await createMainWindow()
    } catch (error) {
      await stopBackend()
      closeSplashWindow()
      dialog.showErrorBox(
        'MiniSOC startup failed',
        error instanceof Error ? error.message : 'The desktop runtime could not start.'
      )
      app.quit()
    }

    app.on('activate', async () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        await createMainWindow()
      }
    })
  })
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
