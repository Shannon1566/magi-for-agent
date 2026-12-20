const { homedir } = require('node:os')
const { delimiter, join } = require('node:path')
const { existsSync } = require('node:fs')

// Keep any toolchain already on PATH ahead of the rustup fallback.
const cargoBin = join(process.env.CARGO_HOME || join(homedir(), '.cargo'), 'bin')
if (existsSync(cargoBin)) {
  process.env.PATH = [process.env.PATH, cargoBin].filter(Boolean).join(delimiter)
}

require('@tauri-apps/cli/tauri.js')
