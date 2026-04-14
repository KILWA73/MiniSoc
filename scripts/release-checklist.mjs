import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')

const args = new Set(process.argv.slice(2))
const strict = args.has('--mode=strict')
const allowMissingSigning = args.has('--allow-missing-signing')

const requiredDocs = [
  'docs/release/phase9-release-contracts.md',
  'docs/release/desktop-signing-update-strategy.md',
  'docs/operations/recovery-runbook.md',
]

const advisoryChecks = []
const blockingChecks = []

function addCheck(ok, description, { blocking = false } = {}) {
  const row = { ok, description }
  if (blocking) {
    blockingChecks.push(row)
  } else {
    advisoryChecks.push(row)
  }
}

for (const doc of requiredDocs) {
  addCheck(fs.existsSync(path.join(repoRoot, doc)), `required doc exists: ${doc}`, { blocking: true })
}

const artifactDir = path.join(repoRoot, 'release', 'win-unpacked')
addCheck(fs.existsSync(artifactDir), 'desktop artifact directory exists (release/win-unpacked)', { blocking: strict })

const checksumFile = path.join(repoRoot, 'release', 'checksums.sha256')
addCheck(fs.existsSync(checksumFile), 'checksum artifact exists (release/checksums.sha256)', { blocking: strict })
if (fs.existsSync(checksumFile)) {
  const checksumContent = fs.readFileSync(checksumFile, 'utf8').trim()
  addCheck(checksumContent.length > 0, 'checksum artifact is non-empty', { blocking: strict })
}

const signingEvidenceJson = path.join(repoRoot, 'release', 'evidence', 'signing-verification.json')
addCheck(fs.existsSync(signingEvidenceJson), 'signing verification evidence exists (release/evidence/signing-verification.json)', { blocking: strict })
if (fs.existsSync(signingEvidenceJson)) {
  try {
    const evidence = JSON.parse(fs.readFileSync(signingEvidenceJson, 'utf8'))
    addCheck(
      evidence && typeof evidence.status === 'string' && ['pass', 'skipped', 'failed'].includes(evidence.status),
      'signing verification evidence status is valid',
      { blocking: strict }
    )
    if (strict) {
      addCheck(evidence.status !== 'failed', 'signing verification evidence is not failed in strict mode', { blocking: true })
    }
  } catch {
    addCheck(false, 'signing verification evidence JSON is parseable', { blocking: strict })
  }
}

const signingEnabled = process.env.MINISOC_SIGNING_ENABLED === '1'
if (strict) {
  const signingChecksBlocking = !allowMissingSigning
  addCheck(signingEnabled, 'signing is enabled in strict mode', { blocking: signingChecksBlocking })
  addCheck(Boolean(process.env.MINISOC_SIGNING_CERT_PATH), 'signing cert path configured', { blocking: signingChecksBlocking })
  addCheck(Boolean(process.env.MINISOC_SIGNING_CERT_PASSWORD), 'signing cert password configured', { blocking: signingChecksBlocking })
  addCheck(Boolean(process.env.MINISOC_SIGNING_IDENTITY), 'signing identity configured', { blocking: signingChecksBlocking })
  addCheck(Boolean(process.env.MINISOC_SIGNING_TIMESTAMP_URL), 'signing timestamp URL configured', { blocking: signingChecksBlocking })
  if (allowMissingSigning) {
    addCheck(true, 'strict dry-run enabled: missing signing inputs are advisory')
  }
} else {
  addCheck(true, 'advisory mode active: signing inputs are not blocking')
}

const failedBlocking = blockingChecks.filter((row) => !row.ok)
const failedAdvisory = advisoryChecks.filter((row) => !row.ok)

for (const row of [...blockingChecks, ...advisoryChecks]) {
  const marker = row.ok ? 'PASS' : 'FAIL'
  console.log(`[${marker}] ${row.description}`)
}

if (failedAdvisory.length > 0) {
  console.warn(`Advisory warnings: ${failedAdvisory.length}`)
}

if (failedBlocking.length > 0) {
  console.error(`Blocking checklist failures: ${failedBlocking.length}`)
  process.exit(1)
}

console.log('Release checklist completed.')
