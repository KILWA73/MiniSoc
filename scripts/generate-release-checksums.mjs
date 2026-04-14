import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const releaseDir = path.join(repoRoot, 'release')
const outputFile = path.join(releaseDir, 'checksums.sha256')

const targetPatterns = ['.exe', '.msi', '.blockmap', '.yml', '.zip']

function shouldInclude(filePath) {
  const ext = path.extname(filePath).toLowerCase()
  if (targetPatterns.includes(ext)) {
    return true
  }
  return filePath.includes('win-unpacked')
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...walk(full))
    } else if (entry.isFile()) {
      files.push(full)
    }
  }
  return files
}

if (!fs.existsSync(releaseDir)) {
  throw new Error(`Release directory not found at ${releaseDir}. Build desktop artifacts first.`)
}

const allFiles = walk(releaseDir)
  .filter((file) => !file.endsWith('checksums.sha256'))
  .filter((file) => !file.includes(`${path.sep}evidence${path.sep}`))
  .filter(shouldInclude)
  .sort((a, b) => a.localeCompare(b))

if (allFiles.length === 0) {
  throw new Error('No release files found to checksum.')
}

const lines = allFiles.map((file) => {
  const buf = fs.readFileSync(file)
  const hash = crypto.createHash('sha256').update(buf).digest('hex')
  const rel = path.relative(releaseDir, file).replace(/\\/g, '/')
  return `${hash}  ${rel}`
})

fs.mkdirSync(releaseDir, { recursive: true })
fs.writeFileSync(outputFile, `${lines.join('\n')}\n`, 'utf8')
console.log(`Wrote ${lines.length} checksums to ${outputFile}`)
