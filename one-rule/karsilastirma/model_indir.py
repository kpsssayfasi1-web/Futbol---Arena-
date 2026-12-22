import json, os, sys, urllib.request
def js(u): return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "curl/8"}), timeout=30))
def dl(u, p):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "wb").write(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "curl/8"}), timeout=60).read())
for a in sys.argv[1:]:
    try:
        g = js(f"https://api.polyhaven.com/files/{a}")["gltf"]["1k"]["gltf"]; d = f"ph/{a}"; dl(g["url"], f"{d}/{a}.gltf")
        for rel, f in g["include"].items():
            p = os.path.normpath(os.path.join(d, rel)); assert p.startswith(d), p; dl(f["url"], p)
        i = js(f"https://api.polyhaven.com/info/{a}"); print(a, "tamam", i.get("dimensions"), list(i.get("authors", {})))
    except Exception as e: print(a, "HATA", repr(e)[:200])
