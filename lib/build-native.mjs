// Compiles the native helpers with the csc.exe that ships with Windows.
// Rebuilds only what is missing or older than its source.
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CSC = 'C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe';
const at = (...p) => path.join(ROOT, ...p);

const TARGETS = [
  { out: 'hid-bridge.exe', src: 'hid-bridge.cs', args: ['/target:exe', '/r:System.Web.Extensions.dll'] },
  { out: 'companion-daemon.exe', src: 'companion-daemon.cs', args: ['/target:winexe', '/r:System.Windows.Forms.dll', '/r:System.Drawing.dll', '/r:System.Web.Extensions.dll'] },
  {
    out: 'Macromation.exe', src: 'macromation-app.cs',
    args: [
      '/target:winexe', '/platform:x64', '/r:System.Windows.Forms.dll', '/r:System.Drawing.dll',
      `/r:${at('vendor', 'webview2', 'Microsoft.Web.WebView2.Core.dll')}`,
      `/r:${at('vendor', 'webview2', 'Microsoft.Web.WebView2.WinForms.dll')}`,
      `/win32icon:${at('assets', 'macromation.ico')}`,
      `/win32manifest:${at('assets', 'macromation.manifest')}`,
    ],
  },
];

export function buildNative({ force = false } = {}) {
  for (const t of TARGETS) {
    const out = at(t.out), src = at(t.src);
    if (!existsSync(src) || !existsSync(CSC)) continue; // packaged release: already built
    const have = existsSync(out);
    if (have && !force && statSync(out).mtimeMs >= statSync(src).mtimeMs) continue;
    try {
      execFileSync(CSC, ['/nologo', '/optimize+', ...t.args, `/out:${out}`, src], { windowsHide: true, stdio: 'pipe' });
    } catch (err) {
      const detail = String(err.stdout || err.message).trim();
      // An older copy that is still running is locked; keep using it.
      if (!have || force) throw new Error(`Failed to compile ${t.out}: ${detail}`);
      console.warn(`Kept existing ${t.out}: ${detail}`);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildNative({ force: process.argv.includes('--force') });
}
