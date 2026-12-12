#!/usr/bin/env bash
# Builds the Rust Core to WASM for the Web app. The output in apps/web/src/core/pkg is
# committed, so the Vercel build needs no Rust toolchain.
# Needs: rustup target add wasm32-unknown-unknown
#        cargo install wasm-bindgen-cli --version 0.2.130
set -euo pipefail
cd "$(dirname "$0")/.."
cargo build -p dougu-core-wasm --release --target wasm32-unknown-unknown
wasm-bindgen target/wasm32-unknown-unknown/release/dougu_core_wasm.wasm \
  --out-dir apps/web/src/core/pkg --target web --omit-default-module-path
if command -v wasm-opt >/dev/null; then
  wasm-opt -Oz apps/web/src/core/pkg/dougu_core_wasm_bg.wasm -o apps/web/src/core/pkg/dougu_core_wasm_bg.wasm
fi
ls -l apps/web/src/core/pkg
