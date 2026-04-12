/**
 * Pure SIEM/config merge helpers (no Electron). Used by desktop-config.cjs and node tests.
 * @param {Record<string, unknown>} currentSiem camelCase siem block from sanitizeDesktopConfig
 * @param {Record<string, unknown>} payload flat snake_case payload from renderer
 */
function mergeSiemFromFlatPayload(currentSiem, payload) {
  return {
    openSearchHost: payload.open_search_host ?? currentSiem.openSearchHost,
    openSearchPort: payload.open_search_port ?? currentSiem.openSearchPort,
    openSearchUseSSL:
      typeof payload.open_search_use_ssl === 'boolean'
        ? payload.open_search_use_ssl
        : currentSiem.openSearchUseSSL,
    openSearchVerifyCerts:
      typeof payload.open_search_verify_certs === 'boolean'
        ? payload.open_search_verify_certs
        : currentSiem.openSearchVerifyCerts,
    openSearchSslAssertHostname:
      typeof payload.open_search_ssl_assert_hostname === 'boolean'
        ? payload.open_search_ssl_assert_hostname
        : currentSiem.openSearchSslAssertHostname,
    openSearchSslShowWarn:
      typeof payload.open_search_ssl_show_warn === 'boolean'
        ? payload.open_search_ssl_show_warn
        : currentSiem.openSearchSslShowWarn,
    openSearchTimeoutSeconds:
      payload.open_search_timeout_seconds ?? currentSiem.openSearchTimeoutSeconds,
    wazuhManagerUrl: payload.wazuh_manager_url ?? currentSiem.wazuhManagerUrl,
    wazuhApiUsername:
      typeof payload.wazuh_api_username === 'string'
        ? payload.wazuh_api_username
        : currentSiem.wazuhApiUsername,
    wazuhApiPassword:
      typeof payload.wazuh_api_password === 'string' && payload.wazuh_api_password
        ? payload.wazuh_api_password
        : currentSiem.wazuhApiPassword,
    wazuhApiVerifySSL:
      typeof payload.wazuh_api_verify_ssl === 'boolean'
        ? payload.wazuh_api_verify_ssl
        : currentSiem.wazuhApiVerifySSL,
    wazuhApiTimeoutSeconds:
      payload.wazuh_api_timeout_seconds ?? currentSiem.wazuhApiTimeoutSeconds,
  }
}

/**
 * Detect legacy plaintext secret blobs that should be re-serialized with safeStorage.
 */
function hasLegacyPlaintextSecrets(raw) {
  if (!raw || typeof raw !== 'object') {
    return false
  }
  const paths = [
    raw.auth?.demoAdminPassword,
    raw.security?.secretKey,
    raw.ai?.groqApiKey,
    raw.ai?.geminiApiKey,
    raw.siem?.wazuhApiPassword,
  ]
  return paths.some(
    (v) => typeof v === 'string' && v.length > 0 && !v.startsWith('enc:')
  )
}

function canPersistRequiredSecrets({ encryptionAvailable, plaintextFallbackAllowed }) {
  return Boolean(encryptionAvailable || plaintextFallbackAllowed)
}

function isHttpServiceUrlAllowed(value) {
  let url
  try {
    url = new URL(value)
  } catch {
    return false
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    return false
  }
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (host === '169.254.169.254' || host.startsWith('169.254.') || host.startsWith('fe80:')) {
    return false
  }
  return true
}

module.exports = {
  mergeSiemFromFlatPayload,
  hasLegacyPlaintextSecrets,
  canPersistRequiredSecrets,
  isHttpServiceUrlAllowed,
}
