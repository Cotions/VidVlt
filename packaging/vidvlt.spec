# -*- mode: python ; coding: utf-8 -*-
# PyInstaller spec — bundles the Flask backend, the built React UI and the
# userscript into a single self-contained executable.
import os
import subprocess

ROOT = os.path.abspath(os.path.join(SPECPATH, ".."))


def describe():
    """The last release and what came after it: v0.2.0-5-g1a2b3c4. The updater
    compares it with the newest release, so a local build isn't offered an
    older one. A release build has its tag stamped in and ignores this."""
    try:
        return subprocess.run(
            ["git", "-C", ROOT, "describe", "--tags", "--match", "v[0-9]*", "--dirty"],
            capture_output=True, text=True, check=True).stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        return ""


VERSION_FILE = os.path.join(workpath, "VERSION")
os.makedirs(workpath, exist_ok=True)
with open(VERSION_FILE, "w", encoding="utf-8") as f:
    f.write(describe() + "\n")

datas = [
    (os.path.join(ROOT, "frontend", "dist"), "static"),
    (os.path.join(ROOT, "userscript"), "userscript"),
    (VERSION_FILE, "."),
]

a = Analysis(
    [os.path.join(ROOT, "backend", "tracker.py")],
    pathex=[os.path.join(ROOT, "backend")],
    binaries=[],
    datas=datas,
    hiddenimports=[
        "watchdog.observers.inotify",
        "watchdog.observers.polling",
        "PIL.Image",
        "PIL._imaging",
        "waitress",
    ],
    excludes=["tkinter", "matplotlib", "numpy", "pytest"],
    noarchive=False,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.datas,
    name="vidvlt",
    console=True,
    strip=False,
    upx=True,
    icon=None,
)
