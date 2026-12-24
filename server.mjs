import http from 'node:http';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile, spawn } from 'node:child_process';
import { buildNative } from './lib/build-native.mjs';
import {
  KEYS, MODIFIERS, MOUSE_MODIFIERS, MOUSE_BUTTONS, MEDIA_CODES,
  SLOT_ORDER, v2TriggerStepsForSlot, encodeConfig, REPORT_LENGTH,
} from './lib/protocol.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PROFILES_DIR = path.join(__dirname, 'profiles');
const ACTIVE_STATE_FILE = path.join(PROFILES_DIR, '.state.json');
const BRIDGE_EXE = path.join(__dirname, 'hid-bridge.exe');
const DAEMON_EXE = path.join(__dirname, 'companion-daemon.exe');
// Sits next to server.mjs in a checkout, one folder up in a packaged release.
const APP_EXE = [__dirname, path.join(__dirname, '..')].map(d => path.join(d, 'Macromation.exe')).find(p => existsSync(p)) || path.join(__dirname, 'Macromation.exe');
const PORT = Number(process.env.PORT) || 11890;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'text/javascript; charset=utf-8',
  '.mjs':  'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg':   'image/svg+xml',
  '.png':   'image/png',
  '.ico':   'image/x-icon',
  '.woff2': 'font/woff2',
};

// --- V2 RUNTIME STATE ---
const v2 = {
  daemon: null,
  ready: false,
  hooked: false,
  enabled: true,
  hudEnabled: true,
  closeToTray: true,
  activeProfileId: 'default',
  activeProfile: null,
  focusedApp: '',
  focusedTitle: '',
  matchedContextId: null,
  matchedContextName: null,
  lastLayer: 0,
  recentApps: [],
  recentEvents: [],
  pendingReplies: new Map(),
  reqCounter: 1,
  gestures: new Map(), // key `${layer}:${slot}` -> { downTs, holdFired, holdTimer, tapCount, tapTimer }
};

function pushEvent(evt) {
  v2.recentEvents.unshift({ time: new Date().toLocaleTimeString('id-ID', { hour12: false }), ...evt });
  if (v2.recentEvents.length > 20) v2.recentEvents.length = 20;
}

function trackRecentApp(app) {
  if (!app) return;
  const clean = String(app).trim();
  if (!clean || clean.toLowerCase() === 'companion-daemon') return;
  v2.recentApps = [clean, ...v2.recentApps.filter(a => a.toLowerCase() !== clean.toLowerCase())].slice(0, 18);
}

// --- HID BRIDGE ---
function runBridge(args, stdinData = null) {
  return new Promise((resolve, reject) => {
    const child = execFile(BRIDGE_EXE, args, { maxBuffer: 4 * 1024 * 1024 }, (err, stdout, stderr) => {
      const out = (stdout || '').trim();
      if (out) {
        try { resolve(JSON.parse(out)); return; } catch {}
      }
      if (err) {
        reject(new Error((stderr || err.message || 'HID bridge error').trim()));
        return;
      }
      resolve({ ok: false, error: 'Empty response from HID bridge' });
    });
    if (stdinData !== null) child.stdin.write(JSON.stringify(stdinData));
    child.stdin.end();
  });
}

// --- COMPANION DAEMON IPC ---
function startDaemon() {
  if (v2.daemon || !existsSync(DAEMON_EXE)) return;

  const child = spawn(DAEMON_EXE, [`http://127.0.0.1:${PORT}`], {
    stdio: ['pipe', 'pipe', 'pipe'],
    windowsHide: true,
  });
  v2.daemon = child;

  let buf = '';
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', chunk => {
    buf += chunk;
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      try {
        onDaemonMessage(JSON.parse(line));
      } catch {}
    }
  });

  child.on('exit', () => {
    v2.daemon = null;
    v2.ready = false;
    v2.hooked = false;
    for (const [, p] of v2.pendingReplies) p.reject(new Error('Daemon exited'));
    v2.pendingReplies.clear();
  });
}

function sendDaemon(cmdObj, timeoutMs = 2500) {
  return new Promise((resolve, reject) => {
    if (!v2.daemon || !v2.daemon.stdin.writable) {
      reject(new Error('v2 Companion daemon tidak berjalan.'));
      return;
    }
    const reqId = 'r' + (v2.reqCounter++);
    const timer = setTimeout(() => {
      v2.pendingReplies.delete(reqId);
      reject(new Error('Daemon command timeout'));
    }, timeoutMs);
    v2.pendingReplies.set(reqId, {
      resolve: val => { clearTimeout(timer); resolve(val); },
      reject: err => { clearTimeout(timer); reject(err); },
    });
    v2.daemon.stdin.write(JSON.stringify({ ...cmdObj, reqId }) + '\n');
  });
}

function fireHud(title, subtitle, opts = {}) {
  if (!v2.hudEnabled && !opts.force) return;
  if (!v2.daemon || !v2.daemon.stdin.writable) return;
  v2.daemon.stdin.write(JSON.stringify({
    cmd: 'hud',
    title,
    subtitle,
    bar: opts.bar ?? -1,
    grid: opts.grid ?? null,
    durationMs: opts.durationMs || 1400,
  }) + '\n');
}

function onDaemonMessage(msg) {
  if (msg.type === 'reply' && msg.reqId) {
    const pending = v2.pendingReplies.get(msg.reqId);
    if (pending) {
      v2.pendingReplies.delete(msg.reqId);
      pending.resolve(msg);
    }
    return;
  }

  if (msg.type === 'ready') {
    v2.ready = true;
    v2.hooked = Boolean(msg.hooked);
    v2.enabled = Boolean(msg.enabled);
    return;
  }

  if (msg.type === 'state') {
    v2.enabled = Boolean(msg.enabled);
    if (typeof msg.layer === 'number') v2.lastLayer = msg.layer;
    saveRuntimeState().catch(() => {});
    return;
  }

  if (msg.type === 'focus') {
    v2.focusedApp = msg.app || '';
    v2.focusedTitle = msg.title || '';
    trackRecentApp(v2.focusedApp);
    const ctx = findMatchingContext(v2.activeProfile, v2.focusedApp);
    v2.matchedContextId = ctx ? ctx.id : null;
    v2.matchedContextName = ctx ? ctx.name : null;
    return;
  }

  if (msg.type === 'request_cheatsheet') {
    const layer = typeof msg.layer === 'number' ? msg.layer : v2.lastLayer;
    showCheatSheetHud(layer, true);
    return;
  }

  if (msg.type === 'trigger') {
    handleTriggerEvent(msg);
    return;
  }

  if (msg.type === 'quit') {
    process.exit(0);
  }
}

// --- CONTEXT & GESTURE ENGINE ---
function findMatchingContext(profile, appName) {
  if (!profile || !Array.isArray(profile.contexts) || !appName) return null;
  const lower = appName.toLowerCase();
  for (const ctx of profile.contexts) {
    if (!ctx || ctx.enabled === false || !ctx.appMatch) continue;
    const patterns = String(ctx.appMatch).split(',').map(s => s.trim().replace(/\.exe$/i, '').toLowerCase()).filter(Boolean);
    if (patterns.some(p => lower.includes(p))) return ctx;
  }
  return null;
}

function resolveEffectiveSlot(profile, layer, slot, appName) {
  if (!profile) return { slotConfig: null, context: null };
  const ctx = findMatchingContext(profile, appName);
  if (ctx) {
    const ctxSlot = ctx.layers?.[layer]?.slots?.[slot];
    if (ctxSlot && ctxSlot.type === 'v2' && hasAnyV2Gesture(ctxSlot)) {
      return { slotConfig: ctxSlot, context: ctx };
    }
  }
  return { slotConfig: profile.layers?.[layer]?.slots?.[slot] || null, context: null };
}

function hasAnyV2Gesture(slotCfg) {
  if (!slotCfg || slotCfg.type !== 'v2') return false;
  const g = slotCfg.v2 || {};
  return Boolean(
    (g.tap && g.tap.kind && g.tap.kind !== 'none') ||
    (g.double && g.double.kind && g.double.kind !== 'none') ||
    (g.hold && g.hold.kind && g.hold.kind !== 'none')
  );
}

const HOLD_MS = 360;
const DOUBLE_MS = 220;

function handleTriggerEvent({ phase, layer, slot, ts }) {
  v2.lastLayer = layer;
  const { slotConfig, context } = resolveEffectiveSlot(v2.activeProfile, layer, slot, v2.focusedApp);
  if (!slotConfig || slotConfig.type !== 'v2') {
    if (phase === 'down') {
      pushEvent({ layer: layer + 1, slot, gesture: 'tap', label: '(belum diset di profil aktif)', app: v2.focusedApp });
    }
    return;
  }

  const g = slotConfig.v2 || {};
  const hasTap = g.tap && g.tap.kind && g.tap.kind !== 'none';
  const hasDouble = g.double && g.double.kind && g.double.kind !== 'none';
  const hasHold = layer === 0 && g.hold && g.hold.kind && g.hold.kind !== 'none';
  // Note: On L2/L3 (2-key sequence F22/F23 + F13..F21), CH57x sends instant tap+release,
  // whereas on L1 (1-key F13..F21) CH57x holds the key while physically pressed.
  // Double-tap works on ALL layers (L1, L2, L3); Hold works natively on L1!

  const key = `${layer}:${slot}`;
  let st = v2.gestures.get(key);
  if (!st) {
    st = { downTs: 0, holdFired: false, holdTimer: null, tapCount: 0, tapTimer: null };
    v2.gestures.set(key, st);
  }

  // Fast-path: 0ms latency when neither double-tap nor hold is configured
  if (!hasDouble && !hasHold) {
    if (phase === 'down' && hasTap) {
      executeV2Action({ layer, slot, gesture: 'tap', action: g.tap, slotLabel: slotConfig.label, context });
    }
    return;
  }

  if (phase === 'down') {
    st.downTs = ts || Date.now();
    st.holdFired = false;
    if (st.holdTimer) { clearTimeout(st.holdTimer); st.holdTimer = null; }

    if (hasHold) {
      st.holdTimer = setTimeout(() => {
        st.holdTimer = null;
        st.holdFired = true;
        st.tapCount = 0;
        if (st.tapTimer) { clearTimeout(st.tapTimer); st.tapTimer = null; }
        executeV2Action({ layer, slot, gesture: 'hold', action: g.hold, slotLabel: slotConfig.label, context });
      }, HOLD_MS);
    }
  } else if (phase === 'up') {
    if (st.holdTimer) {
      clearTimeout(st.holdTimer);
      st.holdTimer = null;
    }
    if (st.holdFired) {
      st.holdFired = false;
      return;
    }

    if (!hasDouble) {
      if (hasTap) {
        executeV2Action({ layer, slot, gesture: 'tap', action: g.tap, slotLabel: slotConfig.label, context });
      }
      return;
    }

    st.tapCount += 1;
    if (st.tapCount >= 2) {
      if (st.tapTimer) { clearTimeout(st.tapTimer); st.tapTimer = null; }
      st.tapCount = 0;
      executeV2Action({ layer, slot, gesture: 'double', action: g.double, slotLabel: slotConfig.label, context });
    } else {
      if (st.tapTimer) clearTimeout(st.tapTimer);
      st.tapTimer = setTimeout(() => {
        st.tapTimer = null;
        st.tapCount = 0;
        if (hasTap) {
          executeV2Action({ layer, slot, gesture: 'tap', action: g.tap, slotLabel: slotConfig.label, context });
        }
      }, DOUBLE_MS);
    }
  }
}

function showCheatSheetHud(layerIdx, force = false) {
  const profile = v2.activeProfile;
  if (!profile) return;
  const layer = profile.layers?.[layerIdx];
  if (!layer) return;
  const ctx = findMatchingContext(profile, v2.focusedApp);
  const grid = SLOT_ORDER.map(s => {
    const { slotConfig } = resolveEffectiveSlot(profile, layerIdx, s, v2.focusedApp);
    if (!slotConfig || slotConfig.type === 'none') return '—';
    return slotConfig.label || summarizeSlotShort(slotConfig);
  });
  const title = `L${layerIdx + 1} · ${layer.name || 'Layer ' + (layerIdx + 1)}`;
  const sub = ctx ? `Context: ${ctx.name} (${v2.focusedApp})` : `Global Profile · ${profile.name || 'Default'}`;
  fireHud(title, sub, { grid, durationMs: 3000, force });
}

const WINDOW_OPS = {
  topmost: 'Always on top', snap_left: 'Snap left', snap_right: 'Snap right', maximize: 'Maximize', minimize: 'Minimize',
  restore: 'Restore', close: 'Close window', desktop_left: 'Desktop ←', desktop_right: 'Desktop →',
};
const hasAction = a => Boolean(a?.kind && a.kind !== 'none');
const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);

function describeV2(a) {
  switch (a.kind) {
    case 'app_volume': {
      const target = !a.target || a.target === 'focused' ? 'App' : a.target === 'master' ? 'Master' : a.target;
      const val = Number(a.value ?? 5);
      return `${target} ${a.op === 'mute' ? 'mute' : a.op === 'set' ? `vol ${val}%` : `vol ${signed(val)}%`}`;
    }
    case 'snippet': return 'Paste text';
    case 'macro': return `Macro, ${a.steps?.length || 0} steps`;
    case 'window': return WINDOW_OPS[a.op || 'topmost'] || a.op;
    case 'launch': return String(a.target || 'Launch').replace(/^https?:\/\/(www\.)?/i, '').split('\\').pop();
    case 'command': return 'PowerShell';
    case 'webhook': return 'Webhook';
    case 'cheatsheet': return 'Cheat sheet';
    case 'layer_overlay': return 'Show layer';
    default: return a.kind;
  }
}

// What one key does, as shown on the layer overlay: a label plus its settings.
function describeSlot(a, layer) {
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  if (!a || a.type === 'none') return { label: '—', lines: [] };
  let lines = [];
  if (a.type === 'v2') {
    const { tap, double, hold } = a.v2 || {};
    if (hasAction(tap)) lines.push(describeV2(tap));
    if (hasAction(double)) lines.push(`2× ${describeV2(double)}`);
    if (layer === 0 && hasAction(hold)) lines.push(`Hold ${describeV2(hold)}`);
  } else if (a.type === 'keyboard') {
    lines = [(a.steps || []).map(s => [...(s.modifiers || []), s.key].filter(Boolean).map(cap).join('+')).join(', ')];
  } else if (a.type === 'media') {
    lines = [MEDIA_CODES.find(m => m.id === a.media)?.label || a.media || 'Media'];
  } else if (a.type === 'mouse') {
    const what = {
      click: `${cap((a.buttons || []).join('+') || 'left')} click`,
      wheel: `Scroll ${signed(a.wheel || 0)}`,
      move: `Move ${a.dx || 0}, ${a.dy || 0}`,
      drag: `Drag ${a.dx || 0}, ${a.dy || 0}`,
    }[a.mouseMode] || 'Mouse';
    lines = [(a.mouseModifier ? cap(a.mouseModifier) + '+' : '') + what];
  }
  lines = lines.filter(Boolean);
  const label = a.label || lines.shift() || '—';
  return { label, lines: lines.filter(l => l.toLowerCase() !== label.toLowerCase()) };
}

async function showLayerOverlay(layerIdx, slot) {
  const profile = v2.activeProfile;
  const layer = profile?.layers?.[layerIdx];
  if (!layer) return;
  const ctx = findMatchingContext(profile, v2.focusedApp);
  await sendDaemon({
    cmd: 'layer_overlay',
    slot: `${layerIdx}:${slot}`,
    layer: layerIdx,
    name: layer.name || `Layer ${layerIdx + 1}`,
    source: ctx ? `${ctx.name} · ${v2.focusedApp}` : profile.name || 'Default',
    keys: SLOT_ORDER.map(s => describeSlot(resolveEffectiveSlot(profile, layerIdx, s, v2.focusedApp).slotConfig, layerIdx)),
  });
}

function summarizeSlotShort(a) {
  if (!a || a.type === 'none') return '—';
  if (a.type === 'v2') {
    const t = a.v2?.tap;
    return t?.label || t?.kind || 'Smart v2';
  }
  if (a.type === 'media') return a.media || 'Media';
  if (a.type === 'mouse') return a.mouseMode || 'Mouse';
  if (a.type === 'keyboard') return (a.steps?.[0]?.key || 'Key').toUpperCase();
  return a.type;
}

async function executeV2Action({ layer, slot, gesture, action, slotLabel, context }) {
  if (!action || !action.kind || action.kind === 'none') return;
  const ctxTag = context ? context.name : (v2.activeProfile?.layers?.[layer]?.name || `L${layer + 1}`);
  const gestureTag = gesture === 'double' ? ' (2×)' : gesture === 'hold' ? ' (Hold)' : '';
  const displayLabel = action.label || slotLabel || action.kind;
  const hudTitle = `L${layer + 1} · ${ctxTag}${gestureTag}`;

  pushEvent({
    layer: layer + 1,
    slot,
    gesture,
    kind: action.kind,
    label: displayLabel,
    app: v2.focusedApp,
    context: context?.name || null,
  });

  try {
    if (action.kind === 'cheatsheet') {
      showCheatSheetHud(layer, true);
      return;
    }

    if (action.kind === 'layer_overlay') {
      await showLayerOverlay(layer, slot);
      return;
    }

    if (action.kind === 'app_volume') {
      const target = action.target || 'focused';
      const op = action.op || 'delta';
      const rawVal = Number(action.value ?? 5);
      const val = op === 'set' ? (rawVal / 100) : (rawVal / 100);
      const res = await sendDaemon({ cmd: 'audio', target, op, value: val });
      if (res.ok) {
        const sub = res.muted ? `${res.label} · Muted` : `${res.label} · ${res.volume}%`;
        fireHud(hudTitle, sub, { bar: res.muted ? 0 : res.volume, durationMs: 1100 });
      } else {
        fireHud(hudTitle, res.error || 'Audio tidak ditemukan', { durationMs: 1400 });
      }
      return;
    }

    if (action.kind === 'snippet') {
      await sendDaemon({ cmd: 'snippet', text: action.text || '', enter: Boolean(action.enter) });
      fireHud(hudTitle, `Snippet: ${displayLabel}`, { durationMs: 1100 });
      return;
    }

    if (action.kind === 'macro') {
      await sendDaemon({ cmd: 'macro', steps: Array.isArray(action.steps) ? action.steps : [] });
      fireHud(hudTitle, `Macro: ${displayLabel}`, { durationMs: 1100 });
      return;
    }

    if (action.kind === 'window') {
      const res = await sendDaemon({ cmd: 'window', op: action.op || 'topmost' });
      fireHud(hudTitle, res.ok ? res.label : (res.error || 'Window op failed'), { durationMs: 1200 });
      return;
    }

    if (action.kind === 'launch') {
      const target = String(action.target || '').trim();
      if (!target) return;
      const opts = { detached: true, stdio: 'ignore', windowsHide: true };
      if (action.args && !/^https?:\/\//i.test(target)) {
        spawn(target, String(action.args).split(' ').filter(Boolean), opts).unref();
      } else {
        // Quote the target ourselves: cmd would otherwise end the command at "&".
        const quoted = `"${target.replace(/"/g, '')}"`;
        spawn('cmd.exe', ['/d', '/s', '/c', `"start "" ${quoted}"`], { ...opts, windowsVerbatimArguments: true }).unref();
      }
      fireHud(hudTitle, `Open: ${displayLabel}`, { durationMs: 1300 });
      return;
    }

    if (action.kind === 'command') {
      const cmdStr = String(action.command || '').trim();
      if (!cmdStr) return;
      execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', cmdStr], { timeout: 15000, windowsHide: true }, (err, stdout) => {
        const out = String(stdout || '').trim().split(/\r?\n/)[0];
        if (err) {
          fireHud(hudTitle, `Error: ${err.message.slice(0, 48)}`, { durationMs: 1800 });
        } else if (action.showOutput && out) {
          fireHud(hudTitle, out.slice(0, 56), { durationMs: 2000 });
        }
      });
      if (!action.showOutput) fireHud(hudTitle, `Run: ${displayLabel}`, { durationMs: 1200 });
      return;
    }

    if (action.kind === 'webhook') {
      const url = String(action.url || '').trim();
      if (!url) return;
      const method = (action.method || 'POST').toUpperCase();
      const opts = { method, headers: {} };
      if (method !== 'GET' && method !== 'HEAD' && action.body) {
        opts.headers['Content-Type'] = 'application/json';
        opts.body = action.body;
      }
      const r = await fetch(url, opts);
      fireHud(hudTitle, `${displayLabel} → HTTP ${r.status}`, { durationMs: 1400 });
      return;
    }
  } catch (err) {
    fireHud(hudTitle, `Error: ${err.message.slice(0, 48)}`, { durationMs: 1800 });
  }
}

// --- PERSISTENCE & HELPERS ---
function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}

function sanitizeProfileName(name) {
  const base = String(name || '').replace(/\.json$/i, '').trim();
  const clean = base.replace(/[^a-zA-Z0-9_\-\s]/g, '').replace(/\s+/g, '_').slice(0, 48);
  if (!clean) throw new Error('Nama profil tidak valid.');
  return clean;
}

async function ensureProfilesDir() {
  await fs.mkdir(PROFILES_DIR, { recursive: true });
}

async function loadProfileFromDisk(id) {
  const filePath = path.join(PROFILES_DIR, `${id}.json`);
  const data = JSON.parse(await fs.readFile(filePath, 'utf8'));
  if (!Array.isArray(data.contexts)) data.contexts = [];
  return data;
}

async function saveRuntimeState() {
  try {
    await ensureProfilesDir();
    await fs.writeFile(ACTIVE_STATE_FILE, JSON.stringify({
      activeProfileId: v2.activeProfileId,
      hudEnabled: v2.hudEnabled,
      enabled: v2.enabled,
      closeToTray: v2.closeToTray,
    }, null, 2), 'utf8');
  } catch {}
}

async function initRuntimeProfile() {
  await ensureProfilesDir();
  try {
    const st = JSON.parse(await fs.readFile(ACTIVE_STATE_FILE, 'utf8'));
    if (st.activeProfileId) v2.activeProfileId = st.activeProfileId;
    if (typeof st.hudEnabled === 'boolean') v2.hudEnabled = st.hudEnabled;
    if (typeof st.closeToTray === 'boolean') v2.closeToTray = st.closeToTray;
  } catch {}
  try {
    v2.activeProfile = await loadProfileFromDisk(v2.activeProfileId);
  } catch {
    v2.activeProfileId = 'default';
    try { v2.activeProfile = await loadProfileFromDisk('default'); } catch {}
  }
}

// --- START WITH WINDOWS (per-user Run key; no admin rights needed) ---
const RUN_KEY = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run';
// Task Manager's Startup tab records its on/off choice here; an odd first byte means off.
const APPROVED_KEY = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved\\Run';
const RUN_NAME = 'Macromation';

function reg(args) {
  return new Promise((resolve, reject) => {
    execFile('reg.exe', args, { windowsHide: true }, (err, stdout, stderr) => {
      if (err) reject(new Error((stderr || err.message).trim())); else resolve(stdout);
    });
  });
}

async function getAutostart() {
  const run = await reg(['query', RUN_KEY, '/v', RUN_NAME]).catch(() => '');
  if (!run.toLowerCase().includes(`"${APP_EXE.toLowerCase()}"`)) return false;
  const approved = await reg(['query', APPROVED_KEY, '/v', RUN_NAME]).catch(() => '');
  const flag = /REG_BINARY\s+([0-9A-F]{2})/i.exec(approved);
  return !(flag && parseInt(flag[1], 16) % 2 === 1);
}

async function setAutostart(on) {
  if (on) {
    if (!existsSync(APP_EXE)) throw new Error('Macromation.exe tidak ditemukan.');
    await reg(['add', RUN_KEY, '/v', RUN_NAME, '/t', 'REG_SZ', '/d', `"${APP_EXE}" --background`, '/f']);
    await reg(['delete', APPROVED_KEY, '/v', RUN_NAME, '/f']).catch(() => {});
  } else {
    await reg(['delete', RUN_KEY, '/v', RUN_NAME, '/f']).catch(() => {});
  }
  if ((await getAutostart()) !== on) throw new Error('Pengaturan startup Windows gagal disimpan.');
}

// Other websites can send requests to localhost, and this API can run commands,
// so accept only requests that come from our own page or a local program.
function isTrustedRequest(req) {
  const hosts = [`127.0.0.1:${PORT}`, `localhost:${PORT}`];
  if (!hosts.includes(req.headers.host)) return false;
  const origin = req.headers.origin;
  return !origin || hosts.some(h => origin === `http://${h}`);
}

// --- HTTP API ---
async function handleApi(req, res, url) {
  const p = url.pathname;

  if (req.method === 'GET' && p === '/api/status') {
    let devices = [];
    let bluetooth = [];
    try {
      const result = await runBridge(['detect']);
      devices = result.devices || [];
      bluetooth = result.bluetooth || [];
    } catch {}

    sendJson(res, 200, {
      ok: true,
      connected: devices.length > 0 || bluetooth.length > 0,
      // Sending a layout needs USB; Bluetooth only carries key presses.
      connection: devices.length ? 'usb' : bluetooth.length ? 'bluetooth' : null,
      devices,
      bluetooth,
      reportLength: REPORT_LENGTH,
      v2: {
        ready: v2.ready,
        hooked: v2.hooked,
        enabled: v2.enabled,
        hudEnabled: v2.hudEnabled,
        activeProfileId: v2.activeProfileId,
        focusedApp: v2.focusedApp,
        focusedTitle: v2.focusedTitle,
        matchedContextId: v2.matchedContextId,
        matchedContextName: v2.matchedContextName,
        lastLayer: v2.lastLayer,
        recentApps: v2.recentApps,
        recentEvents: v2.recentEvents.slice(0, 8),
      },
    });
    return;
  }

  if (p === '/api/app/settings' && (req.method === 'GET' || req.method === 'POST')) {
    if (req.method === 'POST') {
      const body = await readBody(req);
      if (typeof body.autostart === 'boolean') await setAutostart(body.autostart);
      if (typeof body.closeToTray === 'boolean') {
        v2.closeToTray = body.closeToTray;
        await saveRuntimeState();
      }
    }
    sendJson(res, 200, { ok: true, autostart: await getAutostart(), closeToTray: v2.closeToTray });
    return;
  }

  if (req.method === 'POST' && p === '/api/app/quit') {
    sendJson(res, 200, { ok: true });
    // Ask the daemon to exit first so its tray icon is removed cleanly.
    try { v2.daemon?.stdin.write(JSON.stringify({ cmd: 'quit' }) + '\n'); } catch {}
    setTimeout(() => process.exit(0), 400);
    return;
  }

  if (req.method === 'GET' && p === '/api/v2/audio') {
    try {
      const r = await sendDaemon({ cmd: 'audio_list' });
      sendJson(res, 200, { ok: true, sessions: r.sessions || [] });
    } catch (err) {
      sendJson(res, 200, { ok: false, sessions: [], error: err.message });
    }
    return;
  }

  if (req.method === 'POST' && p === '/api/v2/settings') {
    const body = await readBody(req);
    if (typeof body.hudEnabled === 'boolean') v2.hudEnabled = body.hudEnabled;
    if (typeof body.enabled === 'boolean') {
      v2.enabled = body.enabled;
      if (v2.ready) await sendDaemon({ cmd: 'set_enabled', enabled: v2.enabled }).catch(() => {});
    }
    if (body.activeProfile && Array.isArray(body.activeProfile.layers)) {
      v2.activeProfile = body.activeProfile;
      if (body.activeProfileId) v2.activeProfileId = body.activeProfileId;
    }
    await saveRuntimeState();
    sendJson(res, 200, { ok: true, enabled: v2.enabled, hudEnabled: v2.hudEnabled, activeProfileId: v2.activeProfileId });
    return;
  }

  if (req.method === 'POST' && p === '/api/v2/test') {
    try {
      const body = await readBody(req);
      await executeV2Action({
        layer: Number(body.layer || 0),
        slot: body.slot || 'btn0',
        gesture: body.gesture || 'tap',
        action: body.action,
        slotLabel: body.label || 'Test',
        context: null,
      });
      sendJson(res, 200, { ok: true });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (req.method === 'POST' && p === '/api/v2/cheatsheet') {
    const body = await readBody(req);
    if (body.profile) v2.activeProfile = body.profile;
    showCheatSheetHud(Number(body.layer || 0), true);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === 'GET' && p === '/api/schema') {
    const triggers = {};
    for (let l = 0; l < 3; l++) {
      triggers[l] = {};
      for (const s of SLOT_ORDER) {
        triggers[l][s] = v2TriggerStepsForSlot(l, s).map(x => x.key.toUpperCase()).join(' → ');
      }
    }
    sendJson(res, 200, {
      keys: KEYS,
      modifiers: MODIFIERS,
      mouseModifiers: MOUSE_MODIFIERS,
      mouseButtons: MOUSE_BUTTONS,
      mediaCodes: MEDIA_CODES,
      v2Triggers: triggers,
      limits: { maxMacroSteps: 5, supportsDelay: false, layers: 3, buttons: 6, knobs: 1 },
    });
    return;
  }

  if (req.method === 'GET' && p === '/api/profiles') {
    await ensureProfilesDir();
    const files = (await fs.readdir(PROFILES_DIR)).filter(f => f.toLowerCase().endsWith('.json') && !f.startsWith('.'));
    const profiles = [];
    for (const f of files.sort()) {
      try {
        const raw = JSON.parse(await fs.readFile(path.join(PROFILES_DIR, f), 'utf8'));
        profiles.push({
          id: f.replace(/\.json$/i, ''),
          name: raw.name || f.replace(/\.json$/i, ''),
          description: raw.description || '',
        });
      } catch {
        profiles.push({ id: f.replace(/\.json$/i, ''), name: f.replace(/\.json$/i, ''), description: '(corrupt JSON)' });
      }
    }
    sendJson(res, 200, { ok: true, profiles, activeProfileId: v2.activeProfileId });
    return;
  }

  if (p.startsWith('/api/profiles/')) {
    await ensureProfilesDir();
    const rawId = decodeURIComponent(p.slice('/api/profiles/'.length));
    let id;
    try { id = sanitizeProfileName(rawId); } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
      return;
    }
    const filePath = path.join(PROFILES_DIR, `${id}.json`);

    if (req.method === 'GET') {
      try {
        const data = await loadProfileFromDisk(id);
        sendJson(res, 200, { ok: true, id, profile: data });
      } catch {
        sendJson(res, 404, { ok: false, error: `Profil "${id}" tidak ditemukan.` });
      }
      return;
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      const profile = body.profile || body;
      if (!profile || !Array.isArray(profile.layers) || profile.layers.length !== 3) {
        sendJson(res, 400, { ok: false, error: 'Format profil tidak valid (harus memiliki 3 layer).' });
        return;
      }
      if (!Array.isArray(profile.contexts)) profile.contexts = [];
      await fs.writeFile(filePath, JSON.stringify(profile, null, 2), 'utf8');
      // Make saved profile live in v2 Companion Engine immediately
      v2.activeProfileId = id;
      v2.activeProfile = profile;
      await saveRuntimeState();
      sendJson(res, 200, { ok: true, id, profile });
      return;
    }

    if (req.method === 'DELETE') {
      if (id.toLowerCase() === 'default') {
        sendJson(res, 400, { ok: false, error: 'Profil default tidak boleh dihapus.' });
        return;
      }
      try {
        await fs.unlink(filePath);
        sendJson(res, 200, { ok: true, id });
      } catch {
        sendJson(res, 404, { ok: false, error: `Profil "${id}" tidak ditemukan.` });
      }
      return;
    }
  }

  if (req.method === 'POST' && p === '/api/preview') {
    try {
      const body = await readBody(req);
      const encoded = encodeConfig(body.profile, body.scope || {});
      sendJson(res, 200, { ok: true, ...encoded });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (req.method === 'POST' && p === '/api/upload') {
    try {
      const body = await readBody(req);
      const encoded = encodeConfig(body.profile, body.scope || {});
      if (encoded.packetCount === 0) {
        sendJson(res, 400, { ok: false, error: 'Tidak ada aksi yang dipilih untuk dikirim.' });
        return;
      }
      const resBridge = await runBridge(['send'], {
        path: body.devicePath || null,
        packets: encoded.packets,
        delayMs: 8,
        readReply: true,
        readTimeoutMs: 100,
      });
      if (resBridge.ok && body.profile) {
        v2.activeProfile = body.profile;
        if (body.profileId) v2.activeProfileId = body.profileId;
        await saveRuntimeState();
      }
      sendJson(res, resBridge.ok ? 200 : 500, {
        ...resBridge,
        packetCount: encoded.packetCount,
        entries: encoded.entries,
      });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  sendJson(res, 404, { ok: false, error: 'Endpoint tidak ditemukan.' });
}

async function handleStatic(req, res, url) {
  let reqPath = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
  const fullPath = path.normalize(path.join(PUBLIC_DIR, reqPath));
  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  try {
    const data = await fs.readFile(fullPath);
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
}

buildNative();
await initRuntimeProfile();
startDaemon();

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
    if (url.pathname.startsWith('/api/')) {
      if (!isTrustedRequest(req)) {
        sendJson(res, 403, { ok: false, error: 'Forbidden' });
        return;
      }
      await handleApi(req, res, url);
    } else {
      await handleStatic(req, res, url);
    }
  } catch (err) {
    sendJson(res, 500, { ok: false, error: err.message });
  }
});

function cleanup() {
  if (v2.daemon) {
    try { v2.daemon.stdin.write(JSON.stringify({ cmd: 'quit' }) + '\n'); } catch {}
    try { v2.daemon.kill(); } catch {}
  }
}
process.on('SIGINT', () => { cleanup(); process.exit(0); });
process.on('SIGTERM', () => { cleanup(); process.exit(0); });
process.on('exit', cleanup);

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Macromation v2 berjalan di http://127.0.0.1:${PORT}`);
});
