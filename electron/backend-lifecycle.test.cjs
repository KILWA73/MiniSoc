const test = require('node:test')
const assert = require('node:assert/strict')

const { restartBackendLifecycle, waitForBackendHealth } = require('./backend-lifecycle.cjs')

test('waitForBackendHealth throws deterministic startup timeout code', async () => {
  await assert.rejects(
    () =>
      waitForBackendHealth({
        getHealthUrl: () => 'http://127.0.0.1:9999/health',
        timeoutMs: 20,
        pollMs: 1,
        fetchImpl: async () => {
          throw new Error('connection refused')
        },
        sleep: async () => {},
      }),
    (error) => {
      assert.equal(error.code, 'DESKTOP_BACKEND_STARTUP_TIMEOUT')
      assert.match(error.message, /did not become healthy/i)
      assert.match(error.message, /backend\.log/i)
      return true
    }
  )
})

test('waitForBackendHealth throws deterministic exited code when backend dies early', async () => {
  await assert.rejects(
    () =>
      waitForBackendHealth({
        getHealthUrl: () => 'http://127.0.0.1:9999/health',
        timeoutMs: 1000,
        pollMs: 1,
        isBackendRunning: () => false,
        sleep: async () => {},
      }),
    (error) => {
      assert.equal(error.code, 'DESKTOP_BACKEND_STARTUP_EXITED')
      assert.match(error.message, /exited before reporting healthy/i)
      return true
    }
  )
})

test('restartBackendLifecycle wraps failures with deterministic restart code', async () => {
  await assert.rejects(
    () =>
      restartBackendLifecycle({
        stopBackend: async () => {},
        startBackend: async () => {
          throw new Error('spawn failed')
        },
        waitForBackend: async () => {},
        operation: 'save-config',
      }),
    (error) => {
      assert.equal(error.code, 'DESKTOP_BACKEND_RESTART_FAILED')
      assert.match(error.message, /save-config/i)
      assert.match(error.message, /spawn failed/i)
      assert.match(error.message, /restart failed/i)
      return true
    }
  )
})
