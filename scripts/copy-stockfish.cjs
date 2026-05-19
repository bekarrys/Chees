#!/usr/bin/env node
"use strict";
const fs = require("fs");
const path = require("path");

const binDir = path.join(__dirname, "..", "node_modules", "stockfish", "bin");
const publicDir = path.join(__dirname, "..", "public");

if (!fs.existsSync(binDir)) {
  console.log("stockfish not installed yet, skipping copy");
  process.exit(0);
}

fs.copyFileSync(
  path.join(binDir, "stockfish-18-lite-single.js"),
  path.join(publicDir, "stockfish.js")
);
fs.copyFileSync(
  path.join(binDir, "stockfish-18-lite-single.wasm"),
  path.join(publicDir, "stockfish.wasm")
);

console.log("stockfish files copied to public/");
