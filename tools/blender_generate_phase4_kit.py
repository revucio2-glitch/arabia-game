"""
ARABIA - Die verlorene Sprache (Phase 4)
Blender 4.x Modularer Asset-Generator fuer Palast des Wissens & Koenigreich der Meister.

Ausfuehrung lokal:
    blender --background --python tools/blender_generate_phase4_kit.py

Exportiert LOD-freundliche glTF-2.0-Module (.glb) nach assets/models/:
  - mod_manuscript_lectern.glb  (Geschnitztes Bibliotheks-Lesepult mit Schriftrolle)
  - mod_observatory_dome.glb    (Goldene Sternwarten-Kuppel auf Marmor-Ring)
  - mod_fast_travel_waystone.glb (Lapislazuli-Schnellreise-Wegstein)
  - mod_master_obelisk.glb      (Goldener Obelisk der wiederhergestellten Sprache)
"""

from pathlib import Path
import math

try:
    import bpy
except ImportError as exc:
    raise SystemExit(
        "Dieses Skript muss direkt mit Blender ausgefuehrt werden:\n"
        "  blender --background --python tools/blender_generate_phase4_kit.py"
    ) from exc

OUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "models"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name: str, rgba: tuple[float, float, float, float], rough: float, metallic: float = 0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Roughness"].default_value = rough
        bsdf.inputs["Metallic"].default_value = metallic
    return mat


def export_glb(filename: str) -> None:
    target = OUT_DIR / filename
    bpy.ops.export_scene.gltf(
        filepath=str(target),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_materials="EXPORT",
    )
    print(f"Exportiert: {target}")


def build_manuscript_lectern() -> None:
    clear_scene()
    mat_wood = make_mat("Library_Cedar", (0.36, 0.22, 0.13, 1.0), 0.72)
    mat_parchment = make_mat("Scroll_Parchment", (0.93, 0.86, 0.68, 1.0), 0.88)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.55))
    stand = bpy.context.active_object
    stand.scale = (0.78, 0.58, 1.1)
    stand.data.materials.append(mat_wood)

    bpy.ops.mesh.primitive_cube_add(
        size=1.0,
        location=(0.0, 0.0, 1.18),
        rotation=(math.radians(18.0), 0.0, 0.0),
    )
    desk = bpy.context.active_object
    desk.scale = (0.92, 0.68, 0.08)
    desk.data.materials.append(mat_wood)

    bpy.ops.mesh.primitive_cube_add(
        size=1.0,
        location=(0.0, 0.0, 1.24),
        rotation=(math.radians(18.0), 0.0, 0.0),
    )
    scroll = bpy.context.active_object
    scroll.scale = (0.76, 0.52, 0.03)
    scroll.data.materials.append(mat_parchment)
    export_glb("mod_manuscript_lectern.glb")


def build_observatory_dome() -> None:
    clear_scene()
    mat_marble = make_mat("Palace_Marble", (0.92, 0.89, 0.82, 1.0), 0.42)
    mat_gold = make_mat("Observatory_Gold", (0.88, 0.70, 0.24, 1.0), 0.28, metallic=0.84)

    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=6.4, depth=2.6, location=(0.0, 0.0, 1.3))
    ring = bpy.context.active_object
    ring.data.materials.append(mat_marble)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=6.1, location=(0.0, 0.0, 3.0))
    dome = bpy.context.active_object
    dome.data.materials.append(mat_gold)
    export_glb("mod_observatory_dome.glb")


def build_fast_travel_waystone() -> None:
    clear_scene()
    mat_lapis = make_mat("Waystone_Lapis", (0.14, 0.28, 0.56, 1.0), 0.40)
    mat_gold = make_mat("Waystone_Gold", (0.88, 0.70, 0.24, 1.0), 0.28, metallic=0.85)

    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.62, radius2=0.22, depth=2.2, location=(0.0, 0.0, 1.1))
    stone = bpy.context.active_object
    stone.data.materials.append(mat_lapis)

    bpy.ops.mesh.primitive_torus_add(major_radius=0.50, minor_radius=0.05, location=(0.0, 0.0, 1.4))
    ring = bpy.context.active_object
    ring.data.materials.append(mat_gold)
    export_glb("mod_fast_travel_waystone.glb")


def build_master_obelisk() -> None:
    clear_scene()
    mat_marble = make_mat("Citadel_Marble", (0.92, 0.89, 0.82, 1.0), 0.38)
    mat_gold = make_mat("Master_Gold", (0.90, 0.74, 0.26, 1.0), 0.24, metallic=0.88)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.5))
    base = bpy.context.active_object
    base.scale = (2.8, 2.8, 1.0)
    base.data.materials.append(mat_marble)

    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=1.15, radius2=0.45, depth=7.5, location=(0.0, 0.0, 4.75))
    shaft = bpy.context.active_object
    shaft.data.materials.append(mat_gold)
    export_glb("mod_master_obelisk.glb")


if __name__ == "__main__":
    build_manuscript_lectern()
    build_observatory_dome()
    build_fast_travel_waystone()
    build_master_obelisk()
    print("Phase-4-Blender-Kit erfolgreich exportiert.")
