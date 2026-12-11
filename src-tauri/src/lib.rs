//! Workbench Desktop app: a Tauri 2 window around the same React UI as the Web app.
//! See docs/desktop-design.md. This file adds what a browser cannot do:
//! tray, Global shortcut, close-to-tray, and hashing files by path with the Core.

mod hash;
mod shell;

pub fn run() {
    tauri::Builder::default()
        // Must be first: a second launch focuses the running window instead.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| shell::show_main(app)))
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(shell::global_shortcut_plugin())
        .manage(hash::Jobs::default())
        .invoke_handler(tauri::generate_handler![
            hash::hash_file,
            hash::cancel_hash,
            hash::file_info,
            shell::desktop_info,
            shell::set_tray_pins,
        ])
        .setup(|app| {
            shell::setup(app)?;
            Ok(())
        })
        .on_window_event(shell::on_window_event)
        .run(tauri::generate_context!())
        .expect("error while running Workbench");
}
