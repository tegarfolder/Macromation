# Macromation v2 — Standalone Portable Release Builder
# Menghasilkan folder & file ZIP siap rilis (dist\Macromation-v2-win64.zip)
# User penerima TIDAK perlu install Node.js atau compiler apapun.

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

$csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (-not (Test-Path $csc)) { throw "csc.exe tidak ditemukan." }

Write-Host "[1/5] Compiling native binaries..." -ForegroundColor Cyan
& $csc /nologo /optimize+ /target:exe /r:System.Web.Extensions.dll /out:"hid-bridge.exe" "hid-bridge.cs"
& $csc /nologo /optimize+ /target:winexe /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:System.Web.Extensions.dll /out:"companion-daemon.exe" "companion-daemon.cs"

$distRoot = Join-Path $root "dist"
$appDir   = Join-Path $distRoot "Macromation"
$binDir   = Join-Path $appDir "app"

if (Test-Path $appDir) { Remove-Item -Recurse -Force $appDir }
New-Item -ItemType Directory -Force -Path $binDir | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $binDir "profiles") | Out-Null

Write-Host "[2/5] Copying application assets & offline TikTok Sans fonts..." -ForegroundColor Cyan
Copy-Item "hid-bridge.exe" $binDir
Copy-Item "companion-daemon.exe" $binDir
Copy-Item "server.mjs" $binDir
Copy-Item -Recurse "lib" (Join-Path $binDir "lib")
Copy-Item -Recurse "public" (Join-Path $binDir "public")
Copy-Item "profiles\default.json" (Join-Path $binDir "profiles\default.json")

Write-Host "[3/5] Bundling portable Node.js runtime..." -ForegroundColor Cyan
$nodePath = (Get-Command node).Source
Copy-Item $nodePath (Join-Path $binDir "node.exe")

Write-Host "[4/5] Compiling native Windows launcher (Macromation.exe)..." -ForegroundColor Cyan
$launcherSrc = @'
using System;
using System.Diagnostics;
using System.IO;
using System.Net.Sockets;
using System.Threading;

internal static class Launcher
{
    [STAThread]
    private static void Main(string[] args)
    {
        bool silent = args.Length > 0 && (args[0] == "--silent" || args[0] == "/silent");
        string baseDir = AppDomain.CurrentDomain.BaseDirectory;
        string appDir = Path.Combine(baseDir, "app");
        string nodeExe = Path.Combine(appDir, "node.exe");
        string serverJs = Path.Combine(appDir, "server.mjs");

        if (!IsPortOpen(11890))
        {
            var psi = new ProcessStartInfo
            {
                FileName = nodeExe,
                Arguments = "\"" + serverJs + "\"",
                WorkingDirectory = appDir,
                CreateNoWindow = true,
                UseShellExecute = false,
                WindowStyle = ProcessWindowStyle.Hidden
            };
            Process.Start(psi);
            for (int i = 0; i < 25; i++)
            {
                if (IsPortOpen(11890)) break;
                Thread.Sleep(100);
            }
        }

        if (!silent)
        {
            string url = "http://127.0.0.1:11890";
            string edge64 = @"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe";
            string edgeAlt = @"C:\Program Files\Microsoft\Edge\Application\msedge.exe";
            string edge = File.Exists(edge64) ? edge64 : (File.Exists(edgeAlt) ? edgeAlt : null);
            if (edge != null)
                Process.Start(new ProcessStartInfo(edge, "--app=" + url + " --window-size=735,495") { UseShellExecute = true });
            else
                Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
        }
    }

    private static bool IsPortOpen(int port)
    {
        try
        {
            using (var tcp = new TcpClient())
            {
                var ar = tcp.BeginConnect("127.0.0.1", port, null, null);
                return ar.AsyncWaitHandle.WaitOne(120) && tcp.Connected;
            }
        }
        catch { return false; }
    }
}
'@
$launcherCs = Join-Path $distRoot "_launcher.cs"
Set-Content -Path $launcherCs -Value $launcherSrc -Encoding UTF8
& $csc /nologo /optimize+ /target:winexe /out:(Join-Path $appDir "Macromation.exe") $launcherCs
Remove-Item $launcherCs -Force

Write-Host "[5/5] Creating release ZIP archive..." -ForegroundColor Cyan
$zipPath = Join-Path $distRoot "Macromation-v2-win64.zip"
if (Test-Path $zipPath) { Remove-Item -Force $zipPath }
Compress-Archive -Path "$appDir\*" -DestinationPath $zipPath -CompressionLevel Optimal

$zipMb = [Math]::Round((Get-Item $zipPath).Length / 1MB, 1)
Write-Host "DONE! Release siap di: $zipPath ($zipMb MB)" -ForegroundColor Green
