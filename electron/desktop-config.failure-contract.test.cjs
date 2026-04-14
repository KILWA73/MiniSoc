const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const Module = require('node:module')

function withMockedElectronSafeStorage({ encryptionAvailable }, run) {
  const originalLoad = Module._load
  Module._load = function patchedLoad(request, parent, isMain) {
    if (request === 'electron') {
      return {
        safeStorage: {
          isEncryptionAvailable: () => encryptionAvailable,
          encryptString: (value) => Buffer.from(value, 'utf8'),
          decryptString: (value) => value.toString('utf8'),
        },
      }
    }
    return originalLoad.call(this, request, parent, isMain)
  }

  const target = path.resolve(__dirname, 'desktop-config.cjs')
  delete require.cache[target]
  try {
    return run(require(target))
  } finally {
    delete require.cache[target]
    Module._load = originalLoad
  }
}

test('getDesktopSetupStatus fails closed when secure storage unavailable and fallback disabled', async () => {
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'minisoc-desktop-fail-'))
  delete process.env.MINISOC_ALLOW_INSECURE_DESKTOP_STORAGE

  withMockedElectronSafeStorage({ encryptionAvailable: false }, (desktopConfig) => {
    assert.throws(
      () => desktopConfig.getDesktopSetupStatus(userData),
      /secure desktop storage is unavailable/i
    )
  })
})

test('getDesktopSetupStatus allows insecure debug fallback when explicitly enabled', async () => {
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'minisoc-desktop-fallback-'))
  process.env.MINISOC_ALLOW_INSECURE_DESKTOP_STORAGE = '1'

  withMockedElectronSafeStorage({ encryptionAvailable: false }, (desktopConfig) => {
    const status = desktopConfig.getDesktopSetupStatus(userData)
    assert.equal(status.available, true)
    assert.equal(status.secrets_protected, false)
    assert.equal(status.insecure_storage_allowed, true)
  })

  delete process.env.MINISOC_ALLOW_INSECURE_DESKTOP_STORAGE
})
