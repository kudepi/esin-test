"""Bütün ürün görsellerini üretir:  node build.mjs --dev && python tools/render.py [urun-id ...]"""
import base64, functools, http.server, pathlib, sys, threading, time
from playwright.sync_api import sync_playwright
KOK = pathlib.Path(__file__).resolve().parents[2]; CIKTI = KOK / "store" / "img"; CIKTI.mkdir(parents=True, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        p = p.split("?")[0]
        return "/tmp/render/render.js" if p == "/render.js" else str(KOK / p.lstrip("/"))
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8765), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
sec = sys.argv[1:]; onizleme = "--onizleme" in sec; sec = [s for s in sec if not s.startswith("--")]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    s = b.new_page(); s.on("console", lambda m: print("konsol:", m.text) if m.type == "error" else None); s.on("pageerror", lambda e: print("hata:", e))
    s.goto("http://127.0.0.1:8765/frontend/tools/render.html"); s.wait_for_function("window.hazir"); liste = s.evaluate("window.hazir")
    for u in liste:
        if sec and u["id"] not in sec: continue
        isler = [(r, "ana") for r in u["renkler"]] + [(u["renkler"][0], "yan"), (u["renkler"][0], "arka")]
        if onizleme: isler = [isler[0], isler[-2], isler[-1]]
        t = time.time()
        for r, poz in isler:
            boy = 420 if onizleme else 1100
            d = s.evaluate("a=>ciz(...a)", [u["id"], r, poz, boy, boy])
            ad = f'{u["id"]}-{r}.webp' if poz == "ana" else f'{u["id"]}-{poz}.webp'
            (pathlib.Path("/tmp/render/on") if onizleme else CIKTI).mkdir(exist_ok=True)
            ((pathlib.Path("/tmp/render/on") if onizleme else CIKTI) / ad).write_bytes(base64.b64decode(d.split(",")[1]))
        print(u["id"], len(isler), f"{time.time()-t:.1f}s", flush=True)
    b.close()
