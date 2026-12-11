# The Desktop app is Tauri 2 around the same React UI, with heavy work in a Rust Core built to WASM

We want an installable Windows app as well as the website. We chose Tauri 2 in the same repository, reusing the web UI, over a separate Rust-native UI (egui/Slint) or a CLI, so there is one UI to maintain and the stack matches Earmate. Heavy work (hashing large inputs, encryption, Argon2id/scrypt) lives in one Rust Core compiled to WASM for the browser and called directly by the Desktop app, so both give the same results. The cost is a Rust + wasm-pack step in the web build.
