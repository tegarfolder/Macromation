// Macromation.exe: the desktop window (WebView2) around the local engine (server.mjs).
//   Macromation.exe               open the window, starting the engine if needed
//   Macromation.exe --background  start only the engine and tray icon, then exit
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Macromation")]
[assembly: AssemblyProduct("Macromation")]
[assembly: AssemblyVersion("2.1.0.0")]

namespace Macromation
{
    internal static class Program
    {
        internal static readonly string BaseDir = AppDomain.CurrentDomain.BaseDirectory;
        // Packaged releases keep everything except this exe in .\app
        internal static readonly string AppDir =
            File.Exists(Path.Combine(BaseDir, "app", "server.mjs")) ? Path.Combine(BaseDir, "app") : BaseDir;
        internal static readonly string VendorDir = Path.Combine(AppDir, "vendor", "webview2");
        internal static readonly int Port = ReadPort();
        internal static readonly string Url = "http://127.0.0.1:" + Port;

        [DllImport("user32.dll")] private static extern bool AllowSetForegroundWindow(int pid);

        [STAThread]
        private static void Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            if (Array.IndexOf(args, "--background") >= 0 || Array.IndexOf(args, "--silent") >= 0)
            {
                string err = Engine.Ensure();
                if (err != null) MessageBox.Show(err, "Macromation", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return;
            }

            bool first;
            using (var mutex = new Mutex(true, "Local\\MacromationWindow-" + Port, out first))
            using (var show = new EventWaitHandle(false, EventResetMode.AutoReset, "Local\\MacromationShow-" + Port))
            using (var quit = new EventWaitHandle(false, EventResetMode.AutoReset, "Local\\MacromationQuit-" + Port))
            {
                if (!first)
                {
                    AllowSetForegroundWindow(-1);
                    show.Set();
                    return;
                }
                AppDomain.CurrentDomain.AssemblyResolve += (s, e) =>
                {
                    string dll = Path.Combine(VendorDir, new AssemblyName(e.Name).Name + ".dll");
                    return File.Exists(dll) ? Assembly.LoadFrom(dll) : null;
                };
                RunWindow(show, quit);
                GC.KeepAlive(mutex);
            }
        }

        // Separate method so WebView2 types load only after AssemblyResolve is registered.
        [MethodImpl(MethodImplOptions.NoInlining)]
        private static void RunWindow(EventWaitHandle show, EventWaitHandle quit)
        {
            Application.Run(new StudioForm(show, quit));
        }

        private static int ReadPort()
        {
            int p;
            return int.TryParse(Environment.GetEnvironmentVariable("PORT"), out p) && p > 0 ? p : 11890;
        }
    }

    internal static class Engine
    {
        internal static bool IsUp()
        {
            try
            {
                using (var tcp = new TcpClient())
                {
                    var ar = tcp.BeginConnect("127.0.0.1", Program.Port, null, null);
                    if (!ar.AsyncWaitHandle.WaitOne(250)) return false;
                    tcp.EndConnect(ar);
                    return true;
                }
            }
            catch { return false; }
        }

        // Returns null when the engine is reachable, otherwise a message for the user.
        internal static string Ensure()
        {
            if (IsUp()) return null;
            string bundled = Path.Combine(Program.AppDir, "node.exe");
            Process proc;
            try
            {
                proc = Process.Start(new ProcessStartInfo
                {
                    FileName = File.Exists(bundled) ? bundled : "node",
                    Arguments = "\"" + Path.Combine(Program.AppDir, "server.mjs") + "\"",
                    WorkingDirectory = Program.AppDir,
                    CreateNoWindow = true,
                    UseShellExecute = false
                });
            }
            catch (Exception ex)
            {
                return "Could not start the Macromation engine. Is Node.js installed?\n\n" + ex.Message;
            }
            for (int i = 0; i < 100; i++)
            {
                if (IsUp()) return null;
                if (proc.HasExited) break;
                Thread.Sleep(100);
            }
            return IsUp() ? null : "The Macromation engine did not start.";
        }

        internal static string Request(string method, string path)
        {
            var req = (HttpWebRequest)WebRequest.Create(Program.Url + path);
            req.Method = method;
            req.Proxy = null;
            req.Timeout = 5000;
            if (method == "POST") req.ContentLength = 0;
            using (var res = req.GetResponse())
            using (var r = new StreamReader(res.GetResponseStream()))
                return r.ReadToEnd();
        }
    }

    internal class StudioForm : Form
    {
        private const int WM_DPICHANGED = 0x02E0;
        private static readonly string DataDir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            Program.Port == 11890 ? "Macromation" : "Macromation-" + Program.Port);
        private static readonly string ThemeFile = Path.Combine(DataDir, "theme.txt");
        private static readonly string BoundsFile = Path.Combine(DataDir, "window.txt");

        [StructLayout(LayoutKind.Sequential)]
        private struct RECT { public int Left, Top, Right, Bottom; }

        [DllImport("dwmapi.dll")] private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int value, int size);
        [DllImport("user32.dll")] private static extern uint GetDpiForWindow(IntPtr hwnd);
        [DllImport("user32.dll")] private static extern bool SetForegroundWindow(IntPtr hwnd);

        private readonly WebView2 _web = new WebView2();
        private readonly RegisteredWaitHandle _showWait, _quitWait;
        private bool _exiting;

        public StudioForm(EventWaitHandle show, EventWaitHandle quit)
        {
            Text = "Macromation";
            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }
            AutoScaleMode = AutoScaleMode.None;
            _web.Dock = DockStyle.Fill;
            Controls.Add(_web);
            bool dark = false;
            try { dark = File.Exists(ThemeFile) && File.ReadAllText(ThemeFile) == "dark"; } catch { }

            var h = Handle; // create now so DPI is known and BeginInvoke works
            ApplyTheme(dark);
            double scale = 1;
            try { scale = GetDpiForWindow(h) / 96.0; } catch { }
            MinimumSize = new Size((int)(380 * scale), (int)(420 * scale));
            ClientSize = new Size((int)(735 * scale), (int)(480 * scale));
            StartPosition = FormStartPosition.CenterScreen;
            LoadBounds();

            _showWait = ThreadPool.RegisterWaitForSingleObject(show, (s, t) => Post(ShowStudio), null, -1, false);
            _quitWait = ThreadPool.RegisterWaitForSingleObject(quit, (s, t) => Post(ExitNow), null, -1, false);
            Load += (s, e) => Start();
        }

        private void Post(Action a)
        {
            try { BeginInvoke(a); } catch (InvalidOperationException) { }
        }

        // Match the window frame to the page (title bar colour needs Windows 11, ignored elsewhere).
        private void ApplyTheme(bool dark)
        {
            var canvas = dark ? Color.FromArgb(0x0E, 0x0E, 0x0D) : Color.FromArgb(0xEA, 0xEA, 0xE6);
            BackColor = canvas;
            _web.DefaultBackgroundColor = canvas;
            int darkFrame = dark ? 1 : 0;
            int caption = ColorTranslator.ToWin32(canvas);
            try
            {
                DwmSetWindowAttribute(Handle, 20, ref darkFrame, 4);
                DwmSetWindowAttribute(Handle, 35, ref caption, 4);
            }
            catch { }
        }

        private void OnWebMessage(object sender, CoreWebView2WebMessageReceivedEventArgs e)
        {
            string msg;
            try { msg = e.TryGetWebMessageAsString(); } catch (ArgumentException) { return; }
            if (msg != "theme:dark" && msg != "theme:light") return;
            ApplyTheme(msg == "theme:dark");
            try
            {
                Directory.CreateDirectory(DataDir);
                File.WriteAllText(ThemeFile, msg.Substring(6));
            }
            catch { }
        }

        protected override void WndProc(ref Message m)
        {
            base.WndProc(ref m);
            if (m.Msg == WM_DPICHANGED)
            {
                var r = (RECT)Marshal.PtrToStructure(m.LParam, typeof(RECT));
                Bounds = Rectangle.FromLTRB(r.Left, r.Top, r.Right, r.Bottom);
            }
        }

        private async void Start()
        {
            string err = await Task.Run((Func<string>)Engine.Ensure);
            if (err != null)
            {
                MessageBox.Show(this, err, "Macromation", MessageBoxButtons.OK, MessageBoxIcon.Error);
                ExitNow();
                return;
            }
            try
            {
                CoreWebView2Environment.SetLoaderDllFolderPath(Program.VendorDir);
                var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(DataDir, "WebView2"));
                await _web.EnsureCoreWebView2Async(env);
            }
            catch (Exception ex)
            {
                if (_exiting) return;
                string why = ex is WebView2RuntimeNotFoundException
                    ? "The app window needs the Microsoft Edge WebView2 Runtime."
                    : "The app window could not start.\n\n" + ex.Message;
                MessageBox.Show(this, why + "\n\nOpening in your browser instead.",
                    "Macromation", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                OpenExternal(Program.Url);
                ExitNow();
                return;
            }

            var core = _web.CoreWebView2;
            var set = core.Settings;
            set.AreDefaultContextMenusEnabled = false;
            set.AreBrowserAcceleratorKeysEnabled = false;
            set.AreDevToolsEnabled = false;
            set.IsStatusBarEnabled = false;
            set.IsZoomControlEnabled = false;
            set.IsPinchZoomEnabled = false;
            set.IsSwipeNavigationEnabled = false;
            set.IsGeneralAutofillEnabled = false;
            set.IsPasswordAutosaveEnabled = false;

            core.NewWindowRequested += (s, e) => { e.Handled = true; OpenExternal(e.Uri); };
            core.NavigationStarting += (s, e) =>
            {
                if (e.Uri.StartsWith(Program.Url + "/", StringComparison.OrdinalIgnoreCase)) return;
                e.Cancel = true;
                OpenExternal(e.Uri);
            };
            core.WebMessageReceived += OnWebMessage;
            core.DownloadStarting += OnDownload;
            core.Navigate(Program.Url + "/");
        }

        // Export: use a normal Windows save dialog instead of the browser download bar.
        private void OnDownload(object sender, CoreWebView2DownloadStartingEventArgs e)
        {
            e.Handled = true;
            var deferral = e.GetDeferral();
            Post(() =>
            {
                using (deferral)
                using (var dlg = new SaveFileDialog())
                {
                    dlg.FileName = Path.GetFileName(e.ResultFilePath);
                    dlg.Filter = "Macromation profile (*.json)|*.json|All files (*.*)|*.*";
                    if (dlg.ShowDialog(this) == DialogResult.OK) e.ResultFilePath = dlg.FileName;
                    else e.Cancel = true;
                }
            });
        }

        private static void OpenExternal(string uri)
        {
            if (!uri.StartsWith("http://") && !uri.StartsWith("https://")) return;
            try { Process.Start(new ProcessStartInfo(uri) { UseShellExecute = true }); } catch { }
        }

        private async void ShowStudio()
        {
            if (_exiting) return;
            Show();
            if (WindowState == FormWindowState.Minimized) WindowState = FormWindowState.Normal;
            Activate();
            SetForegroundWindow(Handle);
            if (_web.CoreWebView2 == null) return;
            try { _web.CoreWebView2.Resume(); } catch { }
            if (!Engine.IsUp())
            {
                await Task.Run((Func<string>)Engine.Ensure);
                if (!_exiting) _web.CoreWebView2.Reload();
            }
        }

        private void ExitNow()
        {
            _exiting = true;
            Close();
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            SaveBounds();
            if (!_exiting && e.CloseReason == CloseReason.UserClosing)
            {
                // Hide at once; the engine may take a moment to answer.
                e.Cancel = true;
                Hide();
                FinishClose();
                return;
            }
            _exiting = true;
            _showWait.Unregister(null);
            _quitWait.Unregister(null);
            base.OnFormClosing(e);
        }

        private async void FinishClose()
        {
            bool exit = await Task.Run(() =>
            {
                try
                {
                    if (!Engine.Request("GET", "/api/app/settings").Contains("\"closeToTray\":false")) return false;
                    Engine.Request("POST", "/api/app/quit");
                    return true;
                }
                catch { return !Engine.IsUp(); }
            });
            if (exit) ExitNow();
            else Suspend();
        }

        // Frees CPU and most memory while the window is hidden; unsaved edits stay in the page.
        private async void Suspend()
        {
            try { if (!Visible && _web.CoreWebView2 != null) await _web.CoreWebView2.TrySuspendAsync(); } catch { }
        }

        private void SaveBounds()
        {
            try
            {
                var b = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
                Directory.CreateDirectory(DataDir);
                File.WriteAllText(BoundsFile, b.X + "," + b.Y + "," + b.Width + "," + b.Height);
            }
            catch { }
        }

        private void LoadBounds()
        {
            try
            {
                if (!File.Exists(BoundsFile)) return;
                var p = Array.ConvertAll(File.ReadAllText(BoundsFile).Split(','), int.Parse);
                var b = new Rectangle(p[0], p[1], p[2], p[3]);
                foreach (var scr in Screen.AllScreens)
                {
                    var hit = Rectangle.Intersect(scr.WorkingArea, b);
                    if (hit.Width < 120 || hit.Height < 80) continue;
                    StartPosition = FormStartPosition.Manual;
                    Bounds = b;
                    return;
                }
            }
            catch { }
        }
    }
}
