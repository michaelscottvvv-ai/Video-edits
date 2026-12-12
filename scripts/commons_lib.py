import json, time, urllib.request, urllib.parse, re
UA = {"User-Agent": "video-edits-research/1.0 (educational documentary project)"}
def api(**p):
    p["format"] = "json"; url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p)
    for i in range(30):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40))
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(int(e.headers.get("retry-after", "15")) + 3)
    raise RuntimeError("rate limited")
def info(titles):
    out = []
    for i in range(0, len(titles), 20):
        r = api(action="query", titles="|".join(titles[i:i+20]), prop="imageinfo", iiprop="url|size|extmetadata")
        for pg in r["query"]["pages"].values():
            if "imageinfo" not in pg: continue
            ii = pg["imageinfo"][0]; m = ii["extmetadata"]; g = lambda k: re.sub("<[^>]+>", "", m.get(k, {}).get("value", "")).strip()
            out.append(dict(title=pg["title"], w=ii["width"], h=ii["height"], url=ii["url"], lic=g("LicenseShortName"), artist=g("Artist")[:80], credit=g("Credit")[:80], desc=g("ImageDescription")[:140], date=g("DateTimeOriginal")[:40]))
        time.sleep(3)
    return out
def cat(name, kind="file"):
    r = api(action="query", list="categorymembers", cmtitle="Category:" + name, cmtype=kind, cmlimit=200)
    return [m["title"] for m in r["query"]["categorymembers"]]
