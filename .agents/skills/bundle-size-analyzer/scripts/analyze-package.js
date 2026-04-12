#!/usr/bin/env node

/**
 * analyze-package.js
 * Basic script to read package.json and flag known bloated dependencies.
 */

const fs = require('fs');
const path = require('path');

const packageJsonPath = path.join(process.cwd(), 'package.json');

const HEAVY_PACKAGES = {
  'moment': 'Consider using date-fns or dayjs instead.',
  'lodash': 'Consider using lodash-es or native array/object methods.',
  'jquery': 'Consider using vanilla JS querySelector and native fetch.',
  'ramda': 'Consider using more lightweight utility libraries.',
  'core-js': 'Ensure you are only importing necessary polyfills via babel useBuiltIns.'
};

function analyze() {
  if (!fs.existsSync(packageJsonPath)) {
    console.warn(`No package.json found at ${packageJsonPath}.`);
    process.exit(1);
  }

  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
  const dependencies = {
    ...packageJson.dependencies,
    ...packageJson.devDependencies
  };

  let foundIssues = false;

  console.log("Analyzing package.json for bloated dependencies...\n");

  Object.keys(dependencies).forEach(dep => {
    if (HEAVY_PACKAGES[dep]) {
      console.warn(`[WARNING] Bloated package found: ${dep}`);
      console.warn(` - Recommendation: ${HEAVY_PACKAGES[dep]}\n`);
      foundIssues = true;
    }
  });

  if (!foundIssues) {
    console.log("No known heavy packages detected. Good job!");
  }
}

analyze();
