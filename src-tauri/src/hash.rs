//! Hashing files by path. The webview only sends the path; the Core reads the
//! file in chunks here, so a multi-GB file never enters the webview's memory.

use std::collections::HashMap;
use std::fs::File;
use std::path::Path;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use serde::Serialize;
use tauri::{AppHandle, Emitter, State};
use workbench_core::hash::{hash_reader, Algorithm, HashError};

const CHUNK: usize = 4 * 1024 * 1024;

/// Cancel flags of running hash jobs, by job id.
#[derive(Default)]
pub struct Jobs(Mutex<HashMap<String, Arc<AtomicBool>>>);

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct Progress {
    job_id: String,
    read: u64,
    total: u64,
}

#[derive(Serialize)]
pub struct FileInfo {
    path: String,
    name: String,
    size: u64,
}

#[tauri::command]
pub fn file_info(path: String) -> Result<FileInfo, String> {
    let meta = std::fs::metadata(&path).map_err(|e| e.to_string())?;
    if !meta.is_file() {
        return Err(format!("{path} is not a file"));
    }
    let name = Path::new(&path).file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_else(|| path.clone());
    Ok(FileInfo { path, name, size: meta.len() })
}

#[tauri::command]
pub async fn hash_file(
    app: AppHandle,
    jobs: State<'_, Jobs>,
    job_id: String,
    path: String,
    algorithms: Vec<String>,
    hmac_key: Option<Vec<u8>>,
) -> Result<HashMap<String, String>, String> {
    let algs = algorithms.iter().map(|a| a.parse::<Algorithm>()).collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())?;
    let cancel = Arc::new(AtomicBool::new(false));
    jobs.0.lock().unwrap().insert(job_id.clone(), cancel.clone());

    let id = job_id.clone();
    let result = tauri::async_runtime::spawn_blocking(move || {
        let file = File::open(&path).map_err(|e| HashError::Io(e.to_string()))?;
        let total = file.metadata().map(|m| m.len()).unwrap_or(0);
        let mut last = Instant::now() - Duration::from_secs(1);
        hash_reader(file, &algs, hmac_key.as_deref(), CHUNK, |read| {
            // Throttle events: about ten a second is plenty for a progress bar.
            if last.elapsed() >= Duration::from_millis(100) || read >= total {
                last = Instant::now();
                let _ = app.emit("hash-progress", Progress { job_id: id.clone(), read, total });
            }
            !cancel.load(Ordering::Relaxed)
        })
    })
    .await
    .map_err(|e| e.to_string())?;

    jobs.0.lock().unwrap().remove(&job_id);
    result
        .map(|d| d.into_iter().map(|x| (x.algorithm.id().to_string(), x.hex)).collect())
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn cancel_hash(jobs: State<'_, Jobs>, job_id: String) {
    if let Some(flag) = jobs.0.lock().unwrap().get(&job_id) {
        flag.store(true, Ordering::Relaxed);
    }
}
