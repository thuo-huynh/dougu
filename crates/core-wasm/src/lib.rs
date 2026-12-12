//! Thin wasm-bindgen layer over workbench-core. Results cross as JSON strings
//! so the JS side needs no extra glue.

use wasm_bindgen::prelude::*;
use workbench_core::hash::{self, Algorithm, MultiHasher};

fn parse_algorithms(list: &str) -> Result<Vec<Algorithm>, JsError> {
    list.split(',')
        .filter(|s| !s.trim().is_empty())
        .map(|s| s.trim().parse::<Algorithm>().map_err(|e| JsError::new(&e.to_string())))
        .collect()
}

fn digests_json(d: Vec<workbench_core::Digest>) -> String {
    let fields: Vec<String> = d.into_iter().map(|x| format!("\"{}\":\"{}\"", x.algorithm.id(), x.hex)).collect();
    format!("{{{}}}", fields.join(","))
}

/// Streaming hasher: `new Hasher("sha256,md5", key?)`, then `update(chunk)`
/// as many times as needed, then `finish()` for a JSON object of hex digests.
#[wasm_bindgen]
pub struct Hasher {
    inner: Option<MultiHasher>,
}

#[wasm_bindgen]
impl Hasher {
    #[wasm_bindgen(constructor)]
    pub fn new(algorithms: &str, hmac_key: Option<Vec<u8>>) -> Result<Hasher, JsError> {
        let algs = parse_algorithms(algorithms)?;
        let inner = MultiHasher::new(&algs, hmac_key.as_deref()).map_err(|e| JsError::new(&e.to_string()))?;
        Ok(Hasher { inner: Some(inner) })
    }

    pub fn update(&mut self, data: &[u8]) -> Result<(), JsError> {
        self.inner.as_mut().ok_or_else(|| JsError::new("hasher already finished"))?.update(data);
        Ok(())
    }

    pub fn finish(&mut self) -> Result<String, JsError> {
        let h = self.inner.take().ok_or_else(|| JsError::new("hasher already finished"))?;
        Ok(digests_json(h.finalize()))
    }
}

/// One-shot hash of a byte array.
#[wasm_bindgen(js_name = hashBytes)]
pub fn hash_bytes(algorithms: &str, data: &[u8], hmac_key: Option<Vec<u8>>) -> Result<String, JsError> {
    let mut h = Hasher::new(algorithms, hmac_key)?;
    h.update(data)?;
    h.finish()
}

/// Algorithm ids that could have produced a hex digest of this length.
#[wasm_bindgen(js_name = algorithmsForLength)]
pub fn algorithms_for_length(len: usize) -> String {
    hash::candidates_for_len(len).iter().map(|a| a.id()).collect::<Vec<_>>().join(",")
}
