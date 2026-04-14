function createLifecycleError(code, message, cause) {
  const error = new Error(message)
  error.code = code
  if (cause) {
    error.cause = cause
  }
  return error
}

async function waitForBackendHealth({
  getHealthUrl,
  timeoutMs = 60_000,
  pollMs = 750,
  fetchImpl = fetch,
  isBackendRunning = () => true,
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
}) {
  const startedAt = Date.now()

  while (Date.now() - startedAt < timeoutMs) {
    if (!isBackendRunning()) {
      throw createLifecycleError(
        'DESKTOP_BACKEND_STARTUP_EXITED',
        'Embedded backend exited before reporting healthy status.'
      )
    }

    try {
      const response = await fetchImpl(getHealthUrl())
      if (response.ok) {
        return
      }
    } catch {
      // Keep waiting for backend readiness.
    }
    await sleep(pollMs)
  }

  throw createLifecycleError(
    'DESKTOP_BACKEND_STARTUP_TIMEOUT',
    `Embedded backend did not become healthy within ${Math.floor(timeoutMs / 1000)}s. Check backend.log and retry.`
  )
}

async function restartBackendLifecycle({
  stopBackend,
  startBackend,
  waitForBackend,
  operation = 'restart-backend',
}) {
  try {
    await stopBackend()
    await startBackend()
    await waitForBackend()
  } catch (cause) {
    const detail = cause instanceof Error ? cause.message : 'Unknown restart failure.'
    throw createLifecycleError(
      'DESKTOP_BACKEND_RESTART_FAILED',
      `Backend restart failed during ${operation}: ${detail}`,
      cause
    )
  }
}

module.exports = {
  waitForBackendHealth,
  restartBackendLifecycle,
}
