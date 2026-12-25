"""
ARABIA - Die verlorene Sprache
Rendert hochaufloesende Studio-Nahaufnahmen (Blender 4.x Cycles) der HQ-PBR
Hero-Modelle fuer Qualitaetspruefung & Vorher-Nachher-Vergleich und sammelt
exakte Dreiecks- und Textur-Metriken fuer alle 16 .glb-Modelle.

Ausfuehrung:
    blender --background --python-exit-code 1 --python tools/blender_render_hq_closeups.py -- <out_dir>
"""

import json
import math
import sys
from pathlib import Path
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = ROOT / "assets" / "models"
OUT_DIR = Path(sys.argv[sys.argv.index("--") + 1]) if "--" in sys.argv else (ROOT / "docs" / "hq_closeups")
OUT_DIR.mkdir(parents=True, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = False
    scene.render.resolution_x = 960
    scene.render.resolution_y = 640
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 90
    scene.view_settings.view_transform = "AgX"
    return scene


def setup_studio(scene, dark_lantern_mood=False):
    world = bpy.data.worlds.new("StudioSky")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        if dark_lantern_mood:
            bg.inputs["Color"].default_value = (0.08, 0.11, 0.19, 1.0)
            bg.inputs["Strength"].default_value = 0.55
        else:
            bg.inputs["Color"].default_value = (0.80, 0.67, 0.49, 1.0)
            bg.inputs["Strength"].default_value = 0.72

    # Warm sandstein studio backdrop plane
    bpy.ops.mesh.primitive_plane_add(size=60.0, location=(0.0, 0.0, 0.0))
    floor = bpy.context.active_object
    fmat = bpy.data.materials.new("StudioFloor")
    fmat.use_nodes = True
    fbsdf = fmat.node_tree.nodes.get("Principled BSDF")
    if fbsdf:
        if dark_lantern_mood:
            fbsdf.inputs["Base Color"].default_value = (0.16, 0.14, 0.13, 1.0)
            fbsdf.inputs["Roughness"].default_value = 0.65
        else:
            fbsdf.inputs["Base Color"].default_value = (0.68, 0.56, 0.42, 1.0)
            fbsdf.inputs["Roughness"].default_value = 0.85
    floor.data.materials.append(fmat)

    # Key sun
    bpy.ops.object.light_add(type="SUN", location=(8.0, -10.0, 12.0))
    sun = bpy.context.active_object
    sun.data.energy = 1.6 if dark_lantern_mood else 4.8
    sun.data.color = (1.0, 0.90, 0.72)
    sun.rotation_euler = (math.radians(44.0), math.radians(10.0), math.radians(34.0))

    # Cool sky fill
    bpy.ops.object.light_add(type="AREA", location=(-9.0, -7.0, 7.5))
    fill = bpy.context.active_object
    fill.data.energy = 260.0 if dark_lantern_mood else 780.0
    fill.data.size = 6.5
    fill.data.color = (0.62, 0.82, 1.0)
    fill.rotation_euler = (math.radians(52.0), 0.0, math.radians(-48.0))

    # Warm golden rim light
    bpy.ops.object.light_add(type="AREA", location=(5.0, 8.0, 6.0))
    rim = bpy.context.active_object
    rim.data.energy = 420.0 if dark_lantern_mood else 520.0
    rim.data.size = 4.5
    rim.data.color = (1.0, 0.80, 0.50)
    rim.rotation_euler = (math.radians(-58.0), 0.0, math.radians(150.0))


def measure_meshes(objs):
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    tris = 0
    verts = 0
    for o in objs:
        if o.type == "MESH":
            mesh = o.data
            verts += len(mesh.vertices)
            for p in mesh.polygons:
                tris += max(1, len(p.vertices) - 2)
            for corner in o.bound_box:
                wc = o.matrix_world @ Vector(corner)
                min_v.x = min(min_v.x, wc.x)
                min_v.y = min(min_v.y, wc.y)
                min_v.z = min(min_v.z, wc.z)
                max_v.x = max(max_v.x, wc.x)
                max_v.y = max(max_v.y, wc.y)
                max_v.z = max(max_v.z, wc.z)
    return min_v, max_v, verts, tris


def render_closeup(glb_name, out_name, yaw_deg=-26.0, elev_deg=18.0, dist_mult=2.25, dark_mood=False):
    scene = clear_scene()
    setup_studio(scene, dark_lantern_mood=dark_mood)

    glb_path = MODELS_DIR / glb_name
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    imported = [o for o in bpy.data.objects if o not in before]
    bpy.context.view_layer.update()

    min_v, max_v, verts, tris = measure_meshes(imported)
    center = (min_v + max_v) * 0.5
    size = max_v - min_v
    radius = max(size.x, size.y, size.z) * 0.55

    yaw = math.radians(yaw_deg)
    elev = math.radians(elev_deg)
    dist = max(1.8, radius * dist_mult)
    cam_pos = center + Vector((
        dist * math.sin(yaw) * math.cos(elev),
        -dist * math.cos(yaw) * math.cos(elev),
        dist * math.sin(elev),
    ))
    cam_pos.z = max(0.35, cam_pos.z)

    bpy.ops.object.camera_add(location=cam_pos)
    cam = bpy.context.active_object
    cam.data.lens = 38.0
    direction = (center + Vector((0.0, 0.0, size.z * 0.01))) - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam

    # Add warm inner point light for glowing lantern preview
    if dark_mood:
        bpy.ops.object.light_add(type="POINT", location=(center.x, center.y, center.z))
        pt = bpy.context.active_object
        pt.data.energy = 42.0
        pt.data.color = (1.0, 0.74, 0.30)
        pt.data.shadow_soft_size = 0.08

    out_file = OUT_DIR / out_name
    scene.render.filepath = str(out_file)
    bpy.ops.render.render(write_still=True)
    print(f"HQ Close-up gerendert: {out_file} ({verts} verts, {tris} tris)")
    return {"file": glb_name, "verts": verts, "tris": tris}


def collect_all_metrics():
    metrics = []
    for glb in sorted(MODELS_DIR.glob("*.glb")):
        clear_scene()
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb))
        imported = [o for o in bpy.data.objects if o not in before]
        bpy.context.view_layer.update()
        _, _, verts, tris = measure_meshes(imported)
        metrics.append({
            "name": glb.name,
            "size_kb": round(glb.stat().st_size / 1024.0, 1),
            "verts": verts,
            "tris": tris,
            "images": len(bpy.data.images),
            "materials": len(bpy.data.materials),
        })
    metrics_path = OUT_DIR / "hq_metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    print(f"Metriken gespeichert: {metrics_path}")
    for m in metrics:
        print(f"  {m['name']:32s} | {m['tris']:5d} Tris | {m['materials']} Mats | {m['images']} Tex | {m['size_kb']:6.1f} KB")


def main():
    render_closeup("mod_sandstone_archway.glb", "blender_hq_archway.jpg", yaw_deg=-22.0, elev_deg=12.0, dist_mult=2.95)
    render_closeup("mod_caravanserai_fountain.glb", "blender_hq_fountain.jpg", yaw_deg=-26.0, elev_deg=26.0, dist_mult=2.65)
    render_closeup("mod_brass_astrolabe.glb", "blender_hq_astrolabe.jpg", yaw_deg=-24.0, elev_deg=14.0, dist_mult=2.85)
    render_closeup("mod_market_stall.glb", "blender_hq_stall.jpg", yaw_deg=-34.0, elev_deg=16.0, dist_mult=2.75)
    render_closeup("mod_arabian_lantern.glb", "blender_hq_lantern.jpg", yaw_deg=-22.0, elev_deg=14.0, dist_mult=3.15, dark_mood=True)
    collect_all_metrics()


if __name__ == "__main__":
    main()
