import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const releaseDir = path.join(repoRoot, 'release')
const evidenceDir = path.join(releaseDir, 'evidence')
const textOutput = path.join(evidenceDir, 'signing-verification.txt')
const jsonOutput = path.join(evidenceDir, 'signing-verification.json')

fs.mkdirSync(evidenceDir, { recursive: true })

function findInstallers(dir) {
  if (!fs.existsSync(dir)) return []
  const out = []
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name)
      if (entry.isDirectory()) {
        walk(full)
      } else if (entry.isFile() && (full.toLowerCase().endsWith('.exe') || full.toLowerCase().endsWith('.msi'))) {
        out.push(full)
      }
    }
  }
  walk(dir)
  return out.sort((a, b) => a.localeCompare(b))
}

const installers = findInstallers(releaseDir)
const result = {
  status: 'skipped',
  reason: '',
  files: installers.map((f) => path.relative(releaseDir, f).replace(/\\/g, '/')),
  verified_at: new Date().toISOString(),
  output: '',
}

if (installers.length === 0) {
  result.reason = 'No installer artifacts found in release directory.'
} else if (process.platform !== 'win32') {
  result.reason = 'Signing verification requires Windows signtool.'
} else {
  try {
    const outputs = []
    for (const installer of installers) {
      const verifyOutput = execFileSync(
        'signtool',
        ['verify', '/pa', installer],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
      )
      outputs.push(`=== ${path.basename(installer)} ===\n${verifyOutput}`)
    }
    result.status = 'pass'
    result.reason = 'Installer signature verification succeeded.'
    result.output = outputs.join('\n')
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (message.toLowerCase().includes('enoent')) {
      result.status = 'skipped'
      result.reason = 'signtool is unavailable on this runner.'
      result.output = message
    } else {
      result.status = 'failed'
      result.reason = 'signtool verification failed.'
      result.output = message
    }
  }
}

const humanOutput = `${result.status.toUpperCase()}: ${result.reason}\nFiles:\n${result.files.map((f) => `- ${f}`).join('\n')}\n\n${result.output}`.trim()
fs.writeFileSync(textOutput, `${humanOutput}\n`, 'utf8')
fs.writeFileSync(jsonOutput, JSON.stringify(result, null, 2), 'utf8')
console.log(`Signing evidence written to ${textOutput}`)
