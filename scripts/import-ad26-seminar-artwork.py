#!/usr/bin/env python3
"""Validate and import the approved AD26 artwork ZIP, without arbitrary extraction."""
from pathlib import Path
from zipfile import ZipFile
import sys

root = Path(__file__).resolve().parent.parent
archive = root / "AD26_Journey_and_Word_Repository_Artwork.zip"
journey = "cover journey conversation growth fruit renewal path book clock stop think pray respond".split()
word = "cover prayer fasting holiness discipleship fellowship mission word foundation".split()
expected = {f"ad26-artwork/{name}.webp" for name in journey}
expected |= {f"ad26-artwork/light/{name}.webp" for name in journey}
expected |= {f"ad26-word-artwork/{name}.webp" for name in word}
if not archive.is_file():
    sys.exit("Upload AD26_Journey_and_Word_Repository_Artwork.zip to the repository root first.")
if archive.stat().st_size > 8_000_000:
    sys.exit("Archive exceeds 8 MB.")
with ZipFile(archive) as z:
    files = [entry for entry in z.infolist() if not entry.is_dir()]
    if len(files) != len(expected) or {f.filename for f in files} != expected:
        sys.exit("Archive must contain exactly the 35 expected named images.")
    if sum(f.file_size for f in files) > 8_000_000:
        sys.exit("Uncompressed artwork exceeds 8 MB.")
    images = {}
    for f in files:
        if not 12 <= f.file_size <= 1_500_000:
            sys.exit(f"Invalid artwork size: {f.filename}")
        data = z.read(f)
        if data[:4] != b"RIFF" or data[8:12] != b"WEBP":
            sys.exit(f"Invalid WebP: {f.filename}")
        images[f.filename] = data
for name, data in images.items():
    dest = root / name
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(data)
print(f"Imported {len(images)} approved AD26 artwork images.")
