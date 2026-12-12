//! Window, tray and Global shortcut behaviour from docs/desktop-design.md.

use std::sync::Mutex;

use serde::{Deserialize, Serialize};
use tauri::menu::{Menu, MenuBuilder, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{App, AppHandle, Emitter, Manager, Runtime, Window, WindowEvent, Wry};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};
use tauri_plugin_notification::NotificationExt;

const TRAY_ID: &str = "main";
const HIDDEN_NOTICE_MARKER: &str = "tray-notice-shown";

#[cfg(target_os = "macos")]
const SHORTCUT_LABEL: &str = "Ctrl+Option+Space";
#[cfg(not(target_os = "macos"))]
const SHORTCUT_LABEL: &str = "Ctrl+Alt+Space";

#[cfg(target_os = "macos")]
const HIDDEN_NOTICE: &str = "It's in the menu bar. Press Ctrl+Option+Space to bring it back, or use Quit in the menu bar icon.";
#[cfg(not(target_os = "macos"))]
const HIDDEN_NOTICE: &str = "It's in the tray. Press Ctrl+Alt+Space to bring it back, or use Quit in the tray menu.";

/// Whether Mica was applied, so the UI can switch to a translucent background.
#[derive(Default)]
struct Effects(Mutex<bool>);

#[derive(Serialize)]
pub struct DesktopInfo {
    mica: bool,
    version: String,
}

#[derive(Deserialize)]
pub struct TrayPin {
    id: String,
    name: String,
}

pub fn show_main<R: Runtime>(app: &AppHandle<R>) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.unminimize();
        let _ = w.show();
        let _ = w.set_focus();
    }
}

fn default_shortcut() -> Shortcut {
    Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::Space)
}

pub fn global_shortcut_plugin() -> tauri::plugin::TauriPlugin<Wry> {
    tauri_plugin_global_shortcut::Builder::new()
        .with_handler(|app, _shortcut, event| {
            if event.state() == ShortcutState::Pressed {
                show_main(app);
                let _ = app.emit("open-search", ());
            }
        })
        .build()
}

fn tray_menu(app: &AppHandle, pins: &[TrayPin]) -> tauri::Result<Menu<Wry>> {
    let mut b = MenuBuilder::new(app).item(&MenuItem::with_id(app, "open", "Open Dougu", true, None::<&str>)?);
    if !pins.is_empty() {
        b = b.item(&PredefinedMenuItem::separator(app)?);
        for p in pins.iter().take(10) {
            b = b.item(&MenuItem::with_id(app, format!("tool:{}", p.id), &p.name, true, None::<&str>)?);
        }
    }
    b.item(&PredefinedMenuItem::separator(app)?)
        .item(&MenuItem::with_id(app, "quit", "Quit Dougu", true, None::<&str>)?)
        .build()
}

pub fn setup(app: &mut App) -> Result<(), Box<dyn std::error::Error>> {
    let handle = app.handle().clone();

    #[allow(unused_mut)]
    let mut mica = false;
    if let Some(window) = app.get_webview_window("main") {
        #[cfg(windows)]
        {
            // Fails on Windows 10, where the UI then keeps its solid background.
            mica = window_vibrancy::apply_mica(&window, None).is_ok();
        }
        let _ = &window;
    }
    app.manage(Effects(Mutex::new(mica)));

    let menu = tray_menu(&handle, &[])?;
    TrayIconBuilder::with_id(TRAY_ID)
        .icon(app.default_window_icon().cloned().ok_or("missing app icon")?)
        .tooltip("Dougu")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id().as_ref() {
            "open" => show_main(app),
            "quit" => app.exit(0),
            id => {
                if let Some(tool) = id.strip_prefix("tool:") {
                    show_main(app);
                    let _ = app.emit("open-tool", tool.to_string());
                }
            }
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = event {
                show_main(tray.app_handle());
            }
        })
        .build(app)?;

    if let Err(e) = app.global_shortcut().register(default_shortcut()) {
        // Another app may own the combination; the window still works without it.
        eprintln!("could not register {SHORTCUT_LABEL}: {e}");
    }
    Ok(())
}

/// Close (X) hides to the tray; Quit lives in the tray menu.
pub fn on_window_event(window: &Window, event: &WindowEvent) {
    if let WindowEvent::CloseRequested { api, .. } = event {
        if window.label() == "main" {
            api.prevent_close();
            let _ = window.hide();
            notify_once(window.app_handle());
        }
    }
}

fn notify_once(app: &AppHandle) {
    let Ok(dir) = app.path().app_data_dir() else { return };
    let marker = dir.join(HIDDEN_NOTICE_MARKER);
    if marker.exists() {
        return;
    }
    let _ = std::fs::create_dir_all(&dir);
    let _ = std::fs::write(&marker, b"1");
    let _ = app
        .notification()
        .builder()
        .title("Dougu is still running")
        .body(HIDDEN_NOTICE)
        .show();
}

#[tauri::command]
pub fn desktop_info(app: AppHandle) -> DesktopInfo {
    let mica = app.try_state::<Effects>().map(|e| *e.0.lock().unwrap()).unwrap_or(false);
    DesktopInfo { mica, version: app.package_info().version.to_string() }
}

/// The UI sends its pinned Tools so the tray menu can open them directly.
#[tauri::command]
pub fn set_tray_pins(app: AppHandle, pins: Vec<TrayPin>) -> Result<(), String> {
    let menu = tray_menu(&app, &pins).map_err(|e| e.to_string())?;
    if let Some(tray) = app.tray_by_id(TRAY_ID) {
        tray.set_menu(Some(menu)).map_err(|e| e.to_string())?;
    }
    Ok(())
}
