//! Workbench Core: the heavy work shared by the Web app (through WASM) and the
//! Desktop app (through Tauri commands), so both give the same results.

pub mod hash;

pub use hash::{Algorithm, Digest, HashError, MultiHasher};
