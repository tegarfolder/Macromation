# Macromation Studio v2

Lightweight native configurator and **Push-the-Limit** companion engine for **CH57x (`VID 0x1189` / `PID 0x8890`)** 6-Key + 1-Knob (3-Layer) macropads on Windows — zero `node_modules`, zero bloat.

## Features

- **Direct USB HID Programming (`MI_01`, `0xFF00`)**
  - Configure all **27 hardware slots** (`2×3` keys + `Knob CCW / Press / CW` × `3 Layers`).
  - Native Keyboard chords/macros, Media/Consumer controls, and Mouse Click/Scroll/Move/Drag.
  - Dry-run 65-byte HID packet inspector & custom physical button index remapping (`HW Map`).
- **Smart v2 Companion Engine (Hybrid Hardware + Software)**
  - **Zero-Modifier Hardware Triggers (`F13`–`F23`):** Intercepted & swallowed cleanly via Win32 `WH_KEYBOARD_LL` so triggers never leak into games or active apps.
  - **Multi-Gesture per Slot:** `0 ms` instant **Tap**, **2× Double-Tap**, and **Hold (360 ms)**.
  - **Context-Aware Auto Profiles:** Automatically switches key & knob functions based on the active foreground application (e.g. `Spotify`, `Code`, `chrome`, games).
  - **Per-App & Master Volume (CoreAudio):** Control volume/mute of the focused app or a specific background app (e.g. `Spotify`) directly from the rotary knob without Alt-Tabbing.
  - **Clipboard-Preserved Snippets, Unlimited Macros + Millisecond Delays, Window Pin (Always-on-Top) / Snap, App & URL Launcher, PowerShell Runner, HTTP Webhooks, and Non-Activating Floating Cheat-Sheet HUD.**
- **Compact Editorial Bento UI (`735×495`)**
  - High-contrast dual-polarity Bento design with offline-bundled **TikTok Sans** typography and built-in interactive **User Guide**.

## Requirements

- **Windows 10 / 11 (64-bit)** (uses built-in `.NET Framework 4.x` `csc.exe` and Microsoft Edge `--app` mode)
- **Node.js 18+** (for running from source; not required in packaged releases)

## Quick Start

1. Double-click **`Start Macropad Studio.bat`** (automatically compiles the tiny native `hid-bridge.exe` & `companion-daemon.exe` helpers on first run, starts the System Tray engine, and opens the `735×495` Studio window).
2. For silent background startup with Windows, place a shortcut to **`Start Background Companion.vbs`** in `shell:startup`.

## Building a Standalone Release

To package a self-contained portable `.zip` (with `Macromation.exe` and embedded Node runtime so end users don't need Node.js installed):

```powershell
powershell -ExecutionPolicy Bypass -File .\build-release.ps1
```

Output archive: `dist\Macromation-v2-win64.zip`.
