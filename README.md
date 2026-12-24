# Macromation Studio v2

Lightweight native configurator and **Push-the-Limit** companion engine for **CH57x (`VID 0x1189` / `PID 0x8890`)** 6-Key + 1-Knob (3-Layer) macropads on Windows — zero `node_modules`, zero bloat.

## Features

- **Bluetooth detection**: shows when the macropad is connected over Bluetooth, with its battery level. Sending a layout to the macropad still needs the USB cable.
- **Direct USB HID Programming (`MI_01`, `0xFF00`)**
  - Configure all **27 hardware slots** (`2×3` keys + `Knob CCW / Press / CW` × `3 Layers`).
  - Native Keyboard chords/macros, Media/Consumer controls, and Mouse Click/Scroll/Move/Drag.
  - Dry-run 65-byte HID packet inspector & custom physical button index remapping (`HW Map`).
- **Smart v2 Companion Engine (Hybrid Hardware + Software)**
  - **Zero-Modifier Hardware Triggers (`F13`–`F23`):** Intercepted & swallowed cleanly via Win32 `WH_KEYBOARD_LL` so triggers never leak into games or active apps.
  - **Multi-Gesture per Slot:** `0 ms` instant **Tap**, **2× Double-Tap**, and **Hold (360 ms)**.
  - **Context-Aware Auto Profiles:** Automatically switches key & knob functions based on the active foreground application (e.g. `Spotify`, `Code`, `chrome`, games).
  - **Per-App & Master Volume (CoreAudio):** Control volume/mute of the focused app or a specific background app (e.g. `Spotify`) directly from the rotary knob without Alt-Tabbing.
  - **Show Layer on Screen:** A Smart v2 action that draws the current layer (keys, knob and their settings) in the center of the screen until any key or mouse button is pressed.
  - **Clipboard-Preserved Snippets, Unlimited Macros + Millisecond Delays, Window Pin (Always-on-Top) / Snap, App & URL Launcher, PowerShell Runner, HTTP Webhooks, and Non-Activating Floating Cheat-Sheet HUD.**
- **Native Desktop App (`Macromation.exe`)**
  - Its own window and taskbar icon (WebView2). Closing the window keeps macros running in the tray; both this and **Start with Windows** (off by default) are in **Settings**.
- **Compact Editorial Bento UI** with light and dark themes (**Settings → Dark theme**)
  - High-contrast dual-polarity Bento design with offline-bundled **TikTok Sans** typography and built-in interactive **User Guide**.
- **Wiki (English / Indonesian)**: every function and option explained with an example. Open **Wiki** in the app's top bar (`public/wikipage.html`).

## Requirements

- **Windows 10 / 11 (64-bit)** (uses built-in `.NET Framework 4.x` `csc.exe` and the Microsoft Edge WebView2 Runtime, preinstalled on Windows 11 and most Windows 10 PCs)
- **Node.js 18+** (for running from source; not required in packaged releases)

## Quick Start

1. Double-click **`Start Macropad Studio.bat`**. It compiles the small native helpers when needed (`Macromation.exe`, `hid-bridge.exe`, `companion-daemon.exe`), then opens the app.
2. After that you can open **`Macromation.exe`** directly. To run it in the tray at login, turn on **Settings → Start with Windows**.
3. To quit completely, right-click the tray icon → **Quit Macromation**.

## Building a Standalone Release

To package a self-contained portable `.zip` (with `Macromation.exe` and embedded Node runtime so end users don't need Node.js installed):

```powershell
powershell -ExecutionPolicy Bypass -File .\build-release.ps1
```

Output archive: `dist\Macromation-v2-win64.zip`.
