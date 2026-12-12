#!/usr/bin/env python3
"""Download Commons files unmodified + record licence/author/source in victory/assets/manifest.json.  Usage: fetch_assets.py "File:..." ..."""
import sys, os, json, time, urllib.request, urllib.parse; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from commons_lib import *
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/victory/assets"; mf = root + "/manifest.json"
M = json.load(open(mf)) if os.path.exists(mf) else {}
def have(t):
    k = t[5:]; return k in M and os.path.exists(root + "/" + M[k]["file"]) and os.path.getsize(root + "/" + M[k]["file"]) > 1000
todo = [t for t in sys.argv[1:] if not have(t)]
for it in (x for t in todo for x in info([t])):
    key = it["title"][5:]; stem, ext = os.path.splitext(key); safe = "".join(c if c.isalnum() or c in "-_" else "_" for c in stem)[:80] + ext.lower()
    url = it["url"].split("?")[0]; it["url"] = url; note = "original"
    if it["w"] > 3200 or it["h"] > 3200:
        pre, name = it["url"].rsplit("/", 1); pre = pre.replace("/commons/", "/commons/thumb/"); url = f"{pre}/{name}/1920px-{name}"; note = "scaled to 1920px wide by Commons (unaltered otherwise)"
    dst = f"{root}/raw/{safe}"
    for i in range(400):
        try:
            req = urllib.request.Request(url, headers=UA); open(dst, "wb").write(urllib.request.urlopen(req, timeout=90).read()); break
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503): raise
            time.sleep(int(e.headers.get("retry-after", "45")) + 5)
    it.update(file=f"raw/{safe}", download_note=note, page="https://commons.wikimedia.org/wiki/" + urllib.parse.quote(it["title"].replace(" ", "_")), original_url=it["url"]); M[key] = it; print("ok", safe, it["lic"], flush=True); json.dump(M, open(mf, "w"), indent=1, ensure_ascii=False); time.sleep(8)
json.dump(M, open(mf, "w"), indent=1, ensure_ascii=False)
json.dump(M, open(mf, "w"), indent=1, ensure_ascii=False)
