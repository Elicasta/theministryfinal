#!/usr/bin/env python3
"""Crop the approved 4x4 original artwork sheet and build an uncompressed import pack."""
from PIL import Image
from pathlib import Path
import io, zipfile, urllib.request
URL = "https://cdn.creativeclaw.co/u/6bb3613b/images/6705a7c8-f09b-400d-80b4-47b8d16c6753.jpg"
NAMES = "bonds foundation honesty bridge love influence mindset growth wrong conversation rhythm clarity community established scripture texture".split()
root=Path("ad26")
out=root/"relationships-artwork"
out.mkdir(exist_ok=True)
with urllib.request.urlopen(URL, timeout=60) as r:
    raw=r.read(15000000)
im=Image.open(io.BytesIO(raw)).convert("RGB")
assert im.width>=2048 and im.height>=1360, im.size
for i,name in enumerate(NAMES):
    row,col=divmod(i,4)
    x0,x1=round(col*im.width/4),round((col+1)*im.width/4)
    y0,y1=round(row*im.height/4),round((row+1)*im.height/4)
    crop=im.crop((x0+4,y0+4,x1-4,y1-4))
    crop.thumbnail((1000,900),Image.Resampling.LANCZOS)
    crop.save(out/(name+".webp"),"WEBP",quality=79,method=6)
    assert (out/(name+".webp")).stat().st_size<450000
with zipfile.ZipFile(root/"relationships-artwork.zip","w",compression=zipfile.ZIP_STORED) as z:
    for name in NAMES:
        z.write(out/(name+".webp"),"relationships-artwork/"+name+".webp")
assert (root/"relationships-artwork.zip").stat().st_size<3000000
with zipfile.ZipFile(root/"relationships-artwork.zip") as z:
    assert z.testzip() is None and len(z.namelist())==16
print("Generated artwork", im.size, (root/"relationships-artwork.zip").stat().st_size)
