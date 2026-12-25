#!/usr/bin/env python3
"""
ARABIA - Die verlorene Sprache
Erzeugt mobil- & webfreundliche glTF-2.0-Kopien (.glb) aus assets/models/ nach web_preview/models/.
Re-komprimiert eingebettete 512px PNG-Texturen zu scharfen 384px JPEG-Texturen (Qualitaet 88)
direkt im glTF-Binary-Container – Geometrie, Normals, UVs und PBR-Materialien bleiben 100 % identisch,
waehrend die Dateigroesse um ~80 % sinkt (perfekt fuer Offline-PWA & schnelles mobiles Laden).
"""

from __future__ import annotations

import io
import json
import struct
from pathlib import Path
from PIL import Image

GLB_MAGIC = b"glTF"
CHUNK_JSON = 0x4E4F534A
CHUNK_BIN = 0x004E4942


def pad4(data: bytes, pad_byte: bytes = b"\x00") -> bytes:
    rem = len(data) % 4
    return data if rem == 0 else data + pad_byte * (4 - rem)


def optimize_glb(src: Path, dst: Path, max_dim: int = 384, jpeg_quality: int = 88) -> tuple[int, int]:
    raw = src.read_bytes()
    magic, version, total_len = struct.unpack_from("<4sII", raw, 0)
    if magic != GLB_MAGIC or version != 2:
        raise ValueError(f"Ungueltige GLB-Datei: {src}")

    offset = 12
    json_len, json_type = struct.unpack_from("<II", raw, offset)
    offset += 8
    assert json_type == CHUNK_JSON
    gltf = json.loads(raw[offset : offset + json_len].decode("utf-8"))
    offset += json_len

    bin_len, bin_type = struct.unpack_from("<II", raw, offset)
    offset += 8
    assert bin_type == CHUNK_BIN
    bin_data = raw[offset : offset + bin_len]

    buffer_views = gltf.get("bufferViews", [])
    images = gltf.get("images", [])
    image_bv_indices = {img["bufferView"]: img for img in images if "bufferView" in img}

    new_bin = bytearray()
    for idx, bv in enumerate(buffer_views):
        bv_off = bv.get("byteOffset", 0)
        bv_len = bv["byteLength"]
        chunk = bin_data[bv_off : bv_off + bv_len]

        if idx in image_bv_indices:
            img_meta = image_bv_indices[idx]
            try:
                im = Image.open(io.BytesIO(chunk))
                has_alpha = im.mode in ("RGBA", "LA") and (im.getextrema()[-1][0] < 255)
                if max(im.size) > max_dim:
                    im.thumbnail((max_dim, max_dim), Image.LANCZOS)
                buf = io.BytesIO()
                if has_alpha:
                    im.save(buf, format="PNG", optimize=True)
                    img_meta["mimeType"] = "image/png"
                else:
                    im.convert("RGB").save(buf, format="JPEG", quality=jpeg_quality, optimize=True)
                    img_meta["mimeType"] = "image/jpeg"
                chunk = buf.getvalue()
            except Exception:
                pass

        # 4-Byte-Alignment sicherstellen
        while len(new_bin) % 4 != 0:
            new_bin.append(0)
        bv["byteOffset"] = len(new_bin)
        bv["byteLength"] = len(chunk)
        new_bin.extend(chunk)

    while len(new_bin) % 4 != 0:
        new_bin.append(0)

    if gltf.get("buffers"):
        gltf["buffers"][0]["byteLength"] = len(new_bin)

    json_bytes = pad4(json.dumps(gltf, separators=(",", ":")).encode("utf-8"), b" ")
    bin_bytes = bytes(new_bin)
    out_len = 12 + 8 + len(json_bytes) + 8 + len(bin_bytes)

    out = bytearray()
    out.extend(struct.pack("<4sII", GLB_MAGIC, 2, out_len))
    out.extend(struct.pack("<II", len(json_bytes), CHUNK_JSON))
    out.extend(json_bytes)
    out.extend(struct.pack("<II", len(bin_bytes), CHUNK_BIN))
    out.extend(bin_bytes)

    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_bytes(bytes(out))
    return len(raw), len(out)


def main() -> None:
    root = Path(__file__).resolve().parent.parent
    src_dir = root / "assets" / "models"
    dst_dir = root / "web_preview" / "models"
    dst_dir.mkdir(parents=True, exist_ok=True)

    tot_in = 0
    tot_out = 0
    for src in sorted(src_dir.glob("*.glb")):
        dst = dst_dir / src.name
        s_in, s_out = optimize_glb(src, dst)
        tot_in += s_in
        tot_out += s_out
        print(f"Web-GLB: {src.name:32s} {s_in / 1024:7.1f} KB -> {s_out / 1024:6.1f} KB")

    print(f"Gesamt: {tot_in / 1024 / 1024:.2f} MB -> {tot_out / 1024 / 1024:.2f} MB ({(1 - tot_out / tot_in) * 100:.1f}% kleiner)")


if __name__ == "__main__":
    main()
