function validateSmokePayload(payload, options = {}) {
  const requireRecoveryHint = options.requireRecoveryHint === true
  if (!payload || typeof payload !== 'object') {
    throw new Error('Desktop smoke payload must be an object.')
  }
  if (payload.ok !== true) {
    throw new Error(`Desktop smoke failed: ${JSON.stringify(payload)}`)
  }
  if (typeof payload.backendReady !== 'boolean') {
    throw new Error('Desktop smoke payload must include backendReady boolean.')
  }
  if (typeof payload.apiBaseUrl !== 'string' || payload.apiBaseUrl.length === 0) {
    throw new Error('Desktop smoke payload must include apiBaseUrl.')
  }
  if (typeof payload.userDataDir !== 'string' || payload.userDataDir.length === 0) {
    throw new Error('Desktop smoke payload must include userDataDir.')
  }
  if (typeof payload.secureSetupBlocked !== 'boolean') {
    throw new Error('Desktop smoke payload must include secureSetupBlocked boolean.')
  }
  if (requireRecoveryHint && (typeof payload.recoveryHint !== 'string' || payload.recoveryHint.length === 0)) {
    throw new Error('Desktop smoke payload must include recoveryHint.')
  }
  return payload
}

module.exports = {
  validateSmokePayload,
}
