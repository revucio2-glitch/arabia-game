"""
ARABIA - Die verlorene Sprache
Blender 4.x Modularer 3D-Architektur-Generator (kostenlos, 100 % lokal).

Ausfuehrung auf deinem PC (RTX 3060 / 16 GB RAM):
    blender --background --python tools/blender_generate_modular_kit.py

Erzeugt realistische, LOD-freundliche Sandstein- & Zedernholz-Module als glTF 2.0 (.glb)
direkt nach assets/models/ fuer den direkten Import in Godot 4 (PC & Android).
"""

from pathlib import Path
import math

try:
    import bpy
    import bmesh
except ImportError as exc:
    raise SystemExit(
        "Dieses Skript muss direkt mit Blender ausgefuehrt werden:\n"
        "  blender --background --python tools/blender_generate_modular_kit.py"
    ) from exc


OUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "models"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_pbr_material(name: str, base_color: tuple[float, float, float, float], roughness: float, metallic: float = 0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = base_color
        bsdf.inputs["Roughness"].default_value = roughness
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


def build_sandstone_archway() -> None:
    clear_scene()
    mat_stone = make_pbr_material("Sandstone_Trim", (0.76, 0.62, 0.44, 1.0), 0.88)
    mat_accent = make_pbr_material("Sandstone_Carved", (0.62, 0.48, 0.34, 1.0), 0.90)

    # Zwei Pfeiler mit Sockel + Kapitell
    for side in (-1.0, 1.0):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(side * 2.4, 0.0, 2.2))
        pillar = bpy.context.active_object
        pillar.scale = (1.1, 1.3, 4.4)
        pillar.data.materials.append(mat_stone)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(side * 2.4, 0.0, 0.25))
        plinth = bpy.context.active_object
        plinth.scale = (1.35, 1.55, 0.5)
        plinth.data.materials.append(mat_accent)

    # Geschnitzter Obersturz mit Spitzbogen-Andeutung
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 4.8))
    lintel = bpy.context.active_object
    lintel.scale = (6.2, 1.45, 1.0)
    lintel.data.materials.append(mat_accent)

    export_glb("mod_sandstone_archway.glb")


def build_letter_stele() -> None:
    clear_scene()
    mat_stone = make_pbr_material("Stele_Sandstone", (0.68, 0.55, 0.40, 1.0), 0.86)
    mat_brass = make_pbr_material("Stele_Brass", (0.82, 0.64, 0.25, 1.0), 0.34, metallic=0.85)

    # Abgestufter Sockel + abgerundete Steintafel
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.15))
    base = bpy.context.active_object
    base.scale = (1.15, 0.72, 0.30)
    base.data.materials.append(mat_stone)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.82))
    body = bpy.context.active_object
    body.scale = (0.85, 0.42, 1.15)
    body.data.materials.append(mat_stone)

    # Messing-Inlays fuer die leuchtende Buchstaben-Fassung
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.34,
        minor_radius=0.035,
        location=(0.0, 0.0, 1.85),
        rotation=(math.radians(90.0), 0.0, 0.0),
    )
    ring = bpy.context.active_object
    ring.data.materials.append(mat_brass)

    export_glb("mod_letter_stele.glb")


def build_market_stall() -> None:
    clear_scene()
    mat_wood = make_pbr_material("Cedar_Wood", (0.36, 0.22, 0.13, 1.0), 0.78)
    mat_cloth = make_pbr_material("Bazaar_Cloth", (0.72, 0.26, 0.16, 1.0), 0.94)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.55))
    counter = bpy.context.active_object
    counter.scale = (1.6, 3.8, 1.1)
    counter.data.materials.append(mat_wood)

    for x in (-0.7, 0.7):
        for y in (-1.75, 1.75):
            bpy.ops.mesh.primitive_cylinder_add(radius=0.07, depth=2.7, location=(x, y, 1.35))
            post = bpy.context.active_object
            post.data.materials.append(mat_wood)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 2.75), rotation=(0.0, math.radians(8.0), 0.0))
    canopy = bpy.context.active_object
    canopy.scale = (2.4, 4.2, 0.10)
    canopy.data.materials.append(mat_cloth)

    export_glb("mod_market_stall.glb")


if __name__ == "__main__":
    build_sandstone_archway()
    build_letter_stele()
    build_market_stall()
    print("Alle modularen 3D-Baukasten-Assets erfolgreich als GLB exportiert.")
