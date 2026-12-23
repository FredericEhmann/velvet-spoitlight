"""Velvet & Spotlight — Cloudflare Quick Tunnel Runner
Starts tools/cloudflared.exe pointing at http://127.0.0.1:8088, captures the live
https://*.trycloudflare.com URL, writes it to public_tunnel_url.txt, and streams logs."""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CF_EXE = os.path.join(ROOT, "tools", "cloudflared.exe")
URL_FILE = os.path.join(ROOT, "public_tunnel_url.txt")
AUTH_FILE = os.path.join(ROOT, "access_auth.json")
PORT = sys.argv[1] if len(sys.argv) > 1 else "8088"

if not os.path.exists(CF_EXE):
    print(f"[Tunnel] ERROR: cloudflared.exe not found at {CF_EXE}", flush=True)
    sys.exit(1)

pw = ""
if os.path.exists(AUTH_FILE):
    try:
        pw = json.load(open(AUTH_FILE, "r", encoding="utf-8")).get("password", "")
    except Exception:
        pass

cmd = [CF_EXE, "tunnel", "--url", f"http://127.0.0.1:{PORT}", "--no-autoupdate"]
print(f"[Tunnel] Starting Cloudflare Quick Tunnel -> http://127.0.0.1:{PORT} ...", flush=True)
proc = subprocess.Popen(
    cmd,
    stdout=subprocess.PIPE,
    stderr=subprocess.STDOUT,
    text=True,
    encoding="utf-8",
    errors="replace",
    bufsize=1,
)

url_pat = re.compile(r"https://[a-z0-9\-]+\.trycloudflare\.com")
found = False
try:
    for line in proc.stdout:
        print(line, end="", flush=True)
        if not found:
            m = url_pat.search(line)
            if m:
                pub_url = m.group(0)
                found = True
                try:
                    with open(URL_FILE, "w", encoding="utf-8") as f:
                        f.write(pub_url)
                except Exception:
                    pass
                print("\n============================================================", flush=True)
                print(f"  PUBLIC HTTPS URL : {pub_url}", flush=True)
                if pw:
                    print(f"  ACCESS PASSWORD  : {pw}", flush=True)
                print("============================================================\n", flush=True)
except KeyboardInterrupt:
    proc.terminate()
finally:
    proc.wait()
