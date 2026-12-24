"""
ARABIA - Die verlorene Sprache (Phase 3)
Blender 4.x Modularer Asset-Generator fuer Oasental & Wueste der Geheimnisse.

Ausfuehrung lokal:
    blender --background --python tools/blender_generate_phase3_kit.py

Exportiert LOD-freundliche glTF-2.0-Module (.glb) nach assets/models/:
  - mod_oasis_hearth.glb     (Arabische Kochstelle mit Kupferkessel)
  - mod_desert_well.glb      (Alter Wuestenbrunnen mit Steinrand)
  - mod_treasure_chest.glb   (Karawanen-Schatztruhe mit Messingbeschlaegen)
  - mod_star_ruin_pillar.glb (Sternenruinen-Saeule fuer B1-Wueste)
"""

from pathlib import Path
import math

try:
    import bpy
except ImportError as exc:
    raise SystemExit(
        "Dieses Skript muss direkt mit Blender ausgefuehrt werden:\n"
        "  blender --background --python tools/blender_generate_phase3_kit.py"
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


def build_oasis_hearth() -> None:
    clear_scene()
    mat_clay = make_mat("Oasis_Clay", (0.70, 0.54, 0.38, 1.0), 0.90)
    mat_copper = make_mat("Copper_Pot", (0.78, 0.42, 0.22, 1.0), 0.32, metallic=0.85)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.55))
    hearth = bpy.context.active_object
    hearth.scale = (2.1, 1.35, 1.1)
    hearth.data.materials.append(mat_clay)

    bpy.ops.mesh.primitive_cylinder_add(radius=0.38, depth=0.44, location=(0.0, 0.0, 1.32))
    pot = bpy.context.active_object
    pot.data.materials.append(mat_copper)
    export_glb("mod_oasis_hearth.glb")


def build_desert_well() -> None:
    clear_scene()
    mat_stone = make_mat("Well_Sandstone", (0.64, 0.52, 0.37, 1.0), 0.92)
    mat_wood = make_mat("Well_Cedar", (0.36, 0.22, 0.13, 1.0), 0.80)

    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=1.35, depth=1.1, location=(0.0, 0.0, 0.55))
    rim = bpy.context.active_object
    rim.data.materials.append(mat_stone)

    for side in (-1.2, 1.2):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.09, depth=2.6, location=(side, 0.0, 1.3))
        post = bpy.context.active_object
        post.data.materials.append(mat_wood)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 2.65))
    beam = bpy.context.active_object
    beam.scale = (2.8, 0.22, 0.22)
    beam.data.materials.append(mat_wood)
    export_glb("mod_desert_well.glb")


def build_treasure_chest() -> None:
    clear_scene()
    mat_wood = make_mat("Chest_Cedar", (0.34, 0.19, 0.10, 1.0), 0.74)
    mat_brass = make_mat("Chest_Brass", (0.86, 0.68, 0.24, 1.0), 0.28, metallic=0.88)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.40))
    base = bpy.context.active_object
    base.scale = (1.35, 0.88, 0.78)
    base.data.materials.append(mat_wood)

    bpy.ops.mesh.primitive_cylinder_add(
        radius=0.44, depth=1.36,
        location=(0.0, 0.0, 0.78),
        rotation=(0.0, math.radians(90.0), 0.0),
    )
    lid = bpy.context.active_object
    lid.data.materials.append(mat_brass)
    export_glb("mod_treasure_chest.glb")


def build_star_ruin_pillar() -> None:
    clear_scene()
    mat_stone = make_mat("Ruin_Sandstone", (0.68, 0.56, 0.42, 1.0), 0.91)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.25))
    plinth = bpy.context.active_object
    plinth.scale = (1.5, 1.5, 0.5)
    plinth.data.materials.append(mat_stone)

    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.52, depth=4.8, location=(0.0, 0.0, 2.8))
    shaft = bpy.context.active_object
    shaft.data.materials.append(mat_stone)
    export_glb("mod_star_ruin_pillar.glb")


if __name__ == "__main__":
    build_oasis_hearth()
    build_desert_well()
    build_treasure_chest()
    build_star_ruin_pillar()
    print("Phase-3-Blender-Kit erfolgreich exportiert.")
