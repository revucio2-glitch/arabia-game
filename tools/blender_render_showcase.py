"""
ARABIA - Die verlorene Sprache
Rendert eine 3D-Studio-Uebersicht aller gebackenen .glb-Modelle aus assets/models/
direkt mit Blender 4.x Cycles (CPU, headless).

Ausfuehrung:
    blender --background --python tools/blender_render_showcase.py -- <ausgabepfad.png>
"""

import math
import sys
from pathlib import Path
import bpy
from mathutils import Vector

root = Path(__file__).resolve().parent.parent
models_dir = root / "assets" / "models"
out_path = Path(sys.argv[sys.argv.index("--") + 1]) if "--" in sys.argv else (root / "docs" / "blender_3d_kit_showcase.png")
out_path.parent.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 32
scene.cycles.use_denoising = False
scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.image_settings.file_format = "PNG"
scene.view_settings.view_transform = "AgX"

# Warm golden Arabian desert sky
world = bpy.data.worlds.new("ArabiaSky")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs["Color"].default_value = (0.78, 0.62, 0.42, 1.0)
    bg.inputs["Strength"].default_value = 0.75

# Sandstein-Studio-Boden
bpy.ops.mesh.primitive_plane_add(size=90.0, location=(0.0, 0.0, 0.0))
floor = bpy.context.active_object
fmat = bpy.data.materials.new("DesertFloor")
fmat.use_nodes = True
fbsdf = fmat.node_tree.nodes.get("Principled BSDF")
if fbsdf:
    fbsdf.inputs["Base Color"].default_value = (0.74, 0.60, 0.43, 1.0)
    fbsdf.inputs["Roughness"].default_value = 0.88
floor.data.materials.append(fmat)

# Alle 16 .glb-Modelle importieren und in einem 4x4 Raster ausrichten
glbs = sorted(models_dir.glob("*.glb"))
cols = 4
rows = max(1, math.ceil(len(glbs) / cols))
spacing_x = 5.6
spacing_y = 5.4

for idx, glb in enumerate(glbs):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(glb))
    imported = [o for o in bpy.data.objects if o not in before]
    roots = [o for o in imported if o.parent not in imported]

    row = idx // cols
    col = idx % cols
    tx = (col - (cols - 1) / 2.0) * spacing_x
    ty = (row - (rows - 1) / 2.0) * spacing_y

    # Normalisiere Hoehe leicht fuer saubere Uebersicht, behalte Proportionen
    parent_empty = bpy.data.objects.new(glb.stem, None)
    scene.collection.objects.link(parent_empty)
    parent_empty.location = (tx, ty, 0.0)
    for r in roots:
        r.parent = parent_empty

    bpy.context.view_layer.update()
    max_dim = 0.1
    for o in imported:
        if o.type == "MESH":
            for corner in o.bound_box:
                wc = o.matrix_world @ Vector(corner)
                max_dim = max(max_dim, abs(wc.x - tx), abs(wc.y - ty), wc.z)
    if max_dim > 2.5:
        s = 2.35 / max_dim
        parent_empty.scale = (s, s, s)
    parent_empty.rotation_euler = (0.0, 0.0, math.radians(-24.0))

# Warme Sonne + kuehles Himmels-Fill-Light
bpy.ops.object.light_add(type="SUN", location=(12.0, -14.0, 18.0))
sun = bpy.context.active_object
sun.data.energy = 4.6
sun.data.color = (1.0, 0.91, 0.75)
sun.rotation_euler = (math.radians(46.0), math.radians(12.0), math.radians(32.0))

bpy.ops.object.light_add(type="AREA", location=(-14.0, -10.0, 12.0))
fill = bpy.context.active_object
fill.data.energy = 1500.0
fill.data.size = 10.0
fill.data.color = (0.68, 0.84, 1.0)
fill.rotation_euler = (math.radians(55.0), 0.0, math.radians(-45.0))

# Kamera fuer isometrische Hero-Perspektive ueber alle 16 Modelle
bpy.ops.object.camera_add(location=(0.0, -23.5, 17.5))
cam = bpy.context.active_object
cam.data.lens = 38.0
direction = Vector((0.0, -0.2, 0.7)) - cam.location
cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
scene.camera = cam

scene.render.filepath = str(out_path)
bpy.ops.render.render(write_still=True)
print(f"3D-Studio-Showcase gerendert ({len(glbs)} Modelle): {out_path}")
