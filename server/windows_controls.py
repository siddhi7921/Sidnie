"""
Windows desktop controls tool module for Sidnie OS.

Provides safe, local Windows automation tools:
  - set_volume(level: 0-100), mute(), unmute()   [pycaw + comtypes, PowerShell fallback]
  - set_brightness(level: 0-100)                 [WMI WmiMonitorBrightnessMethods]
  - open_app(app_name: str)                      [friendly aliases: chrome, vscode, terminal, spotify, explorer, ...]
  - take_screenshot(filename: str | None)        [saves PNG via .NET System.Drawing]
  - lock_screen()                                [user32.LockWorkStation]
  - system_status()                              [CPU, RAM, disk, battery via psutil]
"""
from __future__ import annotations

import ctypes
import os
import platform
import subprocess
import time
from pathlib import Path
from typing import Any, Dict, List, Optional

try:
    import psutil  # type: ignore
except Exception:
    psutil = None


APP_ALIASES: Dict[str, List[str]] = {
    "chrome": ["cmd", "/c", "start", "", "chrome"],
    "google chrome": ["cmd", "/c", "start", "", "chrome"],
    "vscode": ["cmd", "/c", "start", "", "code"],
    "vs code": ["cmd", "/c", "start", "", "code"],
    "code": ["cmd", "/c", "start", "", "code"],
    "terminal": ["cmd", "/c", "start", "", "wt"],
    "windows terminal": ["cmd", "/c", "start", "", "wt"],
    "powershell": ["cmd", "/c", "start", "", "powershell"],
    "spotify": ["cmd", "/c", "start", "", "spotify:"],
    "explorer": ["explorer.exe"],
    "file explorer": ["explorer.exe"],
    "files": ["explorer.exe"],
    "notepad": ["notepad.exe"],
    "calculator": ["calc.exe"],
    "calc": ["calc.exe"],
    "settings": ["cmd", "/c", "start", "", "ms-settings:"],
}


def _is_windows() -> bool:
    return platform.system() == "Windows"


def _get_audio_endpoint():
    """Return pycaw IAudioEndpointVolume interface for default speakers."""
    from ctypes import POINTER, cast
    from comtypes import CLSCTX_ALL  # type: ignore
    from pycaw.pycaw import AudioUtilities, IAudioEndpointVolume  # type: ignore

    devices = AudioUtilities.GetSpeakers()
    if hasattr(devices, "EndpointVolume"):
        return devices.EndpointVolume
    interface = devices.Activate(IAudioEndpointVolume._iid_, CLSCTX_ALL, None)
    return cast(interface, POINTER(IAudioEndpointVolume))


def _clamp_pct(value: Any) -> int:
    try:
        n = int(round(float(value)))
    except Exception:
        raise ValueError(f"Expected numeric percentage 0-100, got: {value!r}")
    return max(0, min(100, n))


def set_volume(level: int) -> Dict[str, Any]:
    """Set master system speaker volume (0-100)."""
    if not _is_windows():
        return {"ok": False, "error": "set_volume is only supported on Windows."}
    pct = _clamp_pct(level)
    try:
        vol = _get_audio_endpoint()
        vol.SetMasterVolumeLevelScalar(pct / 100.0, None)
        return {"ok": True, "action": "set_volume", "volume": pct, "backend": "pycaw"}
    except Exception as exc:
        # Fallback: WScript.Shell volume keys aren't exact, report cleanly
        return {"ok": False, "action": "set_volume", "error": f"Audio endpoint failed: {exc}"}


def mute() -> Dict[str, Any]:
    """Mute master system speaker volume."""
    if not _is_windows():
        return {"ok": False, "error": "mute is only supported on Windows."}
    try:
        vol = _get_audio_endpoint()
        vol.SetMute(1, None)
        return {"ok": True, "action": "mute", "muted": True, "backend": "pycaw"}
    except Exception as exc:
        return {"ok": False, "action": "mute", "error": f"Audio endpoint failed: {exc}"}


def unmute() -> Dict[str, Any]:
    """Unmute master system speaker volume."""
    if not _is_windows():
        return {"ok": False, "error": "unmute is only supported on Windows."}
    try:
        vol = _get_audio_endpoint()
        vol.SetMute(0, None)
        return {"ok": True, "action": "unmute", "muted": False, "backend": "pycaw"}
    except Exception as exc:
        return {"ok": False, "action": "unmute", "error": f"Audio endpoint failed: {exc}"}


def set_brightness(level: int) -> Dict[str, Any]:
    """Set laptop/internal monitor brightness (0-100) via WMI."""
    if not _is_windows():
        return {"ok": False, "error": "set_brightness is only supported on Windows."}
    pct = _clamp_pct(level)
    ps_cmd = (
        f"(Get-WmiObject -Namespace root/WMI -Class WmiMonitorBrightnessMethods)"
        f".WmiSetBrightness(1, {pct})"
    )
    try:
        proc = subprocess.run(
            ["powershell", "-NoProfile", "-Command", ps_cmd],
            capture_output=True,
            text=True,
            timeout=10,
        )
        if proc.returncode != 0:
            err = (proc.stderr or proc.stdout or "WMI brightness command failed.").strip()
            return {"ok": False, "action": "set_brightness", "error": err}
        return {"ok": True, "action": "set_brightness", "brightness": pct, "backend": "wmi"}
    except Exception as exc:
        return {"ok": False, "action": "set_brightness", "error": str(exc)}


def open_app(app_name: str) -> Dict[str, Any]:
    """Launch a desktop app by friendly alias (Chrome, VS Code, Terminal, Spotify, Explorer, ...)."""
    if not _is_windows():
        return {"ok": False, "error": "open_app is only supported on Windows."}
    key = str(app_name or "").strip().lower()
    if not key:
        return {"ok": False, "action": "open_app", "error": "Missing app_name."}
    cmd = APP_ALIASES.get(key)
    if not cmd:
        return {
            "ok": False,
            "action": "open_app",
            "error": f"Unknown app alias: {app_name!r}. Supported: {', '.join(sorted(APP_ALIASES))}",
        }
    try:
        subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return {"ok": True, "action": "open_app", "app": key}
    except Exception as exc:
        return {"ok": False, "action": "open_app", "app": key, "error": str(exc)}


def take_screenshot(filename: Optional[str] = None) -> Dict[str, Any]:
    """Capture the primary screen to a PNG file in Pictures/Sidnie-Screenshots."""
    if not _is_windows():
        return {"ok": False, "error": "take_screenshot is only supported on Windows."}
    out_dir = Path.home() / "Pictures" / "Sidnie-Screenshots"
    out_dir.mkdir(parents=True, exist_ok=True)
    safe_name = os.path.basename(filename or f"sidnie-{int(time.time())}.png")
    if not safe_name.lower().endswith(".png"):
        safe_name += ".png"
    out_path = out_dir / safe_name
    ps_script = (
        "Add-Type -AssemblyName System.Windows.Forms,System.Drawing; "
        "$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds; "
        "$bmp = New-Object System.Drawing.Bitmap $b.Width, $b.Height; "
        "$g = [System.Drawing.Graphics]::FromImage($bmp); "
        "$g.CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size); "
        f"$bmp.Save('{str(out_path).replace(chr(39), chr(39)*2)}', "
        "[System.Drawing.Imaging.ImageFormat]::Png); "
        "$g.Dispose(); $bmp.Dispose();"
    )
    try:
        proc = subprocess.run(
            ["powershell", "-NoProfile", "-Command", ps_script],
            capture_output=True,
            text=True,
            timeout=15,
        )
        if proc.returncode != 0:
            err = (proc.stderr or proc.stdout or "Screenshot failed.").strip()
            return {"ok": False, "action": "take_screenshot", "error": err}
        return {"ok": True, "action": "take_screenshot", "path": str(out_path)}
    except Exception as exc:
        return {"ok": False, "action": "take_screenshot", "error": str(exc)}


def lock_screen() -> Dict[str, Any]:
    """Lock the current Windows workstation."""
    if not _is_windows():
        return {"ok": False, "error": "lock_screen is only supported on Windows."}
    try:
        ok = bool(ctypes.windll.user32.LockWorkStation())
        return {"ok": ok, "action": "lock_screen"}
    except Exception as exc:
        return {"ok": False, "action": "lock_screen", "error": str(exc)}


def system_status() -> Dict[str, Any]:
    """Return CPU, RAM, disk, and battery status using psutil."""
    if psutil is None:
        return {"ok": False, "action": "system_status", "error": "psutil is not installed."}
    try:
        vm = psutil.virtual_memory()
        disk_root = os.environ.get("SystemDrive", "C:\\") if _is_windows() else "/"
        disk = psutil.disk_usage(disk_root)
        bat = psutil.sensors_battery()
        battery_info = None
        if bat is not None:
            battery_info = {
                "percent": round(float(bat.percent), 1),
                "plugged_in": bool(bat.power_plugged),
            }
        return {
            "ok": True,
            "action": "system_status",
            "cpu_percent": psutil.cpu_percent(interval=0.1),
            "ram_percent": vm.percent,
            "ram_used_gb": round(vm.used / (1024 ** 3), 2),
            "ram_total_gb": round(vm.total / (1024 ** 3), 2),
            "disk_percent": disk.percent,
            "battery": battery_info,
        }
    except Exception as exc:
        return {"ok": False, "action": "system_status", "error": str(exc)}


_MEDIA_VK_CODES = {
    "play_pause": 0xB3,  # VK_MEDIA_PLAY_PAUSE
    "next": 0xB0,        # VK_MEDIA_NEXT_TRACK
    "previous": 0xB1,    # VK_MEDIA_PREV_TRACK
}


def media_control(action: str) -> Dict[str, Any]:
    """Control system media playback ('play_pause', 'next', 'previous')."""
    if not _is_windows():
        return {"ok": False, "error": "media_control is only supported on Windows."}
    key = str(action or "").strip().lower()
    vk = _MEDIA_VK_CODES.get(key)
    if vk is None:
        return {
            "ok": False,
            "action": "media_control",
            "error": f"Unknown action: {action!r}. Supported: play_pause, next, previous",
        }
    try:
        user32 = ctypes.windll.user32
        user32.keybd_event(vk, 0, 0, 0)
        user32.keybd_event(vk, 0, 2, 0)  # KEYEVENTF_KEYUP
        return {"ok": True, "action": "media_control", "media_action": key}
    except Exception as exc:
        return {"ok": False, "action": "media_control", "error": str(exc)}


def get_clipboard() -> Dict[str, Any]:
    """Read text from the Windows clipboard."""
    if not _is_windows():
        return {"ok": False, "error": "get_clipboard is only supported on Windows."}
    try:
        proc = subprocess.run(
            ["powershell", "-NoProfile", "-Command", "Get-Clipboard -Raw"],
            capture_output=True,
            text=True,
            timeout=10,
        )
        if proc.returncode != 0:
            return {"ok": False, "action": "get_clipboard", "error": (proc.stderr or "Failed").strip()}
        return {"ok": True, "action": "get_clipboard", "text": proc.stdout}
    except Exception as exc:
        return {"ok": False, "action": "get_clipboard", "error": str(exc)}


def set_clipboard(text: str) -> Dict[str, Any]:
    """Write text to the Windows clipboard."""
    if not _is_windows():
        return {"ok": False, "error": "set_clipboard is only supported on Windows."}
    safe = str(text or "").replace("'", "''")
    try:
        proc = subprocess.run(
            ["powershell", "-NoProfile", "-Command", f"Set-Clipboard -Value '{safe}'"],
            capture_output=True,
            text=True,
            timeout=10,
        )
        if proc.returncode != 0:
            return {"ok": False, "action": "set_clipboard", "error": (proc.stderr or "Failed").strip()}
        return {"ok": True, "action": "set_clipboard", "length": len(str(text or ""))}
    except Exception as exc:
        return {"ok": False, "action": "set_clipboard", "error": str(exc)}


def set_timer(seconds: int, label: str = "Sidnie Timer") -> Dict[str, Any]:
    """Start a background countdown timer that chimes when finished."""
    import threading
    try:
        secs = int(seconds)
    except Exception:
        return {"ok": False, "action": "set_timer", "error": f"Invalid seconds: {seconds!r}"}
    if secs <= 0 or secs > 86400:
        return {"ok": False, "action": "set_timer", "error": "seconds must be between 1 and 86400."}
    timer_label = str(label or "Sidnie Timer").strip()

    def _run():
        time.sleep(secs)
        try:
            import winsound
            for _ in range(3):
                winsound.MessageBeep(winsound.MB_ICONEXCLAMATION)
                time.sleep(0.35)
        except Exception:
            pass
        print(f"[sidnie-timer] DONE: {timer_label} ({secs}s)")

    t = threading.Thread(target=_run, daemon=True)
    t.start()
    return {"ok": True, "action": "set_timer", "seconds": secs, "label": timer_label}


WINDOWS_CONTROL_TOOLS: List[Dict[str, Any]] = [
    {
        "name": "windows_set_volume",
        "fn": "windows_set_volume",
        "server": "windows_controls",
        "description": "Set Windows master speaker volume (0-100).",
        "inputSchema": {
            "type": "object",
            "properties": {"level": {"type": "integer", "minimum": 0, "maximum": 100}},
            "required": ["level"],
        },
    },
    {
        "name": "windows_mute",
        "fn": "windows_mute",
        "server": "windows_controls",
        "description": "Mute Windows master speaker audio.",
        "inputSchema": {"type": "object", "properties": {}},
    },
    {
        "name": "windows_unmute",
        "fn": "windows_unmute",
        "server": "windows_controls",
        "description": "Unmute Windows master speaker audio.",
        "inputSchema": {"type": "object", "properties": {}},
    },
    {
        "name": "windows_set_brightness",
        "fn": "windows_set_brightness",
        "server": "windows_controls",
        "description": "Set Windows screen brightness (0-100) via WMI.",
        "inputSchema": {
            "type": "object",
            "properties": {"level": {"type": "integer", "minimum": 0, "maximum": 100}},
            "required": ["level"],
        },
    },
    {
        "name": "windows_open_app",
        "fn": "windows_open_app",
        "server": "windows_controls",
        "description": "Open a Windows application by friendly alias (chrome, vscode, terminal, spotify, explorer, notepad, calculator, settings).",
        "inputSchema": {
            "type": "object",
            "properties": {"app_name": {"type": "string"}},
            "required": ["app_name"],
        },
    },
    {
        "name": "windows_take_screenshot",
        "fn": "windows_take_screenshot",
        "server": "windows_controls",
        "description": "Take a screenshot of the primary monitor and save it as a PNG.",
        "inputSchema": {
            "type": "object",
            "properties": {"filename": {"type": "string"}},
        },
    },
    {
        "name": "windows_lock_screen",
        "fn": "windows_lock_screen",
        "server": "windows_controls",
        "description": "Lock the Windows screen.",
        "inputSchema": {"type": "object", "properties": {}},
    },
    {
        "name": "windows_system_status",
        "fn": "windows_system_status",
        "server": "windows_controls",
        "description": "Get current CPU, RAM, disk, and battery status.",
        "inputSchema": {"type": "object", "properties": {}},
    },
    {
        "name": "windows_media_control",
        "fn": "windows_media_control",
        "server": "windows_controls",
        "description": "Control media playback on Windows (play_pause, next, previous).",
        "inputSchema": {
            "type": "object",
            "properties": {"action": {"type": "string", "enum": ["play_pause", "next", "previous"]}},
            "required": ["action"],
        },
    },
    {
        "name": "windows_get_clipboard",
        "fn": "windows_get_clipboard",
        "server": "windows_controls",
        "description": "Read text from the Windows clipboard.",
        "inputSchema": {"type": "object", "properties": {}},
    },
    {
        "name": "windows_set_clipboard",
        "fn": "windows_set_clipboard",
        "server": "windows_controls",
        "description": "Write text to the Windows clipboard.",
        "inputSchema": {
            "type": "object",
            "properties": {"text": {"type": "string"}},
            "required": ["text"],
        },
    },
    {
        "name": "windows_set_timer",
        "fn": "windows_set_timer",
        "server": "windows_controls",
        "description": "Start a background countdown timer that chimes when finished.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "seconds": {"type": "integer", "minimum": 1, "maximum": 86400},
                "label": {"type": "string"},
            },
            "required": ["seconds"],
        },
    },
]


def execute_tool(name: str, args: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """Dispatch a windows_controls tool call by name."""
    params = args or {}
    if name in ("windows_set_volume", "set_volume"):
        return set_volume(params.get("level", 50))
    if name in ("windows_mute", "mute"):
        return mute()
    if name in ("windows_unmute", "unmute"):
        return unmute()
    if name in ("windows_set_brightness", "set_brightness"):
        return set_brightness(params.get("level", 50))
    if name in ("windows_open_app", "open_app"):
        return open_app(params.get("app_name", ""))
    if name in ("windows_take_screenshot", "take_screenshot"):
        return take_screenshot(params.get("filename"))
    if name in ("windows_lock_screen", "lock_screen"):
        return lock_screen()
    if name in ("windows_system_status", "system_status"):
        return system_status()
    if name in ("windows_media_control", "media_control"):
        return media_control(params.get("action", "play_pause"))
    if name in ("windows_get_clipboard", "get_clipboard"):
        return get_clipboard()
    if name in ("windows_set_clipboard", "set_clipboard"):
        return set_clipboard(params.get("text", ""))
    if name in ("windows_set_timer", "set_timer"):
        return set_timer(params.get("seconds", 60), params.get("label", "Sidnie Timer"))
    return {"ok": False, "error": f"Unknown windows_controls tool: {name}"}
