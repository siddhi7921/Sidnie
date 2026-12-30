"""
Sidnie OS System Tray & Global Hotkey Helper.

Features:
  - Runs a lightweight Windows system tray icon (using pystray + Pillow)
    with Sidnie's mascot icon (dashboard/assets/sidnie-3d/sidnie-mascot.jpg).
  - Global hotkey: Ctrl+Alt+Space opens http://localhost:7777/?listen=1
    to launch Sidnie OS and auto-activate the voice listener.
  - Tray menu: Open Dashboard, Voice Listen, Open 3D Studio, Quit Tray.
"""
from __future__ import annotations

import os
import sys
import threading
import webbrowser
from pathlib import Path

DASHBOARD_URL = os.environ.get("SIDNIE_URL", "http://localhost:7777")
ROOT_DIR = Path(__file__).resolve().parent
ICON_PATH = ROOT_DIR / "dashboard" / "assets" / "sidnie-3d" / "sidnie-mascot.jpg"


def _open_dashboard(listen: bool = False) -> None:
    url = f"{DASHBOARD_URL}/?listen=1" if listen else DASHBOARD_URL
    webbrowser.open(url)


def _open_3d_studio() -> None:
    webbrowser.open(f"{DASHBOARD_URL}/static/sidnie-3d.html")


def _load_icon_image():
    from PIL import Image, ImageDraw
    if ICON_PATH.exists():
        return Image.open(ICON_PATH).resize((64, 64))
    img = Image.new("RGBA", (64, 64), (11, 17, 34, 255))
    draw = ImageDraw.Draw(img)
    draw.ellipse((10, 10, 54, 54), fill=(34, 211, 238, 255))
    return img


def _start_hotkey_listener(stop_event: threading.Event) -> None:
    try:
        from pynput import keyboard
    except Exception as exc:
        print(f"[sidnie-tray] pynput unavailable: {exc}", file=sys.stderr)
        return

    hotkeys = keyboard.GlobalHotKeys({
        "<ctrl>+<alt>+<space>": lambda: _open_dashboard(listen=True),
    })
    hotkeys.start()
    stop_event.wait()
    try:
        hotkeys.stop()
    except Exception:
        pass


def main() -> None:
    import pystray

    stop_event = threading.Event()
    hk_thread = threading.Thread(target=_start_hotkey_listener, args=(stop_event,), daemon=True)
    hk_thread.start()

    def _on_quit(icon, _item):
        stop_event.set()
        icon.stop()

    menu = pystray.Menu(
        pystray.MenuItem("Open Sidnie OS", lambda _i, _it: _open_dashboard(False), default=True),
        pystray.MenuItem("Voice Listen (Ctrl+Alt+Space)", lambda _i, _it: _open_dashboard(True)),
        pystray.MenuItem("Open 3D Studio", lambda _i, _it: _open_3d_studio()),
        pystray.Menu.SEPARATOR,
        pystray.MenuItem("Quit Tray", _on_quit),
    )
    tray = pystray.Icon("sidnie-os", _load_icon_image(), "Sidnie OS", menu)
    print("[sidnie-tray] Running. Press Ctrl+Alt+Space to listen.")
    tray.run()


if __name__ == "__main__":
    main()
