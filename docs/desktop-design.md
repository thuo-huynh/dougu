# Desktop app design

The Desktop app is Dougu installed on Windows, macOS or Linux: the same Tools as the Web app, in a Tauri 2 window. See `CONTEXT.md` for the words used here and `docs/adr/0001-tauri-desktop-sharing-the-web-ui.md` for why Tauri.

## Window

- Windows and Linux: frameless window with its own title bar: logo, Tool search and the minimise, maximise and close buttons share one row. Mica background on Windows 11.
- macOS: the system traffic lights sit in the top-left of the same title bar (overlay title bar), and Dougu draws no window buttons of its own.
- Same layout as the Web app: Groups in the sidebar, the open Tool on the right. Only the look changes: the system font, light or dark following the system.
- Opens on the last Tool used. The logo leads to the home grid.
- One window. Popping a Tool out into its own window comes later.

## Tray and Global shortcut

- Close (X) hides the window to the tray. The first time, a notification says Dougu is still running there. Quit is in the tray menu.
- Tray menu: Open Dougu, the pinned Tools (each opens that Tool), New note, Settings, Quit.
- The Global shortcut (`Ctrl+Alt+Space` by default, `Ctrl+Option+Space` on macOS) brings the window to the front with Tool search open.

## Settings

A Settings entry at the bottom of the sidebar, in both apps.

| Setting | Web app | Desktop app | Default |
| --- | --- | --- | --- |
| Light / dark / follow system | yes | yes | follow system |
| Global shortcut | | yes | `Ctrl+Alt+Space` |
| Notes folder | | yes | `Dougu Notes` in the Documents folder |
| Start with the computer | | yes | off |
| Update automatically | | yes | on |

## Notes

- Web app: IndexedDB. Desktop app: one `.md` or `.txt` file per Note in the Notes folder; the Trash is `.trash/` inside it, emptied of Notes older than 7 days.
- No sync between the two. To sync between machines, point the Notes folder at OneDrive or Dropbox.

## Core

- Rust, used by Hash and Encryption only. The other Tools stay TypeScript.
- Web app: the Core built to WASM, reading files in chunks.
- Desktop app: the UI sends the file path to the Core through a Tauri command; the Core reads it in chunks and reports progress. The Tool shows a progress bar and a Cancel button.

## Releases

Like Earmate: pushing a `vX.Y.Z` tag builds the exe and MSIX and attaches them to a GitHub Release. The exe updates itself with the Tauri updater; the MSIX is updated by the Store.

## Order of work

1. Tauri shell and the Core (WASM + Tauri commands), with Hash on top of it.
2. The remaining Tools, one at a time, until they match the README table.
