#!/usr/bin/env python3
"""Search Wikimedia Commons (free API) and print file, license, author, size. Usage: commons_search.py "query" [limit]"""
import sys, json, urllib.request, urllib.parse, re
q = sys.argv[1]; lim = sys.argv[2] if len(sys.argv) > 2 else "12"
def api(**p):
    p["format"] = "json"
    req = urllib.request.Request("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p), headers={"User-Agent": "video-edits-research/1.0"})
    return json.load(urllib.request.urlopen(req, timeout=30))
r = api(action="query", generator="search", gsrsearch=q, gsrnamespace=6, gsrlimit=lim, prop="imageinfo", iiprop="url|size|extmetadata", iiurlwidth=400)
for pg in sorted(r.get("query", {}).get("pages", {}).values(), key=lambda x: x.get("index", 0)):
    ii = pg["imageinfo"][0]; m = ii["extmetadata"]
    g = lambda k: re.sub("<[^>]+>", "", m.get(k, {}).get("value", ""))[:70]
    print(f"{pg['title']} | {ii['width']}x{ii['height']} | {g('LicenseShortName')} | {g('Artist')} | {g('Credit')[:40]}")
