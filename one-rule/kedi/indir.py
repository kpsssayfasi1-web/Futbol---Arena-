import json, sys, urllib.request
def g(u): return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "curl/8"}), timeout=50).read()
kind, a = sys.argv[1:3]; f = json.loads(g(f"https://api.polyhaven.com/files/{a}"))
if kind == "hdri": open(f"hdri/{a}.hdr", "wb").write(g(f["hdri"]["2k"]["hdr"]["url"]))
else:
    for k in ("Diffuse", "Rough", "nor_gl"): open(f"doku/{a}_{k}.jpg", "wb").write(g(f[k]["2k"]["jpg"]["url"]))
print(a, "tamam")
