#!/usr/bin/env node
/**
 * A utility script to parse raw, noisy stack traces and extract the highest probability root cause.
 * Usage: node parse-stack-trace.js ./error.log
 */
const fs = require('fs');

function parseTrace(filePath) {
    if (!fs.existsSync(filePath)) {
        console.error("Log file not found.");
        process.exit(1);
    }
    
    const logs = fs.readFileSync(filePath, 'utf-8');
    const lines = logs.split('\n');
    
    console.log("🔍 Analyzing Stack Trace...");
    
    const userCodeRegex = /at (\w+.*) \((.*src.*|.*app.*):(\d+):(\d+)\)/;
    
    for (const line of lines) {
        if (userCodeRegex.test(line)) {
            const [, func, file, row, col] = line.match(userCodeRegex);
            console.log(`\n🚨 MOST LIKELY CULPRIT:`);
            console.log(`- Function: ${func}`);
            console.log(`- File: ${file}`);
            console.log(`- Line: ${row}, Column: ${col}`);
            console.log(`\nContext line: ${line.trim()}`);
            return;
        }
    }
    
    console.log("No specific user-land code detected as the culprit.");
}

const targetFile = process.argv[2];
if (!targetFile) {
    console.log("Usage: node parse-stack-trace.js <path-to-log>");
} else {
    parseTrace(targetFile);
}
