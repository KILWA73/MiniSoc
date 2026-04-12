const test = require('node:test')
const assert = require('node:assert/strict')
const {
  mergeSiemFromFlatPayload,
  hasLegacyPlaintextSecrets,
  canPersistRequiredSecrets,
  isHttpServiceUrlAllowed,
} = require('./config-merge-pure.cjs')

test('mergeSiemFromFlatPayload maps open_search_ssl_show_warn independently from verify_certs', () => {
  const current = {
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
  }

  const merged = mergeSiemFromFlatPayload(current, {
    open_search_verify_certs: true,
    open_search_ssl_show_warn: true,
  })

  assert.equal(merged.openSearchVerifyCerts, true)
  assert.equal(merged.openSearchSslShowWarn, true)
})

test('hasLegacyPlaintextSecrets is true when secret key has no enc prefix', () => {
  assert.equal(
    hasLegacyPlaintextSecrets({
      security: { secretKey: 'plain-secret-at-least-32-characters-long' },
    }),
    true
  )
  assert.equal(
    hasLegacyPlaintextSecrets({
      security: { secretKey: 'enc:YWJj' },
    }),
    false
  )
})

test('canPersistRequiredSecrets fails closed unless encryption or explicit fallback exists', () => {
  assert.equal(
    canPersistRequiredSecrets({ encryptionAvailable: false, plaintextFallbackAllowed: false }),
    false
  )
  assert.equal(
    canPersistRequiredSecrets({ encryptionAvailable: true, plaintextFallbackAllowed: false }),
    true
  )
  assert.equal(
    canPersistRequiredSecrets({ encryptionAvailable: false, plaintextFallbackAllowed: true }),
    true
  )
})

test('isHttpServiceUrlAllowed blocks unsafe schemes and metadata/link-local URLs', () => {
  assert.equal(isHttpServiceUrlAllowed('https://example.com'), true)
  assert.equal(isHttpServiceUrlAllowed('http://127.0.0.1:11434'), true)
  assert.equal(isHttpServiceUrlAllowed('file:///C:/secrets.txt'), false)
  assert.equal(isHttpServiceUrlAllowed('http://169.254.169.254/latest/meta-data'), false)
})
