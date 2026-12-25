"""
ARABIA - Die verlorene Sprache (Phase 5 / v1.6.0)
Blender 4.x Modularer Asset-Generator fuer die neuen 3D-Regionen:
Hafen der Seefahrer, Sternen-Observatorium, Karawanserei, Alte Universitaet & Himmelsbruecke.

Ausfuehrung lokal:
    blender --background --python tools/blender_generate_phase5_kit.py

Exportiert LOD-freundliche glTF-2.0-Module (.glb) nach assets/models/:
  - mod_dhow_boat.glb            (Arabische Dhau mit Lateinsegel)
  - mod_brass_astrolabe.glb      (Messing-Armillarsphaere & Astrolabium auf Marmor-Stele)
  - mod_caravanserai_fountain.glb (Achteckiger Sandstein-Hofbrunnen)
  - mod_sky_bridge_arch.glb      (Monumentaler Wolkenbruecken-Bogen mit Laternen)
"""

from pathlib import Path
import math

try:
    import bpy
except ImportError as exc:
    raise SystemExit(
        "Dieses Skript muss direkt mit Blender ausgefuehrt werden:\n"
        "  blender --background --python tools/blender_generate_phase5_kit.py"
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


def build_dhow_boat() -> None:
    clear_scene()
    mat_wood = make_mat("Dhow_Teak", (0.34, 0.20, 0.11, 1.0), 0.74)
    mat_sail = make_mat("Lateen_Canvas", (0.94, 0.89, 0.76, 1.0), 0.90)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.45))
    hull = bpy.context.active_object
    hull.scale = (1.6, 4.8, 0.7)
    hull.data.materials.append(mat_wood)

    bpy.ops.mesh.primitive_cylinder_add(radius=0.07, depth=4.6, location=(0.0, 0.3, 2.5))
    mast = bpy.context.active_object
    mast.data.materials.append(mat_wood)

    bpy.ops.mesh.primitive_cone_add(
        vertices=3,
        radius1=1.9,
        depth=3.6,
        location=(0.0, -0.1, 2.8),
        rotation=(math.radians(14.0), 0.0, 0.0),
    )
    sail = bpy.context.active_object
    sail.scale = (0.18, 1.2, 1.0)
    sail.data.materials.append(mat_sail)
    export_glb("mod_dhow_boat.glb")


def build_brass_astrolabe() -> None:
    clear_scene()
    mat_marble = make_mat("Obs_Marble", (0.92, 0.90, 0.85, 1.0), 0.35)
    mat_brass = make_mat("Astrolabe_Brass", (0.85, 0.68, 0.28, 1.0), 0.28, metallic=0.88)

    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.85, depth=1.1, location=(0.0, 0.0, 0.55))
    pedestal = bpy.context.active_object
    pedestal.data.materials.append(mat_marble)

    for rot in ((0.0, 0.0, 0.0), (math.radians(65.0), 0.0, math.radians(35.0)), (math.radians(90.0), math.radians(45.0), 0.0)):
        bpy.ops.mesh.primitive_torus_add(
            major_radius=0.72,
            minor_radius=0.045,
            location=(0.0, 0.0, 1.95),
            rotation=rot,
        )
        ring = bpy.context.active_object
        ring.data.materials.append(mat_brass)

    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.14, location=(0.0, 0.0, 1.95))
    core = bpy.context.active_object
    core.data.materials.append(mat_brass)
    export_glb("mod_brass_astrolabe.glb")


def build_caravanserai_fountain() -> None:
    clear_scene()
    mat_sandstone = make_mat("Caravan_Sandstone", (0.82, 0.71, 0.54, 1.0), 0.80)
    mat_water = make_mat("Fountain_Water", (0.14, 0.58, 0.62, 0.85), 0.12)

    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=1.9, depth=0.72, location=(0.0, 0.0, 0.36))
    basin = bpy.context.active_object
    basin.data.materials.append(mat_sandstone)

    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=1.62, depth=0.12, location=(0.0, 0.0, 0.68))
    water = bpy.context.active_object
    water.data.materials.append(mat_water)

    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.22, depth=1.25, location=(0.0, 0.0, 0.95))
    spout = bpy.context.active_object
    spout.data.materials.append(mat_sandstone)
    export_glb("mod_caravanserai_fountain.glb")


def build_sky_bridge_arch() -> None:
    clear_scene()
    mat_stone = make_mat("SkyBridge_Stone", (0.86, 0.76, 0.58, 1.0), 0.72)
    mat_gold = make_mat("SkyBridge_LanternGold", (0.94, 0.76, 0.34, 1.0), 0.30, metallic=0.82)

    for sx in (-3.2, 3.2):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, 0.0, 3.0))
        pillar = bpy.context.active_object
        pillar.scale = (1.1, 1.1, 6.0)
        pillar.data.materials.append(mat_stone)

        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.32, location=(sx, 0.0, 6.35))
        finial = bpy.context.active_object
        finial.data.materials.append(mat_gold)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 5.4))
    lintel = bpy.context.active_object
    lintel.scale = (7.4, 1.25, 1.2)
    lintel.data.materials.append(mat_stone)
    export_glb("mod_sky_bridge_arch.glb")


if __name__ == "__main__":
    build_dhow_boat()
    build_brass_astrolabe()
    build_caravanserai_fountain()
    build_sky_bridge_arch()
    print("Phase-5 Blender-Kit vollstaendig exportiert.")
