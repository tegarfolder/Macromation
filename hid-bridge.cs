using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;

namespace MacropadBridge
{
    internal class Program
    {
        private const uint DIGCF_PRESENT = 0x02;
        private const uint DIGCF_DEVICEINTERFACE = 0x10;
        private const uint GENERIC_READ = 0x80000000;
        private const uint GENERIC_WRITE = 0x40000000;
        private const uint FILE_SHARE_READ = 0x01;
        private const uint FILE_SHARE_WRITE = 0x02;
        private const uint OPEN_EXISTING = 3;
        private const uint FILE_FLAG_OVERLAPPED = 0x40000000;
        private const int ERROR_IO_PENDING = 997;
        private const uint WAIT_OBJECT_0 = 0;

        [StructLayout(LayoutKind.Sequential)]
        private struct HIDD_ATTRIBUTES
        {
            public int Size;
            public ushort VendorID;
            public ushort ProductID;
            public ushort VersionNumber;
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct HIDP_CAPS
        {
            public ushort Usage;
            public ushort UsagePage;
            public ushort InputReportByteLength;
            public ushort OutputReportByteLength;
            public ushort FeatureReportByteLength;
            [MarshalAs(UnmanagedType.ByValArray, SizeConst = 17)]
            public ushort[] Reserved;
            public ushort NumberLinkCollectionNodes;
            public ushort NumberInputButtonCaps;
            public ushort NumberInputValueCaps;
            public ushort NumberInputDataIndices;
            public ushort NumberOutputButtonCaps;
            public ushort NumberOutputValueCaps;
            public ushort NumberOutputDataIndices;
            public ushort NumberFeatureButtonCaps;
            public ushort NumberFeatureValueCaps;
            public ushort NumberFeatureDataIndices;
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct SP_DEVICE_INTERFACE_DATA
        {
            public int cbSize;
            public Guid InterfaceClassGuid;
            public int Flags;
            public IntPtr Reserved;
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct OVERLAPPED
        {
            public IntPtr Internal;
            public IntPtr InternalHigh;
            public int Offset;
            public int OffsetHigh;
            public IntPtr hEvent;
        }

        [DllImport("hid.dll")] private static extern void HidD_GetHidGuid(out Guid g);
        [DllImport("hid.dll")] private static extern bool HidD_GetAttributes(IntPtr h, ref HIDD_ATTRIBUTES a);
        [DllImport("hid.dll")] private static extern bool HidD_GetPreparsedData(IntPtr h, out IntPtr pp);
        [DllImport("hid.dll")] private static extern bool HidD_FreePreparsedData(IntPtr pp);
        [DllImport("hid.dll")] private static extern int HidP_GetCaps(IntPtr pp, out HIDP_CAPS caps);
        [DllImport("hid.dll", CharSet = CharSet.Unicode)] private static extern bool HidD_GetManufacturerString(IntPtr h, StringBuilder buf, int len);
        [DllImport("hid.dll", CharSet = CharSet.Unicode)] private static extern bool HidD_GetProductString(IntPtr h, StringBuilder buf, int len);

        [DllImport("setupapi.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        private static extern IntPtr SetupDiGetClassDevs(ref Guid cls, IntPtr enumPtr, IntPtr hwnd, uint flags);
        [DllImport("setupapi.dll", SetLastError = true)]
        private static extern bool SetupDiEnumDeviceInterfaces(IntPtr info, IntPtr devInfo, ref Guid cls, uint idx, ref SP_DEVICE_INTERFACE_DATA data);
        [DllImport("setupapi.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        private static extern bool SetupDiGetDeviceInterfaceDetail(IntPtr info, ref SP_DEVICE_INTERFACE_DATA data, IntPtr detail, int size, out int req, IntPtr devInfo);
        [DllImport("setupapi.dll")] private static extern bool SetupDiDestroyDeviceInfoList(IntPtr info);

        [StructLayout(LayoutKind.Sequential)]
        private struct SP_DEVINFO_DATA
        {
            public int cbSize;
            public Guid ClassGuid;
            public uint DevInst;
            public IntPtr Reserved;
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct DEVPROPKEY
        {
            public Guid fmtid;
            public uint pid;
            public DEVPROPKEY(string guid, uint id) { fmtid = new Guid(guid); pid = id; }
        }

        [DllImport("setupapi.dll", SetLastError = true)]
        private static extern bool SetupDiEnumDeviceInfo(IntPtr info, uint idx, ref SP_DEVINFO_DATA data);
        [DllImport("cfgmgr32.dll", CharSet = CharSet.Unicode)]
        private static extern int CM_Get_Device_ID(uint devInst, StringBuilder buf, int len, int flags);
        [DllImport("cfgmgr32.dll")]
        private static extern int CM_Get_Parent(out uint parent, uint devInst, int flags);
        [DllImport("cfgmgr32.dll", CharSet = CharSet.Unicode)]
        private static extern int CM_Get_DevNode_PropertyW(uint devInst, ref DEVPROPKEY key, out uint type, byte[] buf, ref int size, int flags);

        // Over Bluetooth LE the macropad does not use its USB IDs (1189:8890).
        private const string BLE_ID = "VID&0107D7_PID&0000";
        private static DEVPROPKEY KEY_CONNECTED = new DEVPROPKEY("83DA6326-97A6-4088-9453-A1923F573B29", 15);
        private static DEVPROPKEY KEY_BATTERY = new DEVPROPKEY("104EA319-6EE2-4701-BD47-8DDBF425BBE5", 2);
        private static DEVPROPKEY KEY_NAME = new DEVPROPKEY("A45C254E-DF1C-4EFD-8020-67D146A850E0", 14);

        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        private static extern IntPtr CreateFile(string name, uint access, uint share, IntPtr sec, uint disp, uint flags, IntPtr tmpl);
        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern bool WriteFile(IntPtr hFile, byte[] buffer, uint nBytesToWrite, out uint nBytesWritten, ref OVERLAPPED lpOverlapped);
        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern bool ReadFile(IntPtr hFile, byte[] buffer, uint nBytesToRead, out uint nBytesRead, ref OVERLAPPED lpOverlapped);
        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern bool GetOverlappedResult(IntPtr hFile, ref OVERLAPPED lpOverlapped, out uint nBytesTransferred, bool bWait);
        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern bool CancelIo(IntPtr hFile);
        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern IntPtr CreateEvent(IntPtr sec, bool manualReset, bool initialState, string name);
        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern uint WaitForSingleObject(IntPtr handle, uint ms);
        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern bool CloseHandle(IntPtr h);

        private static readonly IntPtr INVALID_HANDLE = new IntPtr(-1);

        private static int Main(string[] args)
        {
            var serializer = new JavaScriptSerializer { MaxJsonLength = 4 * 1024 * 1024 };
            string cmd = args.Length > 0 ? args[0].ToLowerInvariant() : "detect";

            try
            {
                if (cmd == "detect")
                {
                    var devices = FindDevices();
                    Console.WriteLine(serializer.Serialize(new { ok = true, devices, bluetooth = FindBluetooth() }));
                    return 0;
                }
                else if (cmd == "send")
                {
                    string input = Console.In.ReadToEnd();
                    var req = serializer.Deserialize<Dictionary<string, object>>(input);
                    string path = req.ContainsKey("path") && req["path"] != null ? req["path"].ToString() : null;
                    bool readReply = req.ContainsKey("readReply") && Convert.ToBoolean(req["readReply"]);
                    int delayMs = req.ContainsKey("delayMs") ? Convert.ToInt32(req["delayMs"]) : 8;
                    int readTimeoutMs = req.ContainsKey("readTimeoutMs") ? Convert.ToInt32(req["readTimeoutMs"]) : 90;

                    if (string.IsNullOrEmpty(path))
                    {
                        var devs = FindDevices();
                        if (devs.Count == 0)
                        {
                            Console.WriteLine(serializer.Serialize(new { ok = false, error = "Macropad CH57x (VID 1189 / PID 8890) tidak ditemukan." }));
                            return 1;
                        }
                        path = devs[0]["path"].ToString();
                    }

                    var rawPackets = req["packets"] as System.Collections.ArrayList;
                    var packets = new List<byte[]>();
                    if (rawPackets != null)
                    {
                        foreach (var item in rawPackets)
                        {
                            packets.Add(ParseHex(item.ToString()));
                        }
                    }

                    var result = SendPackets(path, packets, readReply, delayMs, readTimeoutMs);
                    Console.WriteLine(serializer.Serialize(result));
                    return Convert.ToBoolean(result["ok"]) ? 0 : 1;
                }
                else
                {
                    Console.WriteLine(serializer.Serialize(new { ok = false, error = "Unknown command: " + cmd }));
                    return 1;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine(serializer.Serialize(new { ok = false, error = ex.Message }));
                return 1;
            }
        }

        private static byte[] DevProp(uint devInst, DEVPROPKEY key)
        {
            var buf = new byte[1024];
            int size = buf.Length;
            uint type;
            if (CM_Get_DevNode_PropertyW(devInst, ref key, out type, buf, ref size, 0) != 0) return new byte[0];
            Array.Resize(ref buf, size);
            return buf;
        }

        // Macropads connected over Bluetooth. They only expose keyboard, mouse and media
        // interfaces there, so they can be used but not programmed.
        private static List<Dictionary<string, object>> FindBluetooth()
        {
            var list = new List<Dictionary<string, object>>();
            var seen = new HashSet<uint>();
            Guid guid;
            HidD_GetHidGuid(out guid);
            IntPtr info = SetupDiGetClassDevs(ref guid, IntPtr.Zero, IntPtr.Zero, DIGCF_PRESENT | DIGCF_DEVICEINTERFACE);
            if (info == INVALID_HANDLE) return list;
            try
            {
                var data = new SP_DEVINFO_DATA();
                data.cbSize = Marshal.SizeOf(typeof(SP_DEVINFO_DATA));
                for (uint i = 0; SetupDiEnumDeviceInfo(info, i, ref data); i++)
                {
                    var id = new StringBuilder(512);
                    if (CM_Get_Device_ID(data.DevInst, id, id.Capacity, 0) != 0) continue;
                    if (id.ToString().IndexOf(BLE_ID, StringComparison.OrdinalIgnoreCase) < 0) continue;

                    // Paired devices stay listed while away; the real state is on the BTHLE\DEV_ ancestor.
                    uint node = data.DevInst;
                    bool found = false;
                    while (!found && CM_Get_Parent(out node, node, 0) == 0)
                    {
                        id.Clear();
                        if (CM_Get_Device_ID(node, id, id.Capacity, 0) != 0) break;
                        found = id.ToString().StartsWith("BTHLE\\DEV_", StringComparison.OrdinalIgnoreCase);
                    }
                    if (!found || !seen.Add(node)) continue;

                    byte[] connected = DevProp(node, KEY_CONNECTED);
                    if (connected.Length == 0 || connected[0] == 0) continue;
                    byte[] battery = DevProp(node, KEY_BATTERY);
                    list.Add(new Dictionary<string, object>
                    {
                        { "name", Encoding.Unicode.GetString(DevProp(node, KEY_NAME)).TrimEnd('\0') },
                        { "battery", battery.Length > 0 ? (object)(int)battery[0] : null }
                    });
                }
            }
            finally
            {
                SetupDiDestroyDeviceInfoList(info);
            }
            return list;
        }

        private static List<Dictionary<string, object>> FindDevices()
        {
            var list = new List<Dictionary<string, object>>();
            Guid guid;
            HidD_GetHidGuid(out guid);
            IntPtr info = SetupDiGetClassDevs(ref guid, IntPtr.Zero, IntPtr.Zero, DIGCF_PRESENT | DIGCF_DEVICEINTERFACE);
            if (info == INVALID_HANDLE) return list;

            try
            {
                var data = new SP_DEVICE_INTERFACE_DATA();
                data.cbSize = Marshal.SizeOf(typeof(SP_DEVICE_INTERFACE_DATA));
                uint idx = 0;
                while (SetupDiEnumDeviceInterfaces(info, IntPtr.Zero, ref guid, idx++, ref data))
                {
                    int req = 0;
                    SetupDiGetDeviceInterfaceDetail(info, ref data, IntPtr.Zero, 0, out req, IntPtr.Zero);
                    if (req <= 0) continue;

                    IntPtr buf = Marshal.AllocHGlobal(req);
                    try
                    {
                        Marshal.WriteInt32(buf, IntPtr.Size == 8 ? 8 : 6);
                        if (SetupDiGetDeviceInterfaceDetail(info, ref data, buf, req, out req, IntPtr.Zero))
                        {
                            string path = Marshal.PtrToStringUni(new IntPtr(buf.ToInt64() + 4));
                            if (path == null) continue;
                            string lower = path.ToLowerInvariant();
                            if (!lower.Contains("vid_1189&pid_8890")) continue;

                            IntPtr h = CreateFile(path, 0, FILE_SHARE_READ | FILE_SHARE_WRITE, IntPtr.Zero, OPEN_EXISTING, 0, IntPtr.Zero);
                            if (h == INVALID_HANDLE) continue;
                            try
                            {
                                var attr = new HIDD_ATTRIBUTES();
                                attr.Size = Marshal.SizeOf(attr);
                                if (!HidD_GetAttributes(h, ref attr)) continue;

                                IntPtr pp;
                                if (!HidD_GetPreparsedData(h, out pp)) continue;
                                HIDP_CAPS caps;
                                try
                                {
                                    HidP_GetCaps(pp, out caps);
                                }
                                finally
                                {
                                    HidD_FreePreparsedData(pp);
                                }

                                // Only vendor-defined configuration channel (MI_01, UsagePage 0xFF00)
                                if (caps.UsagePage != 0xFF00) continue;

                                var sb = new StringBuilder(256);
                                string mfr = HidD_GetManufacturerString(h, sb, 512) ? sb.ToString() : "";
                                sb.Clear();
                                string prod = HidD_GetProductString(h, sb, 512) ? sb.ToString() : "";

                                list.Add(new Dictionary<string, object>
                                {
                                    { "path", path },
                                    { "vid", string.Format("0x{0:X4}", attr.VendorID) },
                                    { "pid", string.Format("0x{0:X4}", attr.ProductID) },
                                    { "version", string.Format("0x{0:X4}", attr.VersionNumber) },
                                    { "manufacturer", mfr },
                                    { "product", prod },
                                    { "usagePage", string.Format("0x{0:X4}", caps.UsagePage) },
                                    { "usage", string.Format("0x{0:X4}", caps.Usage) },
                                    { "inputLength", caps.InputReportByteLength },
                                    { "outputLength", caps.OutputReportByteLength },
                                    { "featureLength", caps.FeatureReportByteLength }
                                });
                            }
                            finally
                            {
                                CloseHandle(h);
                            }
                        }
                    }
                    finally
                    {
                        Marshal.FreeHGlobal(buf);
                    }
                }
            }
            finally
            {
                SetupDiDestroyDeviceInfoList(info);
            }
            return list;
        }

        private static Dictionary<string, object> SendPackets(string path, List<byte[]> packets, bool readReply, int delayMs, int readTimeoutMs)
        {
            IntPtr h = CreateFile(
                path,
                GENERIC_READ | GENERIC_WRITE,
                FILE_SHARE_READ | FILE_SHARE_WRITE,
                IntPtr.Zero,
                OPEN_EXISTING,
                FILE_FLAG_OVERLAPPED,
                IntPtr.Zero
            );

            if (h == INVALID_HANDLE)
            {
                int err = Marshal.GetLastWin32Error();
                return new Dictionary<string, object>
                {
                    { "ok", false },
                    { "error", "Gagal membuka interface HID (Win32 error " + err + "). Pastikan macropad terpasang dan tidak dikunci software lain." }
                };
            }

            try
            {
                IntPtr pp;
                int outLen = 65;
                int inLen = 65;
                if (HidD_GetPreparsedData(h, out pp))
                {
                    try
                    {
                        HIDP_CAPS caps;
                        HidP_GetCaps(pp, out caps);
                        if (caps.OutputReportByteLength > 0) outLen = caps.OutputReportByteLength;
                        if (caps.InputReportByteLength > 0) inLen = caps.InputReportByteLength;
                    }
                    finally
                    {
                        HidD_FreePreparsedData(pp);
                    }
                }

                int sentCount = 0;
                int totalBytes = 0;
                var replies = new List<string>();

                foreach (var pkt in packets)
                {
                    byte[] buf = new byte[outLen];
                    int copyLen = Math.Min(pkt.Length, outLen);
                    Array.Copy(pkt, 0, buf, 0, copyLen);

                    uint written;
                    int err = WriteOverlapped(h, buf, out written, 500);
                    if (err != 0)
                    {
                        return new Dictionary<string, object>
                        {
                            { "ok", false },
                            { "error", string.Format("WriteFile gagal di paket #{0} (Win32 error {1})", sentCount, err) },
                            { "sentPackets", sentCount },
                            { "totalBytes", totalBytes }
                        };
                    }

                    sentCount++;
                    totalBytes += (int)written;

                    if (delayMs > 0)
                        Thread.Sleep(delayMs);
                }

                if (readReply && inLen > 0)
                {
                    byte[] rbuf = new byte[inLen];
                    uint read;
                    int rerr = ReadOverlapped(h, rbuf, out read, readTimeoutMs);
                    if (rerr == 0 && read > 0)
                    {
                        replies.Add(ToHex(rbuf, (int)read));
                    }
                }

                return new Dictionary<string, object>
                {
                    { "ok", true },
                    { "sentPackets", sentCount },
                    { "totalBytes", totalBytes },
                    { "outputLength", outLen },
                    { "replies", replies }
                };
            }
            finally
            {
                CloseHandle(h);
            }
        }

        private static int WriteOverlapped(IntPtr h, byte[] data, out uint written, int timeoutMs)
        {
            written = 0;
            IntPtr ev = CreateEvent(IntPtr.Zero, true, false, null);
            if (ev == IntPtr.Zero) return Marshal.GetLastWin32Error();
            try
            {
                var ov = new OVERLAPPED { hEvent = ev };
                bool ok = WriteFile(h, data, (uint)data.Length, out written, ref ov);
                if (ok) return 0;

                int err = Marshal.GetLastWin32Error();
                if (err != ERROR_IO_PENDING) return err;

                uint wait = WaitForSingleObject(ev, (uint)timeoutMs);
                if (wait == WAIT_OBJECT_0)
                {
                    if (GetOverlappedResult(h, ref ov, out written, false))
                        return 0;
                    return Marshal.GetLastWin32Error();
                }

                CancelIo(h);
                return 1460; // ERROR_TIMEOUT
            }
            finally
            {
                CloseHandle(ev);
            }
        }

        private static int ReadOverlapped(IntPtr h, byte[] data, out uint read, int timeoutMs)
        {
            read = 0;
            IntPtr ev = CreateEvent(IntPtr.Zero, true, false, null);
            if (ev == IntPtr.Zero) return Marshal.GetLastWin32Error();
            try
            {
                var ov = new OVERLAPPED { hEvent = ev };
                bool ok = ReadFile(h, data, (uint)data.Length, out read, ref ov);
                if (ok) return 0;

                int err = Marshal.GetLastWin32Error();
                if (err != ERROR_IO_PENDING) return err;

                uint wait = WaitForSingleObject(ev, (uint)timeoutMs);
                if (wait == WAIT_OBJECT_0)
                {
                    if (GetOverlappedResult(h, ref ov, out read, false))
                        return 0;
                    return Marshal.GetLastWin32Error();
                }

                CancelIo(h);
                return 1460; // ERROR_TIMEOUT (normal if device sends no reply)
            }
            finally
            {
                CloseHandle(ev);
            }
        }

        private static byte[] ParseHex(string hex)
        {
            var clean = new StringBuilder();
            foreach (char c in hex)
            {
                if (!char.IsWhiteSpace(c) && c != ':' && c != '-')
                    clean.Append(c);
            }
            string s = clean.ToString();
            if (s.Length % 2 != 0) throw new ArgumentException("Hex string length must be even.");
            byte[] bytes = new byte[s.Length / 2];
            for (int i = 0; i < bytes.Length; i++)
                bytes[i] = Convert.ToByte(s.Substring(i * 2, 2), 16);
            return bytes;
        }

        private static string ToHex(byte[] data, int len)
        {
            var sb = new StringBuilder(len * 3);
            for (int i = 0; i < len; i++)
            {
                if (i > 0) sb.Append(' ');
                sb.Append(data[i].ToString("X2"));
            }
            return sb.ToString();
        }
    }
}
