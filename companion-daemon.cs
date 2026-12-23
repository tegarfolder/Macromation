using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Text;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;

namespace MacromationCompanion
{
    // --- CORE AUDIO COM INTERFACES ---
    [ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")]
    internal class MMDeviceEnumeratorComObject { }

    [Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IMMDeviceEnumerator
    {
        int NotImpl1();
        [PreserveSig] int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice ppDevice);
    }

    [Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IMMDevice
    {
        [PreserveSig] int Activate(ref Guid iid, int dwClsCtx, IntPtr pActivationParams, [MarshalAs(UnmanagedType.IUnknown)] out object ppInterface);
    }

    [Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IAudioEndpointVolume
    {
        int NotImpl1();
        int NotImpl2();
        int GetChannelCount(out int count);
        int SetMasterVolumeLevel(float levelDb, ref Guid ctx);
        [PreserveSig] int SetMasterVolumeLevelScalar(float level, ref Guid ctx);
        int GetMasterVolumeLevel(out float levelDb);
        [PreserveSig] int GetMasterVolumeLevelScalar(out float level);
        int NotImpl3();
        int NotImpl4();
        int NotImpl5();
        int NotImpl6();
        [PreserveSig] int SetMute([MarshalAs(UnmanagedType.Bool)] bool mute, ref Guid ctx);
        [PreserveSig] int GetMute([MarshalAs(UnmanagedType.Bool)] out bool mute);
    }

    [Guid("77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IAudioSessionManager2
    {
        int NotImpl1();
        int NotImpl2();
        [PreserveSig] int GetSessionEnumerator(out IAudioSessionEnumerator sessionEnum);
    }

    [Guid("E2F5BB11-0570-40CA-ACDD-3AA01277DEE8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IAudioSessionEnumerator
    {
        [PreserveSig] int GetCount(out int count);
        [PreserveSig] int GetSession(int index, [MarshalAs(UnmanagedType.Interface)] out IAudioSessionControl2 session);
    }

    [Guid("bfb7ff88-7239-4fc9-8fa2-07c950be9c6d"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IAudioSessionControl2
    {
        int GetState(out int state);
        int GetDisplayName([MarshalAs(UnmanagedType.LPWStr)] out string name);
        int SetDisplayName([MarshalAs(UnmanagedType.LPWStr)] string val, ref Guid ctx);
        int GetIconPath([MarshalAs(UnmanagedType.LPWStr)] out string path);
        int SetIconPath([MarshalAs(UnmanagedType.LPWStr)] string val, ref Guid ctx);
        int GetGroupingParam(out Guid param);
        int SetGroupingParam(ref Guid over, ref Guid ctx);
        int NotImpl1();
        int NotImpl2();
        int GetSessionIdentifier([MarshalAs(UnmanagedType.LPWStr)] out string retVal);
        int GetSessionInstanceIdentifier([MarshalAs(UnmanagedType.LPWStr)] out string retVal);
        [PreserveSig] int GetProcessId(out uint retVal);
        [PreserveSig] int IsSystemSoundsSession();
        int SetDuckingPreference(bool optOut);
    }

    [Guid("87CE5498-68D6-44E5-9215-6DA47EF883D8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface ISimpleAudioVolume
    {
        [PreserveSig] int SetMasterVolume(float level, ref Guid ctx);
        [PreserveSig] int GetMasterVolume(out float level);
        [PreserveSig] int SetMute([MarshalAs(UnmanagedType.Bool)] bool mute, ref Guid ctx);
        [PreserveSig] int GetMute([MarshalAs(UnmanagedType.Bool)] out bool mute);
    }

    // --- NON-ACTIVATING TRANSLUCENT HUD OVERLAY ---
    internal class HudForm : Form
    {
        private string _title = "";
        private string _subtitle = "";
        private int _barPercent = -1;
        private List<string> _gridLabels = null;
        private System.Windows.Forms.Timer _hideTimer;
        private System.Windows.Forms.Timer _fadeTimer;

        public HudForm()
        {
            FormBorderStyle = FormBorderStyle.None;
            StartPosition = FormStartPosition.Manual;
            ShowInTaskbar = false;
            TopMost = true;
            DoubleBuffered = true;
            BackColor = Color.FromArgb(10, 10, 10);
            Opacity = 0;
            Width = 260;
            Height = 64;

            _hideTimer = new System.Windows.Forms.Timer { Interval = 1600 };
            _hideTimer.Tick += (s, e) =>
            {
                _hideTimer.Stop();
                _fadeTimer.Start();
            };

            _fadeTimer = new System.Windows.Forms.Timer { Interval = 25 };
            _fadeTimer.Tick += (s, e) =>
            {
                if (Opacity > 0.08)
                {
                    Opacity -= 0.09;
                }
                else
                {
                    _fadeTimer.Stop();
                    Opacity = 0;
                    Hide();
                }
            };
        }

        protected override bool ShowWithoutActivation { get { return true; } }

        protected override CreateParams CreateParams
        {
            get
            {
                var cp = base.CreateParams;
                // WS_EX_TOPMOST (0x08) | WS_EX_TOOLWINDOW (0x80) | WS_EX_NOACTIVATE (0x08000000)
                cp.ExStyle |= 0x08000088;
                return cp;
            }
        }

        [DllImport("gdi32.dll")]
        private static extern IntPtr CreateRoundRectRgn(int x1, int y1, int x2, int y2, int cx, int cy);
        [DllImport("user32.dll")]
        private static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);

        public void ShowToast(string title, string subtitle, int barPercent, List<string> gridLabels, int durationMs)
        {
            _title = title ?? "";
            _subtitle = subtitle ?? "";
            _barPercent = barPercent;
            _gridLabels = gridLabels;

            if (_gridLabels != null && _gridLabels.Count >= 9)
            {
                Width = 340;
                Height = 158;
            }
            else
            {
                Width = 250;
                Height = _barPercent >= 0 ? 72 : 60;
            }

            Region = Region.FromHrgn(CreateRoundRectRgn(0, 0, Width + 1, Height + 1, 20, 20));

            var wa = Screen.PrimaryScreen.WorkingArea;
            int x = wa.Right - Width - 20;
            int y = wa.Bottom - Height - 20;

            _fadeTimer.Stop();
            _hideTimer.Stop();
            Opacity = 0.93;
            if (!Visible) Show();
            SetWindowPos(Handle, new IntPtr(-1), x, y, Width, Height, 0x0010 | 0x0040); // SWP_NOACTIVATE | SWP_SHOWWINDOW
            Invalidate();

            _hideTimer.Interval = Math.Max(600, durationMs);
            _hideTimer.Start();
        }

        protected override void OnPaint(PaintEventArgs e)
        {
            var g = e.Graphics;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.TextRenderingHint = TextRenderingHint.ClearTypeGridFit;

            using (var bg = new SolidBrush(Color.FromArgb(10, 10, 10)))
            {
                g.FillRectangle(bg, ClientRectangle);
            }

            using (var borderPen = new Pen(Color.FromArgb(42, 255, 255, 255), 1.2f))
            using (var path = RoundedRect(new Rectangle(1, 1, Width - 3, Height - 3), 18))
            {
                g.DrawPath(borderPen, path);
            }

            using (var accentBrush = new SolidBrush(Color.FromArgb(224, 79, 51)))
            {
                g.FillEllipse(accentBrush, 14, 15, 8, 8);
            }

            using (var fTitle = new Font("Segoe UI Semibold", 9.5f, FontStyle.Bold))
            using (var fSub = new Font("Segoe UI", 9f, FontStyle.Regular))
            using (var bText = new SolidBrush(Color.FromArgb(245, 247, 252)))
            using (var bMuted = new SolidBrush(Color.FromArgb(170, 178, 195)))
            {
                g.DrawString(_title, fTitle, bText, new RectangleF(28, 10, Width - 38, 20));

                if (_gridLabels != null && _gridLabels.Count >= 9)
                {
                    int cellW = 72;
                    int cellH = 34;
                    int startX = 14;
                    int startY = 38;
                    using (var fCell = new Font("Segoe UI Semibold", 8f))
                    using (var cellBg = new SolidBrush(Color.FromArgb(30, 30, 30)))
                    using (var cellPen = new Pen(Color.FromArgb(34, 255, 255, 255)))
                    {
                        for (int i = 0; i < 6; i++)
                        {
                            int r = i / 3;
                            int c = i % 3;
                            var rect = new Rectangle(startX + c * (cellW + 6), startY + r * (cellH + 6), cellW, cellH);
                            g.FillRectangle(cellBg, rect);
                            g.DrawRectangle(cellPen, rect);
                            var sf = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center, Trimming = StringTrimming.EllipsisCharacter };
                            g.DrawString(_gridLabels[i], fCell, bText, rect, sf);
                        }
                        // Knob column on the right
                        int kx = startX + 3 * (cellW + 6) + 4;
                        string[] kPrefixes = { "↺ ", "● ", "↻ " };
                        for (int k = 0; k < 3; k++)
                        {
                            var rect = new Rectangle(kx, startY + k * 25, 80, 22);
                            g.FillRectangle(cellBg, rect);
                            g.DrawRectangle(cellPen, rect);
                            var sf = new StringFormat { Alignment = StringAlignment.Near, LineAlignment = StringAlignment.Center, Trimming = StringTrimming.EllipsisCharacter };
                            g.DrawString(kPrefixes[k] + _gridLabels[6 + k], fCell, bMuted, new RectangleF(rect.X + 5, rect.Y, rect.Width - 8, rect.Height), sf);
                        }
                    }
                    g.DrawString(_subtitle, fSub, bMuted, new RectangleF(14, Height - 24, Width - 28, 18));
                }
                else
                {
                    g.DrawString(_subtitle, fSub, bMuted, new RectangleF(28, 31, Width - 38, 20));
                    if (_barPercent >= 0)
                    {
                        int bx = 16, by = 55, bw = Width - 32, bh = 5;
                        using (var track = new SolidBrush(Color.FromArgb(36, 36, 36)))
                        using (var fill = new SolidBrush(Color.FromArgb(224, 79, 51)))
                        {
                            g.FillRectangle(track, bx, by, bw, bh);
                            int fw = Math.Max(0, Math.Min(bw, (int)Math.Round(bw * (_barPercent / 100.0))));
                            if (fw > 0) g.FillRectangle(fill, bx, by, fw, bh);
                        }
                    }
                }
            }
        }

        private static GraphicsPath RoundedRect(Rectangle b, int r)
        {
            int d = r * 2;
            var p = new GraphicsPath();
            p.AddArc(b.X, b.Y, d, d, 180, 90);
            p.AddArc(b.Right - d, b.Y, d, d, 270, 90);
            p.AddArc(b.Right - d, b.Bottom - d, d, d, 0, 90);
            p.AddArc(b.X, b.Bottom - d, d, d, 90, 90);
            p.CloseFigure();
            return p;
        }
    }

    // --- LAYER OVERLAY ---
    // Stands in for the screen this macropad does not have: draws the current layer's
    // keys and knob in the middle of the monitor until any key or mouse button is pressed.
    internal class LayerOverlay : Form
    {
        internal class Tile
        {
            public string Label = "";
            public List<string> Lines = new List<string>();
        }

        private const int BASE_W = 640, BASE_H = 368;
        private static readonly Color Bg = Color.FromArgb(10, 10, 10);
        private static readonly Color TileBg = Color.FromArgb(30, 30, 30);
        private static readonly Color Ink = Color.FromArgb(245, 247, 252);
        private static readonly Color Muted = Color.FromArgb(170, 178, 195);
        private static readonly Color Accent = Color.FromArgb(224, 79, 51);

        private int _layer;
        private string _name = "", _source = "";
        private List<Tile> _tiles = new List<Tile>();
        private float _scale = 1f;

        public bool IsOpen { get; private set; }
        public event Action Dismissed;

        public LayerOverlay()
        {
            FormBorderStyle = FormBorderStyle.None;
            StartPosition = FormStartPosition.Manual;
            AutoScaleMode = AutoScaleMode.None;
            ShowInTaskbar = false;
            TopMost = true;
            DoubleBuffered = true;
            BackColor = Bg;
            Opacity = 0.97;
            MouseDown += (s, e) => Dismiss();
        }

        protected override bool ShowWithoutActivation { get { return true; } }

        protected override CreateParams CreateParams
        {
            get
            {
                var cp = base.CreateParams;
                cp.ExStyle |= 0x08000088; // TOPMOST | TOOLWINDOW | NOACTIVATE
                return cp;
            }
        }

        [DllImport("gdi32.dll")]
        private static extern IntPtr CreateRoundRectRgn(int x1, int y1, int x2, int y2, int cx, int cy);
        [DllImport("gdi32.dll")]
        private static extern bool DeleteObject(IntPtr h);
        [DllImport("user32.dll")]
        private static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);

        public void ShowLayer(int layer, string name, string source, List<Tile> tiles, Screen screen)
        {
            _layer = layer;
            _name = name;
            _source = source;
            _tiles = tiles;

            var area = screen.WorkingArea;
            using (var g = CreateGraphics()) _scale = g.DpiX / 96f;
            _scale = Math.Min(_scale, Math.Min(area.Width * 0.95f / BASE_W, area.Height * 0.95f / BASE_H));
            int w = (int)(BASE_W * _scale), h = (int)(BASE_H * _scale), corner = (int)(40 * _scale);

            IntPtr rgn = CreateRoundRectRgn(0, 0, w + 1, h + 1, corner, corner);
            var old = Region;
            Region = Region.FromHrgn(rgn);
            DeleteObject(rgn);
            if (old != null) old.Dispose();

            IsOpen = true;
            SetWindowPos(Handle, new IntPtr(-1), area.X + (area.Width - w) / 2, area.Y + (area.Height - h) / 2, w, h, 0x0010); // NOACTIVATE
            if (!Visible) Show();
            Invalidate();
        }

        public void Dismiss()
        {
            if (!IsOpen) return;
            IsOpen = false;
            // Called from inside the input hooks, which must return quickly.
            BeginInvoke((Action)(() =>
            {
                if (IsOpen) return;
                Hide();
                if (Dismissed != null) Dismissed();
            }));
        }

        protected override void OnPaint(PaintEventArgs e)
        {
            var g = e.Graphics;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.TextRenderingHint = TextRenderingHint.AntiAlias;
            g.ScaleTransform(_scale, _scale);

            using (var pen = new Pen(Color.FromArgb(48, 255, 255, 255), 1.2f))
            using (var path = Rounded(new RectangleF(1, 1, BASE_W - 2.5f, BASE_H - 2.5f), 19))
                g.DrawPath(pen, path);

            DrawText(g, "LAYER " + (_layer + 1) + " OF 3", 12, true, Muted, 28, 24, 380, 18, StringAlignment.Near);
            DrawText(g, _name, 25, true, Ink, 27, 42, 440, 36, StringAlignment.Near);
            for (int i = 0; i < 3; i++)
            {
                var r = new RectangleF(502 + i * 38, 34, 34, 34);
                bool on = i == _layer;
                using (var b = new SolidBrush(on ? Accent : TileBg)) g.FillEllipse(b, r);
                DrawText(g, (i + 1).ToString(), 14, true, on ? Color.White : Muted, r.X, r.Y, r.Width, r.Height, StringAlignment.Center);
            }

            for (int i = 0; i < 6; i++)
                DrawTile(g, i, new RectangleF(28 + (i % 3) * 134, 98 + (i / 3) * 106, 124, 96), "K" + (i + 1));

            // Knob: press in the dial, turn left / right below it
            var dial = new RectangleF(472, 98, 112, 112);
            using (var b = new SolidBrush(TileBg)) g.FillEllipse(b, dial);
            using (var p = new Pen(Accent, 2.5f)) g.DrawEllipse(p, dial);
            var press = At(7);
            DrawText(g, "PRESS", 10, true, Muted, dial.X, dial.Y + 24, dial.Width, 14, StringAlignment.Center);
            DrawText(g, press.Label, 14, true, Ink, dial.X + 9, dial.Y + 40, dial.Width - 18, 22, StringAlignment.Center);
            if (press.Lines.Count > 0)
                DrawText(g, press.Lines[0], 11, false, Muted, dial.X + 13, dial.Y + 63, dial.Width - 26, 16, StringAlignment.Center);
            DrawTile(g, 6, new RectangleF(444, 220, 79, 80), "\u21BA");
            DrawTile(g, 8, new RectangleF(533, 220, 79, 80), "\u21BB");

            DrawText(g, _source, 12, false, Muted, 28, 323, 370, 20, StringAlignment.Near);
            DrawText(g, "Press any button to close", 12, false, Muted, 412, 323, 200, 20, StringAlignment.Far);
        }

        private Tile At(int i) { return i < _tiles.Count ? _tiles[i] : new Tile(); }

        private void DrawTile(Graphics g, int index, RectangleF r, string tag)
        {
            var t = At(index);
            using (var b = new SolidBrush(TileBg))
            using (var path = Rounded(r, 12))
                g.FillPath(b, path);
            float x = r.X + 10, w = r.Width - 16;
            DrawText(g, tag, 10.5f, true, Muted, x, r.Y + 6, w, 15, StringAlignment.Near);
            DrawText(g, t.Label, 14.5f, true, Ink, x, r.Y + 22, w, 21, StringAlignment.Near);
            for (int i = 0; i < t.Lines.Count && r.Y + 60 + i * 15 <= r.Bottom; i++)
                DrawText(g, t.Lines[i], 11, false, Muted, x, r.Y + 44 + i * 15, w, 16, StringAlignment.Near);
        }

        private static void DrawText(Graphics g, string s, float px, bool bold, Color color, float x, float y, float w, float h, StringAlignment align)
        {
            // Shrink a little before cutting off, so "App Vol -" and "App Vol +" stay distinct.
            string family = bold ? "Segoe UI Semibold" : "Segoe UI";
            using (var probe = new Font(family, px, FontStyle.Regular, GraphicsUnit.Pixel))
            {
                float need = g.MeasureString(s ?? "", probe, int.MaxValue, StringFormat.GenericTypographic).Width + 2;
                if (need > w) px *= Math.Max(0.78f, w / need);
            }
            using (var font = new Font(family, px, FontStyle.Regular, GraphicsUnit.Pixel))
            using (var brush = new SolidBrush(color))
            using (var sf = new StringFormat(StringFormat.GenericTypographic)
            {
                Alignment = align,
                LineAlignment = StringAlignment.Center,
                Trimming = StringTrimming.EllipsisCharacter,
                FormatFlags = StringFormatFlags.NoWrap
            })
                g.DrawString(s ?? "", font, brush, new RectangleF(x, y, w, h), sf);
        }

        private static GraphicsPath Rounded(RectangleF b, float r)
        {
            float d = r * 2;
            var p = new GraphicsPath();
            p.AddArc(b.X, b.Y, d, d, 180, 90);
            p.AddArc(b.Right - d, b.Y, d, d, 270, 90);
            p.AddArc(b.Right - d, b.Bottom - d, d, d, 0, 90);
            p.AddArc(b.X, b.Bottom - d, d, d, 90, 90);
            p.CloseFigure();
            return p;
        }
    }

    // --- MAIN COMPANION DAEMON ---
    internal class Program
    {
        private const int WH_KEYBOARD_LL = 13;
        private const int WH_MOUSE_LL = 14;
        private const int WM_KEYDOWN = 0x0100;
        private const int WM_KEYUP = 0x0101;
        private const int WM_SYSKEYDOWN = 0x0104;
        private const int WM_SYSKEYUP = 0x0105;
        private const uint LLKHF_INJECTED = 0x00000010;

        private const int VK_F13 = 0x7C;
        private const int VK_F21 = 0x84;
        private const int VK_F22 = 0x85;
        private const int VK_F23 = 0x86;

        private static readonly string[] SLOT_NAMES = {
            "btn0", "btn1", "btn2", "btn3", "btn4", "btn5",
            "knob_ccw", "knob_press", "knob_cw"
        };

        private delegate IntPtr LowLevelKeyboardProc(int nCode, IntPtr wParam, IntPtr lParam);

        [StructLayout(LayoutKind.Sequential)]
        private struct KBDLLHOOKSTRUCT
        {
            public uint vkCode;
            public uint scanCode;
            public uint flags;
            public uint time;
            public IntPtr dwExtraInfo;
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct INPUT
        {
            public uint type;
            public INPUTUNION U;
        }

        [StructLayout(LayoutKind.Explicit)]
        private struct INPUTUNION
        {
            [FieldOffset(0)] public MOUSEINPUT mi;
            [FieldOffset(0)] public KEYBDINPUT ki;
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct MOUSEINPUT
        {
            public int dx; public int dy; public uint mouseData; public uint dwFlags; public uint time; public IntPtr dwExtraInfo;
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct KEYBDINPUT
        {
            public ushort wVk;
            public ushort wScan;
            public uint dwFlags;
            public uint time;
            public IntPtr dwExtraInfo;
        }

        [DllImport("user32.dll", SetLastError = true)]
        private static extern IntPtr SetWindowsHookEx(int idHook, LowLevelKeyboardProc lpfn, IntPtr hMod, uint dwThreadId);
        [DllImport("user32.dll", SetLastError = true)]
        private static extern bool UnhookWindowsHookEx(IntPtr hhk);
        [DllImport("user32.dll")]
        private static extern IntPtr CallNextHookEx(IntPtr hhk, int nCode, IntPtr wParam, IntPtr lParam);
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
        private static extern IntPtr GetModuleHandle(string lpModuleName);
        [DllImport("user32.dll")]
        private static extern short GetAsyncKeyState(int vKey);
        [DllImport("user32.dll")]
        private static extern IntPtr GetForegroundWindow();
        [DllImport("user32.dll")]
        private static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        private static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
        [DllImport("user32.dll", SetLastError = true)]
        private static extern uint SendInput(uint nInputs, INPUT[] pInputs, int cbSize);
        [DllImport("user32.dll")]
        private static extern int GetWindowLong(IntPtr hWnd, int nIndex);
        [DllImport("user32.dll")]
        private static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);
        [DllImport("user32.dll")]
        private static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
        [DllImport("user32.dll")]
        private static extern IntPtr PostMessage(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam);
        [DllImport("user32.dll")]
        private static extern bool DestroyIcon(IntPtr handle);
        [DllImport("user32.dll")]
        private static extern bool SetProcessDPIAware();

        private static readonly JavaScriptSerializer Json = new JavaScriptSerializer { MaxJsonLength = 4 * 1024 * 1024 };
        private static readonly object OutLock = new object();
        private static IntPtr _hookId = IntPtr.Zero;
        private static LowLevelKeyboardProc _hookProc;
        private static HudForm _hud;
        private static LayerOverlay _overlay;
        private static IntPtr _mouseHookId = IntPtr.Zero; // installed only while the overlay is open
        private static LowLevelKeyboardProc _mouseProc;
        private static string _overlaySlot = "";       // "layer:slot" that opened the overlay
        private static string _overlayClosedBy = "";   // "layer:slot" that just closed it
        private static long _overlayClosedTick = 0;
        private static NotifyIcon _tray;
        private static ToolStripMenuItem _menuToggle;
        private static ToolStripMenuItem _menuLayerLabel;

        private static volatile bool _enabled = true;
        private static int _activeLayer = 0;
        private static int _prefixLayer = -1;
        private static long _prefixTick = 0;
        private static readonly Dictionary<int, int> _downLayerByVk = new Dictionary<int, int>();
        private static readonly HashSet<int> _heldVks = new HashSet<int>();

        private static string _lastApp = "";
        private static uint _lastPid = 0;
        private static string _studioUrl = "http://127.0.0.1:11890";

        [STAThread]
        private static void Main(string[] args)
        {
            try { SetProcessDPIAware(); } catch { }
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            if (args.Length > 0 && args[0].StartsWith("http"))
                _studioUrl = args[0];

            // The engine talks UTF-8; the default here is the legacy Windows code page.
            var utf8 = new UTF8Encoding(false);
            Console.SetIn(new StreamReader(Console.OpenStandardInput(), utf8));
            Console.SetOut(new StreamWriter(Console.OpenStandardOutput(), utf8));

            _hud = new HudForm();
            var dummyHandle = _hud.Handle; // force handle creation on UI thread
            SetupOverlay();

            SetupTray();

            _hookProc = HookCallback;
            using (Process curProcess = Process.GetCurrentProcess())
            using (ProcessModule curModule = curProcess.MainModule)
            {
                _hookId = SetWindowsHookEx(WH_KEYBOARD_LL, _hookProc, GetModuleHandle(curModule.ModuleName), 0);
            }

            var focusTimer = new System.Windows.Forms.Timer { Interval = 250 };
            focusTimer.Tick += (s, e) => CheckForegroundApp();
            focusTimer.Start();

            var stdinThread = new Thread(ReadStdinLoop) { IsBackground = true };
            stdinThread.Start();

            Emit(new Dictionary<string, object> {
                { "type", "ready" },
                { "hooked", _hookId != IntPtr.Zero },
                { "enabled", _enabled }
            });
            CheckForegroundApp();

            Application.ApplicationExit += (s, e) =>
            {
                if (_hookId != IntPtr.Zero) UnhookWindowsHookEx(_hookId);
                if (_mouseHookId != IntPtr.Zero) UnhookWindowsHookEx(_mouseHookId);
                if (_tray != null) _tray.Visible = false;
            };

            Application.Run();
        }

        private static void SetupOverlay()
        {
            _overlay = new LayerOverlay();
            var handle = _overlay.Handle;
            _mouseProc = MouseHookCallback;
            _overlay.Dismissed += () =>
            {
                if (_mouseHookId != IntPtr.Zero) UnhookWindowsHookEx(_mouseHookId);
                _mouseHookId = IntPtr.Zero;
            };
        }

        private static void ShowLayerOverlay(string slot, int layer, string name, string source, List<LayerOverlay.Tile> tiles)
        {
            // The press that closes the overlay also runs its own action. When that is the
            // key that opened it, leave it closed so the key works as an on/off toggle.
            bool justClosed = slot == _overlayClosedBy && Environment.TickCount - _overlayClosedTick < 900;
            _overlayClosedBy = "";
            if (justClosed) return;

            _overlaySlot = slot;
            IntPtr hwnd = GetForegroundWindow();
            _overlay.ShowLayer(layer, name, source, tiles, hwnd == IntPtr.Zero ? Screen.PrimaryScreen : Screen.FromHandle(hwnd));
            if (_mouseHookId == IntPtr.Zero)
                _mouseHookId = SetWindowsHookEx(WH_MOUSE_LL, _mouseProc, GetModuleHandle(null), 0);
        }

        private static void DismissOverlay(string slot)
        {
            if (!_overlay.IsOpen) return;
            _overlayClosedBy = slot == _overlaySlot ? slot : "";
            _overlayClosedTick = Environment.TickCount;
            _overlay.Dismiss();
        }

        private static IntPtr MouseHookCallback(int nCode, IntPtr wParam, IntPtr lParam)
        {
            // Button down (left, right, middle, X) or wheel; the knob can be set to scroll.
            int msg = wParam.ToInt32();
            if (nCode >= 0 && (msg == 0x0201 || msg == 0x0204 || msg == 0x0207 || msg == 0x020B || msg == 0x020A || msg == 0x020E))
                DismissOverlay("");
            return CallNextHookEx(_mouseHookId, nCode, wParam, lParam);
        }

        private static void SetupTray()
        {
            var menu = new ContextMenuStrip();
            _menuLayerLabel = new ToolStripMenuItem("Macromation v2 · Layer 1") { Enabled = false };
            var menuOpen = new ToolStripMenuItem("Open Macromation Studio", null, (s, e) => OpenStudio());
            var menuCheat = new ToolStripMenuItem("Show Layer Cheat Sheet", null, (s, e) => Emit(new Dictionary<string, object> { { "type", "request_cheatsheet" }, { "layer", _activeLayer } }));
            _menuToggle = new ToolStripMenuItem("Pause v2 Triggers", null, (s, e) => ToggleEnabled(!_enabled));
            var menuExit = new ToolStripMenuItem("Quit Macromation", null, (s, e) =>
            {
                // Close the app window too, if it is open
                try
                {
                    EventWaitHandle quit;
                    if (EventWaitHandle.TryOpenExisting("Local\\MacromationQuit-" + new Uri(_studioUrl).Port, out quit))
                        using (quit) quit.Set();
                }
                catch { }
                Emit(new Dictionary<string, object> { { "type", "quit" } });
                Application.Exit();
            });

            menu.Items.Add(_menuLayerLabel);
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add(menuOpen);
            menu.Items.Add(menuCheat);
            menu.Items.Add(_menuToggle);
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add(menuExit);

            _tray = new NotifyIcon
            {
                Text = "Macromation v2 — Layer 1",
                Icon = BuildBadgeIcon("1", true),
                ContextMenuStrip = menu,
                Visible = true
            };
            _tray.DoubleClick += (s, e) => OpenStudio();
        }

        private static void OpenStudio()
        {
            try
            {
                // Same folder in a checkout, one folder up in a packaged release
                string dir = AppDomain.CurrentDomain.BaseDirectory;
                foreach (string app in new[] { Path.Combine(dir, "Macromation.exe"), Path.Combine(dir, "..", "Macromation.exe") })
                {
                    if (!File.Exists(app)) continue;
                    Process.Start(new ProcessStartInfo(Path.GetFullPath(app)) { UseShellExecute = false });
                    return;
                }
                Process.Start(new ProcessStartInfo(_studioUrl) { UseShellExecute = true });
            }
            catch { }
        }

        private static void UpdateTrayBadge(int layer, bool enabled)
        {
            _activeLayer = layer;
            string badge = enabled ? (layer + 1).ToString() : "II";
            var old = _tray.Icon;
            _tray.Icon = BuildBadgeIcon(badge, enabled);
            if (old != null) { try { DestroyIcon(old.Handle); old.Dispose(); } catch { } }
            string status = enabled ? ("Layer " + (layer + 1)) : "Paused";
            _tray.Text = "Macromation v2 — " + status;
            _menuLayerLabel.Text = "Macromation v2 · " + status;
            _menuToggle.Text = enabled ? "Pause v2 Triggers" : "Resume v2 Triggers";
        }

        private static Icon BuildBadgeIcon(string text, bool active)
        {
            using (var bmp = new Bitmap(16, 16))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;
                g.Clear(Color.Transparent);
                Color fill = active ? Color.FromArgb(224, 79, 51) : Color.FromArgb(60, 60, 60);
                using (var b = new SolidBrush(fill))
                {
                    g.FillRectangle(b, 1, 1, 14, 14);
                }
                using (var p = new Pen(Color.FromArgb(90, 255, 255, 255), 1f))
                {
                    g.DrawRectangle(p, 1, 1, 13, 13);
                }
                using (var f = new Font("Segoe UI", 8.2f, FontStyle.Bold))
                using (var tb = new SolidBrush(Color.White))
                {
                    var sf = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center };
                    g.DrawString(text, f, tb, new RectangleF(0, 0.5f, 16, 16), sf);
                }
                IntPtr hIcon = bmp.GetHicon();
                return Icon.FromHandle(hIcon);
            }
        }

        private static void ToggleEnabled(bool en)
        {
            _enabled = en;
            UpdateTrayBadge(_activeLayer, _enabled);
            Emit(new Dictionary<string, object> { { "type", "state" }, { "enabled", _enabled }, { "layer", _activeLayer } });
        }

        private static IntPtr HookCallback(int nCode, IntPtr wParam, IntPtr lParam)
        {
            if (nCode >= 0 && _overlay.IsOpen)
            {
                // Smart v2 triggers (F13-F23) are handled below, where their layer is known.
                var any = (KBDLLHOOKSTRUCT)Marshal.PtrToStructure(lParam, typeof(KBDLLHOOKSTRUCT));
                int m = wParam.ToInt32();
                bool trigger = _enabled && any.vkCode >= VK_F13 && any.vkCode <= VK_F23;
                if (!trigger && (m == WM_KEYDOWN || m == WM_SYSKEYDOWN) && (any.flags & LLKHF_INJECTED) == 0)
                    DismissOverlay("");
            }

            if (nCode >= 0 && _enabled)
            {
                var info = (KBDLLHOOKSTRUCT)Marshal.PtrToStructure(lParam, typeof(KBDLLHOOKSTRUCT));
                // Do not intercept synthetic events we injected via SendInput
                if ((info.flags & LLKHF_INJECTED) == 0)
                {
                    int msg = wParam.ToInt32();
                    bool isDown = (msg == WM_KEYDOWN || msg == WM_SYSKEYDOWN);
                    bool isUp = (msg == WM_KEYUP || msg == WM_SYSKEYUP);
                    int vk = (int)info.vkCode;

                    if (vk == VK_F22 || vk == VK_F23)
                    {
                        if (isDown)
                        {
                            _prefixLayer = (vk == VK_F22) ? 1 : 2;
                            _prefixTick = Environment.TickCount;
                        }
                        return new IntPtr(1);
                    }

                    if (vk >= VK_F13 && vk <= VK_F21)
                    {
                        int slotIdx = vk - VK_F13;
                        string slot = SLOT_NAMES[slotIdx];

                        if (isDown)
                        {
                            // Ignore OS auto-repeat while physically held down
                            if (_heldVks.Contains(vk))
                                return new IntPtr(1);
                            _heldVks.Add(vk);

                            int layer = 0;
                            if (_prefixLayer >= 1 && (Environment.TickCount - _prefixTick) < 400)
                            {
                                layer = _prefixLayer;
                                _prefixLayer = -1;
                            }
                            else if (IsModDown(0x11) && IsModDown(0x10) && IsModDown(0x12))
                            {
                                // Backward-compatible Ctrl+Alt+Shift+F13..F21 -> Layer 3
                                layer = 2;
                            }

                            _downLayerByVk[vk] = layer;
                            DismissOverlay(layer + ":" + slot);
                            if (layer != _activeLayer)
                            {
                                _hud.BeginInvoke((Action)(() => UpdateTrayBadge(layer, _enabled)));
                            }

                            Emit(new Dictionary<string, object>
                            {
                                { "type", "trigger" },
                                { "phase", "down" },
                                { "layer", layer },
                                { "slot", slot },
                                { "ts", DateTimeOffset.UtcNow.ToUnixTimeMilliseconds() }
                            });
                        }
                        else if (isUp)
                        {
                            _heldVks.Remove(vk);
                            int layer = _downLayerByVk.ContainsKey(vk) ? _downLayerByVk[vk] : _activeLayer;
                            _downLayerByVk.Remove(vk);

                            Emit(new Dictionary<string, object>
                            {
                                { "type", "trigger" },
                                { "phase", "up" },
                                { "layer", layer },
                                { "slot", slot },
                                { "ts", DateTimeOffset.UtcNow.ToUnixTimeMilliseconds() }
                            });
                        }

                        return new IntPtr(1);
                    }
                }
            }
            return CallNextHookEx(_hookId, nCode, wParam, lParam);
        }

        private static bool IsModDown(int vk)
        {
            return (GetAsyncKeyState(vk) & 0x8000) != 0;
        }

        private static void CheckForegroundApp()
        {
            try
            {
                IntPtr hwnd = GetForegroundWindow();
                if (hwnd == IntPtr.Zero || hwnd == _hud.Handle) return;
                uint pid;
                GetWindowThreadProcessId(hwnd, out pid);
                if (pid == 0) return;

                string app = "";
                try { app = Process.GetProcessById((int)pid).ProcessName; } catch { return; }
                if (string.IsNullOrEmpty(app)) return;

                var sb = new StringBuilder(256);
                GetWindowText(hwnd, sb, 256);
                string title = sb.ToString();

                if (!string.Equals(app, _lastApp, StringComparison.OrdinalIgnoreCase) || pid != _lastPid)
                {
                    _lastApp = app;
                    _lastPid = pid;
                    Emit(new Dictionary<string, object>
                    {
                        { "type", "focus" },
                        { "app", app },
                        { "pid", pid },
                        { "title", title }
                    });
                }
            }
            catch { }
        }

        private static void ReadStdinLoop()
        {
            string line;
            while ((line = Console.In.ReadLine()) != null)
            {
                line = line.Trim();
                if (line.Length == 0) continue;
                try
                {
                    var cmd = Json.Deserialize<Dictionary<string, object>>(line);
                    HandleCommand(cmd);
                }
                catch (Exception ex)
                {
                    Emit(new Dictionary<string, object> { { "type", "error" }, { "error", ex.Message } });
                }
            }
            // Parent server closed stdin -> exit cleanly
            try { _hud.BeginInvoke((Action)(() => Application.Exit())); } catch { Environment.Exit(0); }
        }

        private static void HandleCommand(Dictionary<string, object> req)
        {
            string cmd = req.ContainsKey("cmd") ? Convert.ToString(req["cmd"]) : "";
            string reqId = req.ContainsKey("reqId") ? Convert.ToString(req["reqId"]) : null;

            if (cmd == "hud")
            {
                string title = req.ContainsKey("title") ? Convert.ToString(req["title"]) : "";
                string subtitle = req.ContainsKey("subtitle") ? Convert.ToString(req["subtitle"]) : "";
                int bar = req.ContainsKey("bar") && req["bar"] != null ? Convert.ToInt32(req["bar"]) : -1;
                int dur = req.ContainsKey("durationMs") ? Convert.ToInt32(req["durationMs"]) : 1500;
                List<string> grid = null;
                if (req.ContainsKey("grid") && req["grid"] is ArrayList)
                {
                    grid = new List<string>();
                    foreach (var item in (ArrayList)req["grid"]) grid.Add(Convert.ToString(item));
                }
                _hud.BeginInvoke((Action)(() => _hud.ShowToast(title, subtitle, bar, grid, dur)));
                Reply(reqId, new Dictionary<string, object> { { "ok", true } });
            }
            else if (cmd == "layer_overlay")
            {
                var tiles = new List<LayerOverlay.Tile>();
                foreach (Dictionary<string, object> k in (ArrayList)req["keys"])
                {
                    var tile = new LayerOverlay.Tile { Label = Convert.ToString(k["label"]) };
                    foreach (var l in (ArrayList)k["lines"]) tile.Lines.Add(Convert.ToString(l));
                    tiles.Add(tile);
                }
                string slot = Convert.ToString(req["slot"]), name = Convert.ToString(req["name"]), source = Convert.ToString(req["source"]);
                int layer = Convert.ToInt32(req["layer"]);
                _hud.BeginInvoke((Action)(() => ShowLayerOverlay(slot, layer, name, source, tiles)));
                Reply(reqId, new Dictionary<string, object> { { "ok", true } });
            }
            else if (cmd == "set_enabled")
            {
                bool en = Convert.ToBoolean(req["enabled"]);
                _hud.BeginInvoke((Action)(() => ToggleEnabled(en)));
                Reply(reqId, new Dictionary<string, object> { { "ok", true }, { "enabled", en } });
            }
            else if (cmd == "audio_list")
            {
                var sessions = ListAudioSessions();
                Reply(reqId, new Dictionary<string, object> { { "ok", true }, { "sessions", sessions } });
            }
            else if (cmd == "audio")
            {
                string target = req.ContainsKey("target") ? Convert.ToString(req["target"]) : "focused";
                string op = req.ContainsKey("op") ? Convert.ToString(req["op"]) : "delta";
                float val = req.ContainsKey("value") ? Convert.ToSingle(req["value"]) : 0.05f;
                var res = ControlAudio(target, op, val);
                Reply(reqId, res);
            }
            else if (cmd == "snippet")
            {
                string text = req.ContainsKey("text") ? Convert.ToString(req["text"]) : "";
                bool pressEnter = req.ContainsKey("enter") && Convert.ToBoolean(req["enter"]);
                _hud.BeginInvoke((Action)(() => PasteSnippet(text, pressEnter)));
                Reply(reqId, new Dictionary<string, object> { { "ok", true } });
            }
            else if (cmd == "macro")
            {
                var steps = req.ContainsKey("steps") ? req["steps"] as ArrayList : null;
                ThreadPool.QueueUserWorkItem(_ => RunMacroSteps(steps));
                Reply(reqId, new Dictionary<string, object> { { "ok", true } });
            }
            else if (cmd == "window")
            {
                string op = req.ContainsKey("op") ? Convert.ToString(req["op"]) : "topmost";
                var res = ControlWindow(op);
                Reply(reqId, res);
            }
            else if (cmd == "quit")
            {
                _hud.BeginInvoke((Action)(() => Application.Exit()));
            }
        }

        // --- AUDIO ENGINE ---
        private static List<Dictionary<string, object>> ListAudioSessions()
        {
            var list = new List<Dictionary<string, object>>();
            try
            {
                var enumerator = (IMMDeviceEnumerator)(new MMDeviceEnumeratorComObject());
                IMMDevice dev;
                enumerator.GetDefaultAudioEndpoint(0, 1, out dev);
                Guid iidMgr = typeof(IAudioSessionManager2).GUID;
                object obj;
                dev.Activate(ref iidMgr, 23, IntPtr.Zero, out obj);
                var mgr = (IAudioSessionManager2)obj;
                IAudioSessionEnumerator se;
                mgr.GetSessionEnumerator(out se);
                int count; se.GetCount(out count);
                var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                for (int i = 0; i < count; i++)
                {
                    IAudioSessionControl2 ctl;
                    se.GetSession(i, out ctl);
                    uint pid; ctl.GetProcessId(out pid);
                    if (pid == 0) continue;
                    string pname;
                    try { pname = Process.GetProcessById((int)pid).ProcessName; } catch { continue; }
                    if (!seen.Add(pname)) continue;
                    var vol = (ISimpleAudioVolume)ctl;
                    float lvl; vol.GetMasterVolume(out lvl);
                    bool mute; vol.GetMute(out mute);
                    list.Add(new Dictionary<string, object>
                    {
                        { "app", pname },
                        { "pid", pid },
                        { "volume", (int)Math.Round(lvl * 100) },
                        { "muted", mute }
                    });
                }
            }
            catch { }
            return list;
        }

        private static Dictionary<string, object> ControlAudio(string target, string op, float val)
        {
            try
            {
                var enumerator = (IMMDeviceEnumerator)(new MMDeviceEnumeratorComObject());
                IMMDevice dev;
                enumerator.GetDefaultAudioEndpoint(0, 1, out dev);
                Guid ctx = Guid.Empty;

                if (string.Equals(target, "master", StringComparison.OrdinalIgnoreCase))
                {
                    Guid iidEp = typeof(IAudioEndpointVolume).GUID;
                    object obj;
                    dev.Activate(ref iidEp, 23, IntPtr.Zero, out obj);
                    var ep = (IAudioEndpointVolume)obj;
                    float cur; ep.GetMasterVolumeLevelScalar(out cur);
                    bool mute; ep.GetMute(out mute);
                    if (op == "mute")
                    {
                        mute = !mute;
                        ep.SetMute(mute, ref ctx);
                    }
                    else if (op == "set")
                    {
                        cur = Clamp01(val);
                        ep.SetMasterVolumeLevelScalar(cur, ref ctx);
                    }
                    else
                    {
                        cur = Clamp01(cur + val);
                        ep.SetMasterVolumeLevelScalar(cur, ref ctx);
                        if (mute && val > 0) { mute = false; ep.SetMute(false, ref ctx); }
                    }
                    int pct = (int)Math.Round(cur * 100);
                    return new Dictionary<string, object> { { "ok", true }, { "label", "Master" }, { "volume", pct }, { "muted", mute } };
                }

                string appQuery = target;
                uint targetPid = 0;
                if (string.Equals(target, "focused", StringComparison.OrdinalIgnoreCase))
                {
                    IntPtr hwnd = GetForegroundWindow();
                    GetWindowThreadProcessId(hwnd, out targetPid);
                    appQuery = _lastApp;
                }
                else
                {
                    appQuery = appQuery.Replace(".exe", "").Trim();
                }

                Guid iidMgr = typeof(IAudioSessionManager2).GUID;
                object mgrObj;
                dev.Activate(ref iidMgr, 23, IntPtr.Zero, out mgrObj);
                var mgr = (IAudioSessionManager2)mgrObj;
                IAudioSessionEnumerator se;
                mgr.GetSessionEnumerator(out se);
                int count; se.GetCount(out count);

                int matched = 0;
                float finalLvl = 0f;
                bool finalMute = false;
                string matchedName = appQuery;

                for (int i = 0; i < count; i++)
                {
                    IAudioSessionControl2 ctl;
                    se.GetSession(i, out ctl);
                    uint pid; ctl.GetProcessId(out pid);
                    if (pid == 0) continue;
                    string pname = "";
                    try { pname = Process.GetProcessById((int)pid).ProcessName; } catch { continue; }

                    bool isMatch = (targetPid != 0 && pid == targetPid) ||
                                   (!string.IsNullOrEmpty(appQuery) && pname.IndexOf(appQuery, StringComparison.OrdinalIgnoreCase) >= 0);
                    if (!isMatch) continue;

                    var vol = (ISimpleAudioVolume)ctl;
                    float cur; vol.GetMasterVolume(out cur);
                    bool mute; vol.GetMute(out mute);

                    if (op == "mute")
                    {
                        mute = !mute;
                        vol.SetMute(mute, ref ctx);
                    }
                    else if (op == "set")
                    {
                        cur = Clamp01(val);
                        vol.SetMasterVolume(cur, ref ctx);
                    }
                    else
                    {
                        cur = Clamp01(cur + val);
                        vol.SetMasterVolume(cur, ref ctx);
                        if (mute && val > 0) { mute = false; vol.SetMute(false, ref ctx); }
                    }
                    matched++;
                    finalLvl = cur;
                    finalMute = mute;
                    matchedName = pname;
                }

                if (matched == 0)
                {
                    return new Dictionary<string, object> { { "ok", false }, { "error", "Audio session '" + appQuery + "' belum aktif." } };
                }

                return new Dictionary<string, object>
                {
                    { "ok", true },
                    { "label", matchedName },
                    { "volume", (int)Math.Round(finalLvl * 100) },
                    { "muted", finalMute }
                };
            }
            catch (Exception ex)
            {
                return new Dictionary<string, object> { { "ok", false }, { "error", ex.Message } };
            }
        }

        private static float Clamp01(float v) { return v < 0f ? 0f : (v > 1f ? 1f : v); }

        // --- SNIPPET PASTE (CLIPBOARD PRESERVED) ---
        private static void PasteSnippet(string text, bool pressEnter)
        {
            if (string.IsNullOrEmpty(text)) return;
            IDataObject backup = null;
            try { backup = Clipboard.GetDataObject(); } catch { }

            try
            {
                Clipboard.SetText(text);
                ThreadPool.QueueUserWorkItem(_ =>
                {
                    Thread.Sleep(25);
                    SendChord(new List<ushort> { 0x11 }, 0x56); // Ctrl + V
                    if (pressEnter)
                    {
                        Thread.Sleep(35);
                        SendChord(null, 0x0D); // Enter
                    }
                    Thread.Sleep(160);
                    if (backup != null)
                    {
                        _hud.BeginInvoke((Action)(() =>
                        {
                            try { Clipboard.SetDataObject(backup, true); } catch { }
                        }));
                    }
                });
            }
            catch { }
        }

        // --- MACRO & SENDINPUT ENGINE ---
        private static void RunMacroSteps(ArrayList steps)
        {
            if (steps == null) return;
            foreach (var raw in steps)
            {
                var step = raw as Dictionary<string, object>;
                if (step == null) continue;
                string stype = step.ContainsKey("type") ? Convert.ToString(step["type"]) : "chord";

                if (stype == "delay")
                {
                    int ms = step.ContainsKey("ms") ? Convert.ToInt32(step["ms"]) : 50;
                    Thread.Sleep(Math.Max(1, Math.Min(15000, ms)));
                }
                else if (stype == "text")
                {
                    string t = step.ContainsKey("text") ? Convert.ToString(step["text"]) : "";
                    SendUnicodeText(t);
                    Thread.Sleep(12);
                }
                else
                {
                    var mods = new List<ushort>();
                    if (step.ContainsKey("modifiers") && step["modifiers"] is ArrayList)
                    {
                        foreach (var m in (ArrayList)step["modifiers"])
                        {
                            ushort mvk = ModNameToVk(Convert.ToString(m));
                            if (mvk != 0) mods.Add(mvk);
                        }
                    }
                    string k = step.ContainsKey("key") ? Convert.ToString(step["key"]) : "";
                    ushort vk = KeyNameToVk(k);
                    SendChord(mods, vk);
                    Thread.Sleep(18);
                }
            }
        }

        private static void SendChord(List<ushort> mods, ushort vk)
        {
            var inputs = new List<INPUT>();
            if (mods != null)
            {
                foreach (var m in mods) inputs.Add(MakeVkInput(m, false));
            }
            if (vk != 0)
            {
                inputs.Add(MakeVkInput(vk, false));
                inputs.Add(MakeVkInput(vk, true));
            }
            if (mods != null)
            {
                for (int i = mods.Count - 1; i >= 0; i--) inputs.Add(MakeVkInput(mods[i], true));
            }
            if (inputs.Count > 0)
            {
                var arr = inputs.ToArray();
                SendInput((uint)arr.Length, arr, Marshal.SizeOf(typeof(INPUT)));
            }
        }

        private static void SendUnicodeText(string text)
        {
            if (string.IsNullOrEmpty(text)) return;
            var inputs = new List<INPUT>(text.Length * 2);
            foreach (char ch in text)
            {
                if (ch == '\r') continue;
                if (ch == '\n')
                {
                    inputs.Add(MakeVkInput(0x0D, false));
                    inputs.Add(MakeVkInput(0x0D, true));
                    continue;
                }
                inputs.Add(new INPUT { type = 1, U = new INPUTUNION { ki = new KEYBDINPUT { wVk = 0, wScan = ch, dwFlags = 0x0004 } } });
                inputs.Add(new INPUT { type = 1, U = new INPUTUNION { ki = new KEYBDINPUT { wVk = 0, wScan = ch, dwFlags = 0x0004 | 0x0002 } } });
            }
            if (inputs.Count > 0)
            {
                var arr = inputs.ToArray();
                SendInput((uint)arr.Length, arr, Marshal.SizeOf(typeof(INPUT)));
            }
        }

        private static INPUT MakeVkInput(ushort vk, bool up)
        {
            uint flags = up ? 0x0002u : 0u;
            // Extended keys (Win, Arrows, Nav, RAlt, RCtrl)
            if (vk == 0x5B || vk == 0x5C || vk == 0xA3 || vk == 0xA5 || (vk >= 0x21 && vk <= 0x2E))
                flags |= 0x0001u;
            return new INPUT
            {
                type = 1,
                U = new INPUTUNION { ki = new KEYBDINPUT { wVk = vk, wScan = 0, dwFlags = flags } }
            };
        }

        // --- WINDOW MANAGEMENT ---
        private static Dictionary<string, object> ControlWindow(string op)
        {
            IntPtr hwnd = GetForegroundWindow();
            if (hwnd == IntPtr.Zero || hwnd == _hud.Handle)
                return new Dictionary<string, object> { { "ok", false }, { "error", "No active window" } };

            if (op == "topmost")
            {
                int ex = GetWindowLong(hwnd, -20);
                bool isTop = (ex & 0x00000008) != 0;
                SetWindowPos(hwnd, new IntPtr(isTop ? -2 : -1), 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0010);
                return new Dictionary<string, object> { { "ok", true }, { "pinned", !isTop }, { "label", !isTop ? "Pinned On Top" : "Unpinned" } };
            }
            if (op == "minimize") { ShowWindow(hwnd, 6); return new Dictionary<string, object> { { "ok", true }, { "label", "Minimized" } }; }
            if (op == "maximize") { ShowWindow(hwnd, 3); return new Dictionary<string, object> { { "ok", true }, { "label", "Maximized" } }; }
            if (op == "restore")  { ShowWindow(hwnd, 9); return new Dictionary<string, object> { { "ok", true }, { "label", "Restored" } }; }
            if (op == "close")    { PostMessage(hwnd, 0x0010, IntPtr.Zero, IntPtr.Zero); return new Dictionary<string, object> { { "ok", true }, { "label", "Closed Window" } }; }
            if (op == "snap_left")  { SendChord(new List<ushort> { 0x5B }, 0x25); return new Dictionary<string, object> { { "ok", true }, { "label", "Snap Left" } }; }
            if (op == "snap_right") { SendChord(new List<ushort> { 0x5B }, 0x27); return new Dictionary<string, object> { { "ok", true }, { "label", "Snap Right" } }; }
            if (op == "desktop_left")  { SendChord(new List<ushort> { 0x11, 0x5B }, 0x25); return new Dictionary<string, object> { { "ok", true }, { "label", "Desktop ←" } }; }
            if (op == "desktop_right") { SendChord(new List<ushort> { 0x11, 0x5B }, 0x27); return new Dictionary<string, object> { { "ok", true }, { "label", "Desktop →" } }; }

            return new Dictionary<string, object> { { "ok", false }, { "error", "Unknown window op" } };
        }

        private static ushort ModNameToVk(string m)
        {
            if (string.IsNullOrEmpty(m)) return 0;
            switch (m.ToLowerInvariant())
            {
                case "ctrl": return 0xA2;
                case "shift": return 0xA0;
                case "alt": return 0xA4;
                case "win": return 0x5B;
                case "rctrl": return 0xA3;
                case "rshift": return 0xA1;
                case "ralt": return 0xA5;
                case "rwin": return 0x5C;
                default: return 0;
            }
        }

        private static ushort KeyNameToVk(string k)
        {
            if (string.IsNullOrEmpty(k)) return 0;
            k = k.ToLowerInvariant();
            if (k.Length == 1 && k[0] >= 'a' && k[0] <= 'z') return (ushort)('A' + (k[0] - 'a'));
            if (k.Length == 1 && k[0] >= '0' && k[0] <= '9') return (ushort)('0' + (k[0] - '0'));
            if (k.StartsWith("f"))
            {
                int fn;
                if (int.TryParse(k.Substring(1), out fn) && fn >= 1 && fn <= 24) return (ushort)(0x70 + fn - 1);
            }
            if (k.StartsWith("numpad") && k.Length == 7 && k[6] >= '0' && k[6] <= '9')
                return (ushort)(0x60 + (k[6] - '0'));

            switch (k)
            {
                case "enter": case "numpadenter": return 0x0D;
                case "escape": return 0x1B;
                case "backspace": return 0x08;
                case "tab": return 0x09;
                case "space": return 0x20;
                case "capslock": return 0x14;
                case "printscreen": return 0x2C;
                case "scrolllock": return 0x91;
                case "pause": return 0x13;
                case "insert": return 0x2D;
                case "home": return 0x24;
                case "pageup": return 0x21;
                case "delete": return 0x2E;
                case "end": return 0x23;
                case "pagedown": return 0x22;
                case "left": return 0x25;
                case "up": return 0x26;
                case "right": return 0x27;
                case "down": return 0x28;
                case "minus": return 0xBD;
                case "equal": return 0xBB;
                case "leftbracket": return 0xDB;
                case "rightbracket": return 0xDD;
                case "backslash": return 0xDC;
                case "semicolon": return 0xBA;
                case "quote": return 0xDE;
                case "grave": return 0xC0;
                case "comma": return 0xBC;
                case "dot": return 0xBE;
                case "slash": return 0xBF;
                case "numlock": return 0x90;
                case "numpadslash": return 0x6F;
                case "numpadasterisk": return 0x6A;
                case "numpadminus": return 0x6D;
                case "numpadplus": return 0x6B;
                case "numpaddot": return 0x6E;
                case "application": return 0x5D;
                default: return 0;
            }
        }

        private static void Reply(string reqId, Dictionary<string, object> payload)
        {
            if (string.IsNullOrEmpty(reqId)) return;
            payload["type"] = "reply";
            payload["reqId"] = reqId;
            Emit(payload);
        }

        private static void Emit(Dictionary<string, object> obj)
        {
            string line = Json.Serialize(obj);
            lock (OutLock)
            {
                Console.Out.WriteLine(line);
                Console.Out.Flush();
            }
        }
    }
}
