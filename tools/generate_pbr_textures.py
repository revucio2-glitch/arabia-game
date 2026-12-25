#!/usr/bin/env python3
"""
ARABIA - Die verlorene Sprache
Erzeugt nahtlose 512x512 PBR-Textursets (Albedo, Roughness, Normal-Map) 100 % offline
mit NumPy & Pillow fuer den direkten glTF-2.0-Export (.glb) in Blender 4.x und Godot 4:
  - sandstone (Arabischer Quader-Sandstein mit Fugen & Verwitterung)
  - zellige   (8-zackiges Rub-el-Hizb Tuerkis/Gold-Mosaik)
  - cedar     (Geschnitztes Zedernholz mit Maserung & Bretterfugen)
  - brass     (Gehammertes antikes Messing mit feiner Patina)
  - fabric    (Gewebter Basar-Stoff in Karminrot, Gold & Creme)
  - marble    (Cremefarbener geaderter Palast-Marmor)
"""

from __future__ import annotations

import math
from pathlib import Path
import numpy as np
from PIL import Image

SIZE = 512


def tileable_noise(seed: int, freq: int, size: int = SIZE) -> np.ndarray:
    """Erzeugt nahtlos kachelbares Value-Noise via bilinearer Interpolation."""
    rng = np.random.default_rng(seed)
    grid = rng.random((freq, freq), dtype=np.float32)
    y = np.linspace(0, freq, size, endpoint=False, dtype=np.float32)
    x = np.linspace(0, freq, size, endpoint=False, dtype=np.float32)
    x0 = np.floor(x).astype(np.int32) % freq
    y0 = np.floor(y).astype(np.int32) % freq
    x1 = (x0 + 1) % freq
    y1 = (y0 + 1) % freq
    sx = (x - np.floor(x))
    sy = (y - np.floor(y))
    sx = sx * sx * (3.0 - 2.0 * sx)
    sy = sy * sy * (3.0 - 2.0 * sy)

    n00 = grid[np.ix_(y0, x0)]
    n10 = grid[np.ix_(y0, x1)]
    n01 = grid[np.ix_(y1, x0)]
    n11 = grid[np.ix_(y1, x1)]
    nx0 = n00 * (1.0 - sx[None, :]) + n10 * sx[None, :]
    nx1 = n01 * (1.0 - sx[None, :]) + n11 * sx[None, :]
    return nx0 * (1.0 - sy[:, None]) + nx1 * sy[:, None]


def fbm(seed: int, octaves: list[tuple[int, float]]) -> np.ndarray:
    acc = np.zeros((SIZE, SIZE), dtype=np.float32)
    wsum = 0.0
    for i, (freq, w) in enumerate(octaves):
        acc += tileable_noise(seed + i * 37, freq) * w
        wsum += w
    return acc / max(wsum, 1e-6)


def height_to_normal(height: np.ndarray, strength: float = 3.0) -> np.ndarray:
    """Konvertiert eine kachelbare Hoehenkarte (0..1) in eine OpenGL Tangent-Space Normal-Map."""
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * strength
    nx = -dx
    ny = -dy
    nz = np.ones_like(height, dtype=np.float32)
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    rgb = np.stack([(nx * inv * 0.5 + 0.5), (ny * inv * 0.5 + 0.5), (nz * inv * 0.5 + 0.5)], axis=-1)
    return np.clip(rgb * 255.0, 0, 255).astype(np.uint8)


def save_set(out_dir: Path, name: str, albedo_rgb: np.ndarray, rough: np.ndarray, height: np.ndarray, normal_strength: float) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    Image.fromarray(np.clip(albedo_rgb * 255.0, 0, 255).astype(np.uint8), "RGB").save(out_dir / f"{name}_albedo.png", optimize=True)
    Image.fromarray(np.clip(rough * 255.0, 0, 255).astype(np.uint8), "L").save(out_dir / f"{name}_roughness.png", optimize=True)
    Image.fromarray(height_to_normal(height, normal_strength), "RGB").save(out_dir / f"{name}_normal.png", optimize=True)


def gen_sandstone(out_dir: Path) -> None:
    # Warmer arabischer Quader-Sandstein mit versetzten Reihen & Moertelfugen
    rows, cols = 8, 4
    yy, xx = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32) / SIZE
    row_idx = np.floor(yy * rows).astype(np.int32)
    x_shift = (xx * cols + (row_idx % 2) * 0.5) % cols
    col_idx = np.floor(x_shift).astype(np.int32)

    fy = (yy * rows) % 1.0
    fx = x_shift % 1.0
    mortar = ((fy < 0.045) | (fy > 0.955) | (fx < 0.025) | (fx > 0.975)).astype(np.float32)
    # Sanfte Kanten-Abfasung an den Steinfugen
    edge_y = np.minimum(fy, 1.0 - fy)
    edge_x = np.minimum(fx, 1.0 - fx)
    bevel = np.clip(np.minimum(edge_y / 0.08, edge_x / 0.045), 0.0, 1.0)

    rng = np.random.default_rng(101)
    block_tone = rng.uniform(-0.06, 0.06, size=(rows, cols)).astype(np.float32)
    tone_map = block_tone[row_idx % rows, col_idx % cols]

    grain = fbm(11, [(8, 0.45), (24, 0.30), (64, 0.18), (128, 0.07)])
    sand_col = np.stack([
        0.79 + tone_map + (grain - 0.5) * 0.14,
        0.65 + tone_map * 0.9 + (grain - 0.5) * 0.12,
        0.46 + tone_map * 0.7 + (grain - 0.5) * 0.09,
    ], axis=-1)
    mortar_col = np.array([0.48, 0.39, 0.28], dtype=np.float32)[None, None, :]
    albedo = sand_col * (1.0 - mortar[:, :, None] * 0.75) + mortar_col * (mortar[:, :, None] * 0.75)
    height = bevel * (0.65 + 0.35 * grain) * (1.0 - mortar * 0.7)
    rough = np.clip(0.76 + 0.16 * grain + mortar * 0.14, 0.4, 0.98)
    save_set(out_dir, "sandstone", albedo, rough, height, 4.5)


def gen_zellige(out_dir: Path) -> None:
    # Authentisches 8-zackiges Rub-el-Hizb Zellige-Kachelmosaik (Tuerkis, Kobalt, Creme, Gold)
    tiles = 4
    yy, xx = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32) / SIZE
    u = ((xx * tiles) % 1.0) * 2.0 - 1.0
    v = ((yy * tiles) % 1.0) * 2.0 - 1.0

    # Zwei um 45 Grad gedrehte Quadrate -> 8-zackiger Stern (Rub el Hizb)
    sq1 = np.maximum(np.abs(u), np.abs(v))
    ru = (u + v) * 0.70710678
    rv = (-u + v) * 0.70710678
    sq2 = np.maximum(np.abs(ru), np.abs(rv))
    star = np.minimum(sq1, sq2)

    inner_star = star < 0.44
    mid_ring = (star >= 0.44) & (star < 0.62)
    outer_border = (np.abs(u) > 0.91) | (np.abs(v) > 0.91)
    grout = (np.abs(star - 0.44) < 0.032) | (np.abs(star - 0.62) < 0.032) | (np.abs(u) > 0.955) | (np.abs(v) > 0.955)

    glaze = fbm(22, [(16, 0.5), (48, 0.3), (96, 0.2)])
    albedo = np.zeros((SIZE, SIZE, 3), dtype=np.float32)
    albedo[:, :] = [0.09, 0.43, 0.48]                 # Tuerkis-Grundkachel
    albedo[mid_ring] = [0.92, 0.87, 0.74]             # Elfenbein-Sternrahmen
    albedo[inner_star] = [0.10, 0.22, 0.48]           # Tiefes Kobaltblau im Zentrum
    albedo[star < 0.20] = [0.85, 0.66, 0.24]          # Goldener Kern
    albedo[outer_border] = [0.14, 0.30, 0.44]         # Dunkler Mosaikrand
    albedo += (glaze[:, :, None] - 0.5) * 0.08
    albedo[grout] = [0.76, 0.70, 0.58]                # Heller Fugenmoertel

    height = np.where(grout, 0.15, 0.82 + 0.12 * glaze)
    rough = np.where(grout, 0.88, 0.16 + 0.10 * glaze)
    save_set(out_dir, "zellige", albedo, rough, height, 4.0)


def gen_cedar(out_dir: Path) -> None:
    yy, xx = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32) / SIZE
    n = fbm(33, [(4, 0.45), (16, 0.35), (48, 0.20)])
    rings = np.sin((xx * 18.0 + n * 5.2) * 2.0 * math.pi) * 0.5 + 0.5
    fine = fbm(39, [(32, 0.5), (96, 0.5)])
    planks = 6
    fx = (xx * planks) % 1.0
    seam = ((fx < 0.018) | (fx > 0.982)).astype(np.float32)

    albedo = np.stack([
        0.34 + 0.13 * rings + (fine - 0.5) * 0.06,
        0.19 + 0.08 * rings + (fine - 0.5) * 0.04,
        0.10 + 0.04 * rings + (fine - 0.5) * 0.02,
    ], axis=-1) * (1.0 - seam[:, :, None] * 0.55)
    height = (0.55 + 0.30 * rings + 0.15 * fine) * (1.0 - seam * 0.8)
    rough = np.clip(0.58 + 0.18 * (1.0 - rings) + seam * 0.25, 0.3, 0.95)
    save_set(out_dir, "cedar", albedo, rough, height, 3.2)


def gen_brass(out_dir: Path) -> None:
    hammer = fbm(44, [(12, 0.5), (32, 0.35), (96, 0.15)])
    brush = fbm(49, [(64, 0.6), (128, 0.4)])
    albedo = np.stack([
        0.84 + (hammer - 0.5) * 0.14,
        0.65 + (hammer - 0.5) * 0.12,
        0.24 + (hammer - 0.5) * 0.08,
    ], axis=-1)
    height = 0.55 + 0.35 * hammer + 0.10 * brush
    rough = np.clip(0.22 + 0.20 * (1.0 - hammer) + 0.08 * brush, 0.12, 0.55)
    save_set(out_dir, "brass", albedo, rough, height, 2.2)


def gen_fabric(out_dir: Path) -> None:
    yy, xx = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32) / SIZE
    weave = (np.sin(xx * SIZE * 0.8) * np.sin(yy * SIZE * 0.8)) * 0.5 + 0.5
    n = fbm(55, [(8, 0.5), (32, 0.5)])
    stripe_pos = (xx * 6.0) % 1.0
    gold_stripe = (np.abs(stripe_pos - 0.12) < 0.04) | (np.abs(stripe_pos - 0.88) < 0.04)
    cream_stripe = (stripe_pos > 0.20) & (stripe_pos < 0.34)

    albedo = np.zeros((SIZE, SIZE, 3), dtype=np.float32)
    albedo[:, :] = [0.64, 0.14, 0.12]      # Sattes Basar-Karminrot
    albedo[cream_stripe] = [0.89, 0.82, 0.66]
    albedo[gold_stripe] = [0.86, 0.68, 0.25]
    albedo += (n[:, :, None] - 0.5) * 0.08 + (weave[:, :, None] - 0.5) * 0.06
    height = 0.5 + 0.28 * weave + 0.22 * n
    rough = np.clip(0.84 + 0.10 * weave, 0.6, 0.98)
    save_set(out_dir, "fabric", albedo, rough, height, 2.5)


def gen_marble(out_dir: Path) -> None:
    yy, xx = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32) / SIZE
    turb = fbm(66, [(4, 0.5), (12, 0.3), (32, 0.2)])
    vein = np.abs(np.sin((xx * 3.0 + yy * 2.0 + turb * 3.6) * math.pi))
    vein_line = np.power(1.0 - vein, 7.0)
    albedo = np.stack([
        0.93 - vein_line * 0.24,
        0.90 - vein_line * 0.25,
        0.84 - vein_line * 0.22,
    ], axis=-1)
    height = 0.8 - vein_line * 0.15 + turb * 0.05
    rough = np.clip(0.18 + vein_line * 0.18 + turb * 0.06, 0.10, 0.45)
    save_set(out_dir, "marble", albedo, rough, height, 1.4)


def main() -> None:
    root = Path(__file__).resolve().parent.parent
    out_dir = root / "assets" / "textures" / "pbr"
    gen_sandstone(out_dir)
    gen_zellige(out_dir)
    gen_cedar(out_dir)
    gen_brass(out_dir)
    gen_fabric(out_dir)
    gen_marble(out_dir)
    files = sorted(out_dir.glob("*.png"))
    total_kb = sum(p.stat().st_size for p in files) / 1024
    print(f"PBR-Texturen erzeugt: {len(files)} Maps in {out_dir.relative_to(root)} ({total_kb:.1f} KB)")


if __name__ == "__main__":
    main()
