// Exact CH57x (VID 0x1189 / PID 0x8890) HID Protocol Encoder
// Reference: kriomant/ch57x-keyboard-tool src/keyboard/k8890.rs & mod.rs
// On Windows HID (MI_01, UsagePage 0xFF00): Report ID 0x03 + 64-byte payload = 65 bytes.

export const REPORT_ID = 0x03;
export const REPORT_LENGTH = 65;

export const MODIFIERS = [
  { id: 'ctrl',   label: 'Ctrl',   bit: 0x01 },
  { id: 'shift',  label: 'Shift',  bit: 0x02 },
  { id: 'alt',    label: 'Alt',    bit: 0x04 },
  { id: 'win',    label: 'Win',    bit: 0x08 },
  { id: 'rctrl',  label: 'RCtrl',  bit: 0x10 },
  { id: 'rshift', label: 'RShift', bit: 0x20 },
  { id: 'ralt',   label: 'RAlt',   bit: 0x40 },
  { id: 'rwin',   label: 'RWin',   bit: 0x80 },
];

export const MODIFIER_MAP = Object.fromEntries(MODIFIERS.map(m => [m.id, m.bit]));

export const MOUSE_MODIFIERS = [
  { id: '',      label: 'None',  bit: 0x00 },
  { id: 'ctrl',  label: 'Ctrl',  bit: 0x01 },
  { id: 'shift', label: 'Shift', bit: 0x02 },
  { id: 'alt',   label: 'Alt',   bit: 0x04 },
];

export const MOUSE_MOD_MAP = Object.fromEntries(MOUSE_MODIFIERS.map(m => [m.id, m.bit]));

export const MOUSE_BUTTONS = [
  { id: 'left',   label: 'Left Click',   bit: 0x01 },
  { id: 'right',  label: 'Right Click',  bit: 0x02 },
  { id: 'middle', label: 'Middle Click', bit: 0x04 },
];

export const MOUSE_BTN_MAP = Object.fromEntries(MOUSE_BUTTONS.map(b => [b.id, b.bit]));

export const MEDIA_CODES = [
  { id: 'volumeup',             label: 'Volume Up',        code: 0x00e9 },
  { id: 'volumedown',           label: 'Volume Down',      code: 0x00ea },
  { id: 'mute',                 label: 'Mute',             code: 0x00e2 },
  { id: 'play',                 label: 'Play / Pause',     code: 0x00cd },
  { id: 'next',                 label: 'Next Track',       code: 0x00b5 },
  { id: 'prev',                 label: 'Previous Track',   code: 0x00b6 },
  { id: 'stop',                 label: 'Stop Media',       code: 0x00b7 },
  { id: 'screenbrightnessup',   label: 'Brightness Up',    code: 0x006f },
  { id: 'screenbrightnessdown', label: 'Brightness Down',  code: 0x0070 },
  { id: 'calculator',           label: 'Calculator',       code: 0x0192 },
  { id: 'screenlock',           label: 'Screen Lock',      code: 0x019e },
  { id: 'favorites',            label: 'Favorites',        code: 0x0182 },
  { id: 'webpagehome',          label: 'Browser Home',     code: 0x0223 },
  { id: 'webpageback',          label: 'Browser Back',     code: 0x0224 },
  { id: 'webpageforward',       label: 'Browser Forward',  code: 0x0225 },
];

export const MEDIA_MAP = Object.fromEntries(MEDIA_CODES.map(m => [m.id, m.code]));

// Complete USB HID Keyboard/Keypad Usage Page (0x07) codes
export const KEYS = [
  // Letters
  ...Array.from({ length: 26 }, (_, i) => {
    const ch = String.fromCharCode(65 + i);
    return { id: ch.toLowerCase(), label: ch, group: 'Letters', code: 0x04 + i };
  }),
  // Numbers
  { id: '1', label: '1', group: 'Numbers', code: 0x1e },
  { id: '2', label: '2', group: 'Numbers', code: 0x1f },
  { id: '3', label: '3', group: 'Numbers', code: 0x20 },
  { id: '4', label: '4', group: 'Numbers', code: 0x21 },
  { id: '5', label: '5', group: 'Numbers', code: 0x22 },
  { id: '6', label: '6', group: 'Numbers', code: 0x23 },
  { id: '7', label: '7', group: 'Numbers', code: 0x24 },
  { id: '8', label: '8', group: 'Numbers', code: 0x25 },
  { id: '9', label: '9', group: 'Numbers', code: 0x26 },
  { id: '0', label: '0', group: 'Numbers', code: 0x27 },
  // Editing & Common
  { id: 'enter',        label: 'Enter',         group: 'Common', code: 0x28 },
  { id: 'escape',       label: 'Esc',           group: 'Common', code: 0x29 },
  { id: 'backspace',    label: 'Backspace',     group: 'Common', code: 0x2a },
  { id: 'tab',          label: 'Tab',           group: 'Common', code: 0x2b },
  { id: 'space',        label: 'Space',         group: 'Common', code: 0x2c },
  { id: 'minus',        label: '- (Minus)',     group: 'Symbols', code: 0x2d },
  { id: 'equal',        label: '= (Equal)',     group: 'Symbols', code: 0x2e },
  { id: 'leftbracket',  label: '[',             group: 'Symbols', code: 0x2f },
  { id: 'rightbracket', label: ']',             group: 'Symbols', code: 0x30 },
  { id: 'backslash',    label: '\\',            group: 'Symbols', code: 0x31 },
  { id: 'nonushash',    label: 'Non-US #',      group: 'Symbols', code: 0x32 },
  { id: 'semicolon',    label: ';',             group: 'Symbols', code: 0x33 },
  { id: 'quote',        label: "'",             group: 'Symbols', code: 0x34 },
  { id: 'grave',        label: '` (Grave)',     group: 'Symbols', code: 0x35 },
  { id: 'comma',        label: ',',             group: 'Symbols', code: 0x36 },
  { id: 'dot',          label: '.',             group: 'Symbols', code: 0x37 },
  { id: 'slash',        label: '/',             group: 'Symbols', code: 0x38 },
  { id: 'capslock',     label: 'Caps Lock',     group: 'Common', code: 0x39 },
  // F1 - F12
  ...Array.from({ length: 12 }, (_, i) => ({
    id: `f${i + 1}`, label: `F${i + 1}`, group: 'Function (F1–F12)', code: 0x3a + i
  })),
  // Navigation
  { id: 'printscreen', label: 'Print Screen', group: 'Navigation', code: 0x46 },
  { id: 'scrolllock',  label: 'Scroll Lock',  group: 'Navigation', code: 0x47 },
  { id: 'pause',       label: 'Pause / Break',group: 'Navigation', code: 0x48 },
  { id: 'insert',      label: 'Insert',       group: 'Navigation', code: 0x49 },
  { id: 'home',        label: 'Home',         group: 'Navigation', code: 0x4a },
  { id: 'pageup',      label: 'Page Up',      group: 'Navigation', code: 0x4b },
  { id: 'delete',      label: 'Delete',       group: 'Navigation', code: 0x4c },
  { id: 'end',         label: 'End',          group: 'Navigation', code: 0x4d },
  { id: 'pagedown',    label: 'Page Down',    group: 'Navigation', code: 0x4e },
  { id: 'right',       label: 'Arrow Right',  group: 'Navigation', code: 0x4f },
  { id: 'left',        label: 'Arrow Left',   group: 'Navigation', code: 0x50 },
  { id: 'down',        label: 'Arrow Down',   group: 'Navigation', code: 0x51 },
  { id: 'up',          label: 'Arrow Up',     group: 'Navigation', code: 0x52 },
  // Numpad
  { id: 'numlock',        label: 'Num Lock',  group: 'Numpad', code: 0x53 },
  { id: 'numpadslash',    label: 'Num /',     group: 'Numpad', code: 0x54 },
  { id: 'numpadasterisk', label: 'Num *',     group: 'Numpad', code: 0x55 },
  { id: 'numpadminus',    label: 'Num -',     group: 'Numpad', code: 0x56 },
  { id: 'numpadplus',     label: 'Num +',     group: 'Numpad', code: 0x57 },
  { id: 'numpadenter',    label: 'Num Enter', group: 'Numpad', code: 0x58 },
  { id: 'numpad1',        label: 'Num 1',     group: 'Numpad', code: 0x59 },
  { id: 'numpad2',        label: 'Num 2',     group: 'Numpad', code: 0x5a },
  { id: 'numpad3',        label: 'Num 3',     group: 'Numpad', code: 0x5b },
  { id: 'numpad4',        label: 'Num 4',     group: 'Numpad', code: 0x5c },
  { id: 'numpad5',        label: 'Num 5',     group: 'Numpad', code: 0x5d },
  { id: 'numpad6',        label: 'Num 6',     group: 'Numpad', code: 0x5e },
  { id: 'numpad7',        label: 'Num 7',     group: 'Numpad', code: 0x5f },
  { id: 'numpad8',        label: 'Num 8',     group: 'Numpad', code: 0x60 },
  { id: 'numpad9',        label: 'Num 9',     group: 'Numpad', code: 0x61 },
  { id: 'numpad0',        label: 'Num 0',     group: 'Numpad', code: 0x62 },
  { id: 'numpaddot',      label: 'Num .',     group: 'Numpad', code: 0x63 },
  { id: 'nonusbackslash', label: 'Non-US \\', group: 'Symbols', code: 0x64 },
  { id: 'application',    label: 'Menu / App',group: 'Common', code: 0x65 },
  { id: 'power',          label: 'Power',     group: 'Common', code: 0x66 },
  { id: 'numpadequal',    label: 'Num =',     group: 'Numpad', code: 0x67 },
  // Secret Trigger Keys F13 - F24 (great for Push-the-Limit v2!)
  ...Array.from({ length: 12 }, (_, i) => ({
    id: `f${i + 13}`, label: `F${i + 13}`, group: 'Extended (F13–F24)', code: 0x68 + i
  })),
];

export const KEY_MAP = Object.fromEntries(KEYS.map(k => [k.id, k.code]));

export function makePacket(bytes) {
  const buf = new Uint8Array(REPORT_LENGTH);
  for (let i = 0; i < Math.min(bytes.length, REPORT_LENGTH); i++) {
    buf[i] = bytes[i] & 0xff;
  }
  return buf;
}

export function toHex(buf) {
  return Array.from(buf, b => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
}

export function toCompactHex(buf) {
  let end = buf.length - 1;
  while (end > 0 && buf[end] === 0) end--;
  return Array.from(buf.slice(0, end + 1), b => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
}

export function resolveKeyCode(key) {
  if (key === undefined || key === null || key === '') return 0;
  if (typeof key === 'number') return key & 0xff;
  const s = String(key).trim().toLowerCase();
  if (s.startsWith('<') && s.endsWith('>')) {
    const n = parseInt(s.slice(1, -1), 10);
    if (!Number.isFinite(n) || n < 0 || n > 255) throw new Error(`Invalid custom keycode: ${key}`);
    return n;
  }
  if (s.startsWith('0x')) {
    const n = parseInt(s, 16);
    if (!Number.isFinite(n) || n < 0 || n > 255) throw new Error(`Invalid hex keycode: ${key}`);
    return n;
  }
  if (s in KEY_MAP) return KEY_MAP[s];
  throw new Error(`Unknown key name: ${key}`);
}

export function resolveModifierMask(mods) {
  if (!Array.isArray(mods)) return 0;
  let mask = 0;
  for (const m of mods) {
    const bit = MODIFIER_MAP[String(m).toLowerCase()];
    if (bit) mask |= bit;
  }
  return mask;
}

export function resolveMouseButtons(btns) {
  if (!Array.isArray(btns)) return 0;
  let mask = 0;
  for (const b of btns) {
    const bit = MOUSE_BTN_MAP[String(b).toLowerCase()];
    if (bit) mask |= bit;
  }
  return mask;
}

/**
 * Resolve hardware key ID for CH57x 0x8890:
 *   buttons 0..11 => 1..12 (0x01..0x0C)
 *   knob 0 ccw    => 13 (0x0D)
 *   knob 0 press  => 14 (0x0E)
 *   knob 0 cw     => 15 (0x0F)
 */
export function toHardwareKeyId(slot, buttonMap) {
  if (slot.startsWith('btn')) {
    const visualIdx = parseInt(slot.slice(3), 10);
    if (Number.isNaN(visualIdx) || visualIdx < 0 || visualIdx > 5) {
      throw new Error(`Invalid button slot: ${slot}`);
    }
    const hwIdx = Array.isArray(buttonMap) && Number.isInteger(buttonMap[visualIdx])
      ? buttonMap[visualIdx]
      : visualIdx;
    if (hwIdx < 0 || hwIdx >= 12) throw new Error(`Invalid hardware button index: ${hwIdx}`);
    return hwIdx + 1;
  }
  if (slot === 'knob_ccw') return 13;
  if (slot === 'knob_press') return 14;
  if (slot === 'knob_cw') return 15;
  throw new Error(`Unknown slot: ${slot}`);
}

function toI8(n) {
  const v = Math.max(-128, Math.min(127, Math.round(Number(n) || 0)));
  return v & 0xff;
}

/**
 * Encode a single slot binding on a layer (0..2) into 65-byte Windows HID reports.
 */
export function encodeSlotBinding({ layer, slot, action, buttonMap }) {
  if (!action || action.type === 'none') return [];
  if (layer < 0 || layer > 2) throw new Error(`Layer harus 0..2, diterima: ${layer}`);

  const keyId = toHardwareKeyId(slot, buttonMap);
  const packets = [];

  // Start key binding frame
  packets.push(makePacket([REPORT_ID, 0xfe, layer + 1, 0x01, 0x01, 0, 0, 0, 0]));

  if (action.type === 'keyboard' || action.type === 'v2') {
    const steps = action.type === 'v2'
      ? v2TriggerStepsForSlot(layer, slot)
      : (Array.isArray(action.steps) ? action.steps : []);
    if (steps.length === 0) {
      throw new Error(`Slot ${slot} (Layer ${layer + 1}): tambahkan minimal 1 keystroke atau pilih "None".`);
    }
    if (steps.length > 5) {
      throw new Error(`Slot ${slot} (Layer ${layer + 1}): maksimal 5 urutan macro di firmware 0x8890.`);
    }

    const kind = 0x01;
    const len = steps.length;
    // Empty chord at index 0 is required by CH57x 0x8890 firmware
    const items = [{ modifiers: [], key: '' }, ...steps];
    for (let i = 0; i < items.length; i++) {
      const mod = resolveModifierMask(items[i].modifiers);
      const code = resolveKeyCode(items[i].key);
      packets.push(makePacket([
        REPORT_ID,
        keyId,
        ((layer + 1) << 4) | kind,
        len,
        i,
        mod,
        code,
        0,
        0,
      ]));
    }
  } else if (action.type === 'media') {
    const kind = 0x02;
    const code = MEDIA_MAP[String(action.media || '').toLowerCase()];
    if (code === undefined) {
      throw new Error(`Unknown media key: ${action.media}`);
    }
    const low = code & 0xff;
    const high = (code >> 8) & 0xff;
    packets.push(makePacket([
      REPORT_ID,
      keyId,
      ((layer + 1) << 4) | kind,
      low,
      high,
      0,
      0,
      0,
      0,
    ]));
  } else if (action.type === 'mouse') {
    const kind = 0x03;
    const mod = MOUSE_MOD_MAP[String(action.mouseModifier || '').toLowerCase()] || 0;
    const mode = action.mouseMode || 'click';
    let btns = 0;
    let dx = 0;
    let dy = 0;
    let wheel = 0;

    if (mode === 'click') {
      btns = resolveMouseButtons(action.buttons);
      if (btns === 0) throw new Error(`Slot ${slot} (Layer ${layer + 1}): pilih minimal 1 tombol mouse.`);
    } else if (mode === 'wheel') {
      wheel = toI8(action.wheel);
    } else if (mode === 'move') {
      dx = toI8(action.dx);
      dy = toI8(action.dy);
    } else if (mode === 'drag') {
      btns = resolveMouseButtons(action.buttons);
      dx = toI8(action.dx);
      dy = toI8(action.dy);
    } else {
      throw new Error(`Unknown mouseMode: ${mode}`);
    }

    packets.push(makePacket([
      REPORT_ID,
      keyId,
      ((layer + 1) << 4) | kind,
      btns,
      dx,
      dy,
      wheel,
      mod,
      0,
    ]));
  } else {
    throw new Error(`Unknown action type: ${action.type}`);
  }

  // Finish key binding frame
  packets.push(makePacket([REPORT_ID, 0xaa, 0xaa, 0, 0, 0, 0, 0, 0]));
  return packets;
}

export const SLOT_ORDER = [
  'btn0', 'btn1', 'btn2',
  'btn3', 'btn4', 'btn5',
  'knob_ccw', 'knob_press', 'knob_cw',
];

/**
 * Generates zero-modifier F13..F23 hardware trigger steps for v2 Smart slots:
 *   Layer 0 (L1): [F13..F21]
 *   Layer 1 (L2): [F22, F13..F21]
 *   Layer 2 (L3): [F23, F13..F21]
 */
export function v2TriggerStepsForSlot(layer, slot) {
  const idx = SLOT_ORDER.indexOf(slot);
  if (idx < 0) throw new Error(`Unknown v2 slot: ${slot}`);
  const mainKey = `f${13 + idx}`; // f13..f21
  if (layer === 0) return [{ modifiers: [], key: mainKey }];
  if (layer === 1) return [{ modifiers: [], key: 'f22' }, { modifiers: [], key: mainKey }];
  if (layer === 2) return [{ modifiers: [], key: 'f23' }, { modifiers: [], key: mainKey }];
  throw new Error(`Invalid layer for v2 trigger: ${layer}`);
}

export function encodeConfig(profile, scope = {}) {
  const buttonMap = Array.isArray(profile.buttonMap) ? profile.buttonMap : [0, 1, 2, 3, 4, 5];
  const entries = [];
  const allPackets = [];

  const layersToEncode = scope.layer !== undefined && scope.layer !== null
    ? [Number(scope.layer)]
    : [0, 1, 2];

  const slotsToEncode = scope.slot ? [scope.slot] : SLOT_ORDER;

  for (const layerIdx of layersToEncode) {
    const layerData = profile.layers?.[layerIdx];
    if (!layerData) continue;
    for (const slot of slotsToEncode) {
      const action = layerData.slots?.[slot];
      if (!action || action.type === 'none') continue;
      const pkts = encodeSlotBinding({ layer: layerIdx, slot, action, buttonMap });
      if (pkts.length > 0) {
        entries.push({
          layer: layerIdx,
          slot,
          hwKeyId: toHardwareKeyId(slot, buttonMap),
          label: action.label || '',
          packets: pkts.map(toCompactHex),
          fullPackets: pkts.map(toHex),
        });
        for (const p of pkts) allPackets.push(p);
      }
    }
  }

  return {
    entries,
    packets: allPackets.map(toHex),
    packetCount: allPackets.length,
    totalBytes: allPackets.length * REPORT_LENGTH,
  };
}
