const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
const { safeStorage } = require('electron')
const {
  mergeSiemFromFlatPayload,
  hasLegacyPlaintextSecrets,
  canPersistRequiredSecrets,
  isHttpServiceUrlAllowed,
} = require('./config-merge-pure.cjs')

const CONFIG_VERSION = 2
const SECRET_PREFIX = 'enc:'

function generateSecretKey() {
  return crypto.randomBytes(48).toString('hex')
}

function generateDemoPassword() {
  return `${crypto.randomBytes(18).toString('base64url')}#A1`
}

function isPlaintextFallbackAllowed() {
  return process.env.MINISOC_ALLOW_INSECURE_DESKTOP_STORAGE === '1'
}

function assertSecretProtectionAvailable() {
  if (canPersistRequiredSecrets({
    encryptionAvailable: safeStorage.isEncryptionAvailable(),
    plaintextFallbackAllowed: isPlaintextFallbackAllowed(),
  })) {
    return
  }

  throw new Error(
    'MiniSOC secure desktop storage is unavailable. Set MINISOC_ALLOW_INSECURE_DESKTOP_STORAGE=1 only for local debugging.'
  )
}

function protectSecret(value) {
  if (!value) {
    return ''
  }

  if (!safeStorage.isEncryptionAvailable() && !isPlaintextFallbackAllowed()) {
    assertSecretProtectionAvailable()
  }
  if (!safeStorage.isEncryptionAvailable()) {
    return value
  }

  return `${SECRET_PREFIX}${safeStorage.encryptString(value).toString('base64')}`
}

function revealSecret(value) {
  if (!value || typeof value !== 'string') {
    return ''
  }

  if (!value.startsWith(SECRET_PREFIX)) {
    return value
  }

  assertSecretProtectionAvailable()
  if (!safeStorage.isEncryptionAvailable()) {
    return ''
  }

  return safeStorage.decryptString(Buffer.from(value.slice(SECRET_PREFIX.length), 'base64'))
}

function buildDefaultDesktopConfig() {
  const timestamp = new Date().toISOString()
  return {
    version: CONFIG_VERSION,
    meta: {
      createdAt: timestamp,
      updatedAt: timestamp,
      setupCompleted: false,
      secretsProtected: safeStorage.isEncryptionAvailable(),
    },
    auth: {
      demoAdminEmail: 'admin@minisoc.local',
      demoAdminName: 'System Admin',
      demoAdminRole: 'admin',
      demoAdminPassword: generateDemoPassword(),
    },
    security: {
      secretKey: generateSecretKey(),
    },
    ai: {
      defaultModel: 'groq',
      groqApiKey: '',
      geminiApiKey: '',
      ollamaBaseUrl: 'http://localhost:11434',
    },
    siem: {
      openSearchHost: 'localhost',
      openSearchPort: 9200,
      openSearchUseSSL: false,
      openSearchVerifyCerts: false,
      openSearchSslAssertHostname: false,
      openSearchSslShowWarn: false,
      openSearchTimeoutSeconds: 2,
      wazuhManagerUrl: 'http://localhost:55000',
      wazuhApiUsername: '',
      wazuhApiPassword: '',
      wazuhApiVerifySSL: false,
      wazuhApiTimeoutSeconds: 5,
    },
  }
}

function sanitizeUrl(value, fallback) {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

function sanitizeDesktopConfig(input = {}, options = {}) {
  const defaults = buildDefaultDesktopConfig()
  const existingFile = Boolean(options.existingFile)
  const currentPassword = revealSecret(input.auth?.demoAdminPassword)
  const currentSecretKey = revealSecret(input.security?.secretKey)
  const currentGroqKey = revealSecret(input.ai?.groqApiKey)
  const currentGeminiKey = revealSecret(input.ai?.geminiApiKey)
  const currentWazuhPassword = revealSecret(input.siem?.wazuhApiPassword)

  const config = {
    version: Number.isInteger(input.version) ? input.version : defaults.version,
    meta: {
      createdAt: input.meta?.createdAt || defaults.meta.createdAt,
      updatedAt: new Date().toISOString(),
      setupCompleted:
        typeof input.meta?.setupCompleted === 'boolean'
          ? input.meta.setupCompleted
          : existingFile,
      secretsProtected: safeStorage.isEncryptionAvailable(),
    },
    auth: {
      demoAdminEmail:
        typeof input.auth?.demoAdminEmail === 'string' && input.auth.demoAdminEmail.trim()
          ? input.auth.demoAdminEmail.trim().toLowerCase()
          : defaults.auth.demoAdminEmail,
      demoAdminName:
        typeof input.auth?.demoAdminName === 'string' && input.auth.demoAdminName.trim()
          ? input.auth.demoAdminName.trim()
          : defaults.auth.demoAdminName,
      demoAdminRole: 'admin',
      demoAdminPassword:
        currentPassword && currentPassword.length >= 12
          ? currentPassword
          : defaults.auth.demoAdminPassword,
    },
    security: {
      secretKey:
        currentSecretKey && currentSecretKey.length >= 32
          ? currentSecretKey
          : defaults.security.secretKey,
    },
    ai: {
      defaultModel: ['groq', 'gemini', 'ollama'].includes(input.ai?.defaultModel)
        ? input.ai.defaultModel
        : defaults.ai.defaultModel,
      groqApiKey: typeof currentGroqKey === 'string' ? currentGroqKey : '',
      geminiApiKey: typeof currentGeminiKey === 'string' ? currentGeminiKey : '',
      ollamaBaseUrl: sanitizeUrl(input.ai?.ollamaBaseUrl, defaults.ai.ollamaBaseUrl),
    },
    siem: {
      openSearchHost:
        typeof input.siem?.openSearchHost === 'string' && input.siem.openSearchHost.trim()
          ? input.siem.openSearchHost.trim()
          : defaults.siem.openSearchHost,
      openSearchPort:
        Number.isInteger(input.siem?.openSearchPort) &&
        input.siem.openSearchPort > 0 &&
        input.siem.openSearchPort <= 65535
          ? input.siem.openSearchPort
          : defaults.siem.openSearchPort,
      openSearchUseSSL:
        typeof input.siem?.openSearchUseSSL === 'boolean'
          ? input.siem.openSearchUseSSL
          : defaults.siem.openSearchUseSSL,
      openSearchVerifyCerts:
        typeof input.siem?.openSearchVerifyCerts === 'boolean'
          ? input.siem.openSearchVerifyCerts
          : defaults.siem.openSearchVerifyCerts,
      openSearchSslAssertHostname:
        typeof input.siem?.openSearchSslAssertHostname === 'boolean'
          ? input.siem.openSearchSslAssertHostname
          : defaults.siem.openSearchSslAssertHostname,
      openSearchSslShowWarn:
        typeof input.siem?.openSearchSslShowWarn === 'boolean'
          ? input.siem.openSearchSslShowWarn
          : defaults.siem.openSearchSslShowWarn,
      openSearchTimeoutSeconds:
        typeof input.siem?.openSearchTimeoutSeconds === 'number' &&
        input.siem.openSearchTimeoutSeconds >= 0.5 &&
        input.siem.openSearchTimeoutSeconds <= 30
          ? input.siem.openSearchTimeoutSeconds
          : defaults.siem.openSearchTimeoutSeconds,
      wazuhManagerUrl: sanitizeUrl(input.siem?.wazuhManagerUrl, defaults.siem.wazuhManagerUrl),
      wazuhApiUsername:
        typeof input.siem?.wazuhApiUsername === 'string'
          ? input.siem.wazuhApiUsername.trim()
          : defaults.siem.wazuhApiUsername,
      wazuhApiPassword: typeof currentWazuhPassword === 'string' ? currentWazuhPassword : '',
      wazuhApiVerifySSL:
        typeof input.siem?.wazuhApiVerifySSL === 'boolean'
          ? input.siem.wazuhApiVerifySSL
          : defaults.siem.wazuhApiVerifySSL,
      wazuhApiTimeoutSeconds:
        typeof input.siem?.wazuhApiTimeoutSeconds === 'number' &&
        input.siem.wazuhApiTimeoutSeconds >= 0.5 &&
        input.siem.wazuhApiTimeoutSeconds <= 30
          ? input.siem.wazuhApiTimeoutSeconds
          : defaults.siem.wazuhApiTimeoutSeconds,
    },
  }

  if (config.siem.openSearchUseSSL && config.siem.openSearchVerifyCerts && !config.siem.openSearchSslAssertHostname) {
    config.siem.openSearchSslAssertHostname = true
  }

  return config
}

function serializeDesktopConfig(config) {
  return {
    version: CONFIG_VERSION,
    meta: {
      ...config.meta,
      updatedAt: new Date().toISOString(),
      secretsProtected: safeStorage.isEncryptionAvailable(),
    },
    auth: {
      ...config.auth,
      demoAdminPassword: protectSecret(config.auth.demoAdminPassword),
    },
    security: {
      secretKey: protectSecret(config.security.secretKey),
    },
    ai: {
      ...config.ai,
      groqApiKey: protectSecret(config.ai.groqApiKey),
      geminiApiKey: protectSecret(config.ai.geminiApiKey),
    },
    siem: {
      ...config.siem,
      wazuhApiPassword: protectSecret(config.siem.wazuhApiPassword),
    },
  }
}

function getDesktopConfigPath(userDataPath) {
  return path.join(userDataPath, 'desktop-config.json')
}

function getBackendLogPath(userDataPath) {
  return path.join(userDataPath, 'backend.log')
}

function readDesktopConfig(userDataPath) {
  const configPath = getDesktopConfigPath(userDataPath)
  const exists = fs.existsSync(configPath)

  if (!exists) {
    return {
      configPath,
      config: buildDefaultDesktopConfig(),
      exists: false,
    }
  }

  try {
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf8'))
    return {
      configPath,
      config: sanitizeDesktopConfig(raw, { existingFile: true }),
      exists: true,
    }
  } catch {
    return {
      configPath,
      config: buildDefaultDesktopConfig(),
      exists: false,
    }
  }
}

function writeDesktopConfig(userDataPath, config) {
  const configPath = getDesktopConfigPath(userDataPath)
  fs.mkdirSync(path.dirname(configPath), { recursive: true })
  fs.writeFileSync(
    configPath,
    JSON.stringify(serializeDesktopConfig(config), null, 2),
    'utf8'
  )
  return configPath
}

function ensureDesktopConfig(userDataPath) {
  const current = readDesktopConfig(userDataPath)
  let rawSnapshot = null
  if (current.exists) {
    try {
      rawSnapshot = JSON.parse(fs.readFileSync(current.configPath, 'utf8'))
    } catch {
      rawSnapshot = null
    }
  }

  const normalized = sanitizeDesktopConfig(current.config, { existingFile: current.exists })
  writeDesktopConfig(userDataPath, normalized)

  const legacyPlaintextDetected =
    Boolean(rawSnapshot) &&
    safeStorage.isEncryptionAvailable() &&
    hasLegacyPlaintextSecrets(rawSnapshot)

  return {
    configPath: current.configPath,
    config: normalized,
    legacyPlaintextSecretsMigrated: legacyPlaintextDetected,
  }
}

function buildRendererConfig(userDataPath, config) {
  return {
    desktop_enabled: true,
    config_path: getDesktopConfigPath(userDataPath),
    backend_log_path: getBackendLogPath(userDataPath),
    seeded_admin_email: config.auth.demoAdminEmail,
    demo_admin_password_configured: Boolean(config.auth.demoAdminPassword),
    default_ai_model: config.ai.defaultModel,
    open_search_host: config.siem.openSearchHost,
    open_search_port: config.siem.openSearchPort,
    open_search_use_ssl: config.siem.openSearchUseSSL,
    open_search_verify_certs: config.siem.openSearchVerifyCerts,
    open_search_ssl_assert_hostname: config.siem.openSearchSslAssertHostname,
    open_search_ssl_show_warn: config.siem.openSearchSslShowWarn,
    open_search_timeout_seconds: config.siem.openSearchTimeoutSeconds,
    wazuh_manager_url: config.siem.wazuhManagerUrl,
    wazuh_api_username: config.siem.wazuhApiUsername,
    wazuh_api_password_configured: Boolean(config.siem.wazuhApiPassword),
    wazuh_api_verify_ssl: config.siem.wazuhApiVerifySSL,
    wazuh_api_timeout_seconds: config.siem.wazuhApiTimeoutSeconds,
    ollama_base_url: config.ai.ollamaBaseUrl,
    groq_api_key_configured: Boolean(config.ai.groqApiKey),
    gemini_api_key_configured: Boolean(config.ai.geminiApiKey),
    restart_required: false,
    setup_completed: config.meta.setupCompleted,
    secrets_protected: config.meta.secretsProtected,
    insecure_storage_allowed: isPlaintextFallbackAllowed(),
  }
}

function getDesktopConfigForRenderer(userDataPath) {
  const { config } = ensureDesktopConfig(userDataPath)
  return buildRendererConfig(userDataPath, config)
}

function readNormalizedConfigOnly(userDataPath) {
  const current = readDesktopConfig(userDataPath)
  return sanitizeDesktopConfig(current.config, { existingFile: current.exists })
}

function isPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false
  }
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

function validateFlatPayload(payload) {
  if (!payload || typeof payload !== 'object' || !isPlainObject(payload)) {
    throw new Error('Desktop configuration payload must be a plain object.')
  }

  if (typeof payload.default_ai_model === 'string' && !['groq', 'gemini', 'ollama'].includes(payload.default_ai_model)) {
    throw new Error('Default AI model must be one of groq, gemini, or ollama.')
  }

  if (payload.open_search_port !== undefined) {
    const port = Number(payload.open_search_port)
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error('OpenSearch port must be between 1 and 65535.')
    }
  }

  if (typeof payload.open_search_host === 'string' && payload.open_search_host.trim()) {
    const port = Number(payload.open_search_port ?? 9200)
    if (!isHttpServiceUrlAllowed(`http://${payload.open_search_host.trim()}:${port}`)) {
      throw new Error('open_search_host must not target metadata or link-local addresses')
    }
  }

  if (payload.open_search_timeout_seconds !== undefined) {
    const timeout = Number(payload.open_search_timeout_seconds)
    if (Number.isNaN(timeout) || timeout < 0.5 || timeout > 30) {
      throw new Error('OpenSearch timeout must be between 0.5 and 30 seconds.')
    }
  }

  if (payload.wazuh_api_timeout_seconds !== undefined) {
    const timeout = Number(payload.wazuh_api_timeout_seconds)
    if (Number.isNaN(timeout) || timeout < 0.5 || timeout > 30) {
      throw new Error('Wazuh API timeout must be between 0.5 and 30 seconds.')
    }
  }

  if (typeof payload.demo_admin_password === 'string' && payload.demo_admin_password) {
    const passwordLength = Buffer.byteLength(payload.demo_admin_password, 'utf8')
    if (passwordLength < 12 || passwordLength > 72) {
      throw new Error('Desktop admin password must be between 12 and 72 bytes.')
    }
  }

  for (const key of ['wazuh_manager_url', 'ollama_base_url']) {
    const value = payload[key]
    if (typeof value === 'string' && value && !isHttpServiceUrlAllowed(value.trim())) {
      throw new Error(`${key} must be a safe http:// or https:// URL`)
    }
  }
}

function saveDesktopConfig(userDataPath, payload = {}) {
  validateFlatPayload(payload)
  const current = readNormalizedConfigOnly(userDataPath)

  if (
    !current.meta.setupCompleted &&
    payload.setup_completed === true &&
    !(typeof payload.demo_admin_password === 'string' && payload.demo_admin_password)
  ) {
    throw new Error('Complete desktop setup with a new administrator password before continuing.')
  }

  const next = sanitizeDesktopConfig(
    {
      version: CONFIG_VERSION,
      meta: {
        createdAt: current.meta.createdAt,
        setupCompleted:
          typeof payload.setup_completed === 'boolean'
            ? payload.setup_completed
            : current.meta.setupCompleted,
      },
      auth: {
        demoAdminEmail: current.auth.demoAdminEmail,
        demoAdminName: current.auth.demoAdminName,
        demoAdminRole: current.auth.demoAdminRole,
        demoAdminPassword:
          typeof payload.demo_admin_password === 'string' && payload.demo_admin_password
            ? payload.demo_admin_password
            : current.auth.demoAdminPassword,
      },
      security: {
        secretKey: current.security.secretKey,
      },
      ai: {
        defaultModel: payload.default_ai_model ?? current.ai.defaultModel,
        groqApiKey:
          typeof payload.groq_api_key === 'string' && payload.groq_api_key
            ? payload.groq_api_key
            : current.ai.groqApiKey,
        geminiApiKey:
          typeof payload.gemini_api_key === 'string' && payload.gemini_api_key
            ? payload.gemini_api_key
            : current.ai.geminiApiKey,
        ollamaBaseUrl: payload.ollama_base_url ?? current.ai.ollamaBaseUrl,
      },
      siem: mergeSiemFromFlatPayload(current.siem, payload),
    },
    { existingFile: true }
  )

  writeDesktopConfig(userDataPath, next)

  return {
    configPath: getDesktopConfigPath(userDataPath),
    config: next,
  }
}

function getDesktopSetupStatus(userDataPath) {
  const before = readDesktopConfig(userDataPath)
  const { configPath, config } = ensureDesktopConfig(userDataPath)

  return {
    available: true,
    first_run: !before.exists || !config.meta.setupCompleted,
    setup_completed: config.meta.setupCompleted,
    secrets_protected: config.meta.secretsProtected,
    insecure_storage_allowed: isPlaintextFallbackAllowed(),
    seeded_admin_email: config.auth.demoAdminEmail,
    config_path: configPath,
  }
}

module.exports = {
  ensureDesktopConfig,
  getDesktopConfigForRenderer,
  getDesktopConfigPath,
  getDesktopSetupStatus,
  readNormalizedConfigOnly,
  saveDesktopConfig,
}
