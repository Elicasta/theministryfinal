#!/usr/bin/env python3
"""Build the dual-mode Journey-inspired artwork pack."""
from PIL import Image
from pathlib import Path
import io, zipfile, urllib.request
URLS={
"dark":"https://cdn.creativeclaw.co/u/6bb3613b/images/7b1d6672-c693-4c3e-bfd3-572eb186f60b.jpg",
"light":"https://cdn.creativeclaw.co/u/6bb3613b/images/71885701-f85c-45c1-87b6-5ea0d8a8ef3a.jpg"
}
NAMES="cover honesty bridge love influence mindset growth conversation scripture".split()
root=Path("ad26");out=root/"relationships-artwork";out.mkdir(exist_ok=True)
for mode,url in URLS.items():
    folder=out/mode;folder.mkdir(exist_ok=True)
    with urllib.request.urlopen(url,timeout=60) as response: raw=response.read(15000000)
    im=Image.open(io.BytesIO(raw)).convert("RGB")
    assert im.width>=1300 and im.height>=900,im.size
    for i,name in enumerate(NAMES):
        row,col=divmod(i,3)
        x0,x1=round(col*im.width/3),round((col+1)*im.width/3)
        y0,y1=round(row*im.height/3),round((row+1)*im.height/3)
        crop=im.crop((x0+3,y0+3,x1-3,y1-3))
        crop.thumbnail((1200,1000),Image.Resampling.LANCZOS)
        crop.save(folder/(name+".webp"),"WEBP",quality=86,method=6)
        assert (folder/(name+".webp")).stat().st_size<450000
with zipfile.ZipFile(root/"relationships-artwork.zip","w",compression=zipfile.ZIP_STORED) as z:
    for mode in URLS:
        for name in NAMES:z.write(out/mode/(name+".webp"),"relationships-artwork/"+mode+"/"+name+".webp")
assert (root/"relationships-artwork.zip").stat().st_size<3300000
with zipfile.ZipFile(root/"relationships-artwork.zip") as z: assert z.testzip() is None and len(z.namelist())==18
for old in out.glob("*.webp"): old.unlink()
print("Dual mode artwork:",(root/"relationships-artwork.zip").stat().st_size,"bytes")
