#!/usr/bin/env node

/**
 * chunk-auditor.js
 * Scans build outputs (like dist or build folder) to audit chunk sizes.
 * Can be integrated into CI/CD pipelines to fail builds if a chunk is too large.
 */

const fs = require('fs');
const path = require('path');

const BUILD_DIR = path.join(process.cwd(), 'dist'); // Modify according to project
const MAX_CHUNK_SIZE_KB = 500; // 500kb threshold

function auditChunks() {
  if (!fs.existsSync(BUILD_DIR)) {
    console.warn(`Build directory not found at ${BUILD_DIR}. Ensure you build before analyzing.`);
    process.exit(0);
  }

  // Find all JS and CSS chunks
  const files = getAllFiles(BUILD_DIR).filter(file => file.endsWith('.js') || file.endsWith('.css'));
  
  let hasErrors = false;
  files.forEach(file => {
    const stats = fs.statSync(file);
    const sizeKB = stats.size / 1024;
    const isLarge = sizeKB > MAX_CHUNK_SIZE_KB;
    
    if (isLarge) {
      console.error(`[FAIL] Chunk too large: ${path.basename(file)} is ${sizeKB.toFixed(2)} KB`);
      hasErrors = true;
    }
  });

  if (hasErrors) {
    console.error(`\nOne or more chunks exceeded the maximum size of ${MAX_CHUNK_SIZE_KB} KB. Investigate code splitting.`);
    process.exit(1);
  } else {
    console.log(`\nAll chunks are within the acceptable size limits (<= ${MAX_CHUNK_SIZE_KB} KB).`);
    process.exit(0);
  }
}

function getAllFiles(dirPath, arrayOfFiles) {
  const files = fs.readdirSync(dirPath);
  arrayOfFiles = arrayOfFiles || [];
  files.forEach(function(file) {
    if (fs.statSync(dirPath + "/" + file).isDirectory()) {
      arrayOfFiles = getAllFiles(dirPath + "/" + file, arrayOfFiles);
    } else {
      arrayOfFiles.push(path.join(__dirname, dirPath, "/", file));
    }
  });
  return arrayOfFiles;
}

auditChunks();
