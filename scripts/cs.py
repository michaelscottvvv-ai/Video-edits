import sys, time; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from commons_lib import *
for q in sys.argv[1:]:
    print("#####", q, flush=True)
    r = api(action="query", list="search", srsearch=q, srnamespace=6, srlimit=14)
    t = [x["title"] for x in r["query"]["search"]]
    for f in info(t): print(f"{f['title']} | {f['w']}x{f['h']} | {f['lic']} | {f['artist'][:40]} | {f['date'][:22]} | {f['desc'][:80]}", flush=True)
    time.sleep(5)
