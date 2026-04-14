const test = require('node:test')
const assert = require('node:assert/strict')

const { validateSmokePayload } = require('../scripts/desktop-smoke-contract.cjs')

test('validateSmokePayload accepts complete payload contract', () => {
  const payload = {
    ok: true,
    backendReady: true,
    apiBaseUrl: 'http://127.0.0.1:8000/api',
    userDataDir: 'C:/tmp/minisoc',
    secureSetupBlocked: false,
    recoveryHint: 'Runtime healthy. Continue normal operations.',
  }
  assert.deepEqual(validateSmokePayload(payload), payload)
})

test('validateSmokePayload rejects payload missing recoveryHint in strict mode', () => {
  assert.throws(
    () =>
      validateSmokePayload({
        ok: true,
        backendReady: true,
        apiBaseUrl: 'http://127.0.0.1:8000/api',
        userDataDir: 'C:/tmp/minisoc',
        secureSetupBlocked: false,
      }, { requireRecoveryHint: true }),
    /recoveryHint/
  )
})
