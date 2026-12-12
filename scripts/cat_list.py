import sys; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from commons_lib import *
for name in sys.argv[1:]:
    print("=== Category:", name); print(" subcats:", cat(name, "subcat")[:40]); files = cat(name)
    for f in info(files[:60]): print(f"{f['title']} | {f['w']}x{f['h']} | {f['lic']} | {f['artist']} | {f['date']} | {f['desc'][:90]}")
