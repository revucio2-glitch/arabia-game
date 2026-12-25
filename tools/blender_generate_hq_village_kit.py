"""
ARABIA - Die verlorene Sprache (v2.3.0)
Erzeugt 2 neue HQ-PBR Architektur- & Einrichtungs-Modelle in Blender 4.x:
  1. mod_arabian_house.glb        (Zweistoeckiges arabisches Sandstein-Dorfhaus mit Maschrabiyya-Erker, Zellige-Fries, Zinnen & Dachterrasse)
  2. mod_oasis_furniture_set.glb  (Arabische Majlis-Sitzgruppe mit rot-goldenen Kissen, Zedernholz-Tisch & Messing-Teeservice)

Ausfuehrung:
    blender --background --python-exit-code 1 --python tools/blender_generate_hq_village_kit.py
"""

import math
from pathlib import Path
import bpy
import bmesh

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "models"
TEX_DIR = ROOT / "assets" / "textures" / "pbr"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def _load_tex(name: str, colorspace: str):
    path = TEX_DIR / name
    img = bpy.data.images.load(str(path), check_existing=True)
    img.colorspace_settings.name = colorspace
    try:
        img.pack()
    except Exception:
        pass
    return img


def make_pbr_tex_mat(mat_name: str, tex_prefix: str, metallic=0.0, normal_strength=0.85, uv_scale=1.0):
    mat = bpy.data.materials.new(mat_name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = metallic
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (uv_scale, uv_scale, uv_scale)
    nt.links.new(tc.outputs["UV"], mp.inputs["Vector"])

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.image = _load_tex(f"{tex_prefix}_albedo.png", "sRGB")
    nt.links.new(mp.outputs["Vector"], tex_alb.inputs["Vector"])
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_rgh = nt.nodes.new("ShaderNodeTexImage")
    tex_rgh.image = _load_tex(f"{tex_prefix}_roughness.png", "Non-Color")
    nt.links.new(mp.outputs["Vector"], tex_rgh.inputs["Vector"])
    nt.links.new(tex_rgh.outputs["Color"], bsdf.inputs["Roughness"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.image = _load_tex(f"{tex_prefix}_normal.png", "Non-Color")
    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.inputs["Strength"].default_value = normal_strength
    nt.links.new(mp.outputs["Vector"], tex_nrm.inputs["Vector"])
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_solid_mat(name: str, rgba, rough=0.6, metallic=0.0, emission_strength=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metallic
    if emission_strength > 0.0 and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = rgba
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def box_uv_project(obj, scale: float = 0.5) -> None:
    mesh = obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_layer = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in f.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * scale, co.y * scale
            elif ax >= ay and ax >= az:
                u, v = co.y * scale, co.z * scale
            else:
                u, v = co.x * scale, co.z * scale
            loop[uv_layer].uv = (u, v)
    bm.to_mesh(mesh)
    bm.free()


def finish_mesh(obj, mat, bevel=0.02, smooth=True, uv_scale=0.5):
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if bevel > 0.0:
        bev = obj.modifiers.new("Bevel", "BEVEL")
        bev.width = bevel
        bev.segments = 2
        bev.limit_method = "ANGLE"
        bev.angle_limit = math.radians(34.0)
        bpy.ops.object.modifier_apply(modifier=bev.name)
    if smooth:
        for p in obj.data.polygons:
            p.use_smooth = True
        if hasattr(obj.data, "use_auto_smooth"):
            obj.data.use_auto_smooth = True
            obj.data.auto_smooth_angle = math.radians(44.0)
    box_uv_project(obj, scale=uv_scale)
    return obj


def add_box(loc, size, mat, rot=(0, 0, 0), bevel=0.02, uv_scale=0.5):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.scale = size
    return finish_mesh(o, mat, bevel=bevel, uv_scale=uv_scale)


def add_cyl(loc, r, depth, mat, rot=(0, 0, 0), verts=18, bevel=0.01, uv_scale=0.6):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    return finish_mesh(bpy.context.active_object, mat, bevel=bevel, uv_scale=uv_scale)


def add_sphere(loc, r, mat, scale=(1, 1, 1), segs=22, rings=14, uv_scale=0.8):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=r, location=loc)
    o = bpy.context.active_object
    o.scale = scale
    return finish_mesh(o, mat, bevel=0.0, uv_scale=uv_scale)


def add_torus(loc, maj, minr, mat, rot=(0, 0, 0), maj_s=32, min_s=12, uv_scale=1.0):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=maj_s, minor_segments=min_s,
        major_radius=maj, minor_radius=minr, location=loc, rotation=rot,
    )
    return finish_mesh(bpy.context.active_object, mat, bevel=0.0, uv_scale=uv_scale)


def export_glb(filename: str) -> None:
    target = OUT_DIR / filename
    bpy.ops.export_scene.gltf(
        filepath=str(target),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
    )
    print(f"HQ Dorf/Moebel Exportiert: {target.name} ({target.stat().st_size / 1024:.1f} KB)")


# =============================================================================
# 1. ARABISCHES SANDSTEIN-DORFHAUS (بَيْتٌ عَرَبِيٌّ)
# =============================================================================
def build_arabian_house() -> None:
    clear_scene()
    m_stone = make_pbr_tex_mat("House_Sandstone", "sandstone", normal_strength=0.9, uv_scale=0.45)
    m_cedar = make_pbr_tex_mat("House_Cedar", "cedar", normal_strength=0.88, uv_scale=0.75)
    m_zellige = make_pbr_tex_mat("House_Zellige", "zellige", metallic=0.05, normal_strength=0.85, uv_scale=1.1)
    m_fabric = make_pbr_tex_mat("House_Awning", "fabric", normal_strength=0.82, uv_scale=0.7)
    m_brass = make_pbr_tex_mat("House_Brass", "brass", metallic=0.90, normal_strength=0.45, uv_scale=1.3)
    m_glow = make_solid_mat("House_WarmWindow", (1.0, 0.76, 0.34, 1.0), rough=0.22, emission_strength=2.8)

    # Sockel + zweistoeckiger Hauptbau (6.4m breit x 5.2m tief x 6.4m hoch)
    add_box((0.0, 0.0, 0.22), (6.7, 5.5, 0.44), m_stone, bevel=0.03)
    add_box((0.0, 0.0, 3.35), (6.3, 5.1, 5.90), m_stone, bevel=0.04)

    # Zellige-Fries zwischen Erdgeschoss & Obergeschoss + unter dem Dachgesims
    add_box((0.0, 0.0, 3.10), (6.46, 5.26, 0.28), m_zellige, bevel=0.01, uv_scale=0.9)
    add_box((0.0, 0.0, 6.08), (6.52, 5.32, 0.28), m_zellige, bevel=0.01, uv_scale=0.9)
    add_box((0.0, 0.0, 6.42), (6.74, 5.54, 0.28), m_stone, bevel=0.03)

    # Arabische Stufenzinnen (Merlons) rund um die Dachterrasse
    for k in range(-4, 5):
        add_box((k * 0.74, -2.56, 6.76), (0.42, 0.32, 0.40), m_stone, bevel=0.015)
        add_box((k * 0.74,  2.56, 6.76), (0.42, 0.32, 0.40), m_stone, bevel=0.015)
    for k in range(-3, 4):
        add_box((-3.16, k * 0.74, 6.76), (0.32, 0.42, 0.40), m_stone, bevel=0.015)
        add_box(( 3.16, k * 0.74, 6.76), (0.32, 0.42, 0.40), m_stone, bevel=0.015)

    # Geschnitztes Zedernholz-Eingangsportal (Vorderseite y = -2.55) mit Messing-Beschlaegen
    add_box((-1.35, -2.62, 1.45), (1.72, 0.24, 2.52), m_stone, bevel=0.025)
    add_box((-1.35, -2.68, 1.38), (1.32, 0.16, 2.26), m_cedar, bevel=0.015)
    add_torus((-1.05, -2.78, 1.32), 0.09, 0.018, m_brass, rot=(math.radians(90), 0, 0))
    add_torus((-1.65, -2.78, 1.32), 0.09, 0.018, m_brass, rot=(math.radians(90), 0, 0))
    # Leuchtende Wandlaterne neben der Tuer
    add_cyl((-0.30, -2.76, 2.15), 0.11, 0.32, m_glow, verts=8, bevel=0.005)
    add_cyl((-0.30, -2.76, 2.36), 0.14, 0.08, m_brass, verts=8, bevel=0.005)

    # Vorgebauter geschnitzter Maschrabiyya-Holzerker im Obergeschoss (rechts vorne)
    add_box((1.35, -2.92, 4.45), (2.25, 0.88, 1.88), m_cedar, bevel=0.02)
    add_box((1.35, -3.38, 4.48), (1.78, 0.06, 1.24), m_glow, bevel=0.005)
    # Feine Maschrabiyya-Holzgitter-Streben vor dem leuchtenden Fenster
    for gx in (-0.65, -0.22, 0.22, 0.65):
        add_box((1.35 + gx, -3.41, 4.48), (0.06, 0.05, 1.30), m_cedar, bevel=0.004)
    for gz in (4.10, 4.48, 4.86):
        add_box((1.35, -3.41, gz), (1.84, 0.05, 0.06), m_cedar, bevel=0.004)
    # Konsolen unter dem Erker + kleines Erkerdach
    for cx in (0.55, 1.35, 2.15):
        add_box((cx, -2.86, 3.38), (0.20, 0.72, 0.28), m_cedar, rot=(math.radians(22), 0, 0), bevel=0.012)
    add_box((1.35, -2.96, 5.46), (2.48, 1.05, 0.18), m_cedar, bevel=0.018)

    # Zweites leuchtendes Fenster oben links + Erdgeschoss-Fenster rechts
    add_box((-1.45, -2.62, 4.55), (1.06, 0.18, 1.28), m_cedar, bevel=0.015)
    add_box((-1.45, -2.68, 4.55), (0.76, 0.08, 0.96), m_glow, bevel=0.005)
    add_box((1.45, -2.62, 1.65), (1.06, 0.18, 1.02), m_cedar, bevel=0.015)
    add_box((1.45, -2.68, 1.65), (0.76, 0.08, 0.74), m_glow, bevel=0.005)

    # Dachterrassen-Pergola mit gestreiftem Sonnensegel + kleine Goldkuppel-Akzent
    for px in (-2.2, 0.4):
        for py in (-1.4, 1.2):
            add_cyl((px, py, 7.55), 0.09, 1.95, m_cedar, verts=12, bevel=0.008)
    add_box((-0.9, -0.1, 8.55), (3.1, 3.1, 0.12), m_fabric, rot=(math.radians(6), 0, 0), bevel=0.02, uv_scale=0.65)
    add_sphere((1.75, 0.65, 6.65), 1.05, m_stone, scale=(1.0, 1.0, 0.85))
    add_cyl((1.75, 0.65, 7.62), 0.04, 0.42, m_brass, verts=12, bevel=0.004)
    add_sphere((1.75, 0.65, 7.86), 0.09, m_brass)

    export_glb("mod_arabian_house.glb")


# =============================================================================
# 2. ARABISCHE MAJLIS-SITZGRUPPE & TEESERVICE (أَثَاثُ المَجْلِسِ)
# =============================================================================
def build_oasis_furniture_set() -> None:
    clear_scene()
    m_cedar = make_pbr_tex_mat("Majlis_Cedar", "cedar", normal_strength=0.88, uv_scale=0.9)
    m_fabric = make_pbr_tex_mat("Majlis_Fabric", "fabric", normal_strength=0.85, uv_scale=1.1)
    m_brass = make_pbr_tex_mat("Majlis_Brass", "brass", metallic=0.92, normal_strength=0.45, uv_scale=1.4)
    m_zellige = make_pbr_tex_mat("Majlis_Zellige", "zellige", normal_strength=0.8, uv_scale=1.2)
    m_cushion = make_solid_mat("Majlis_DeepTeal", (0.12, 0.36, 0.40, 1.0), rough=0.82)

    # Großer handgewebter Orient-Teppich als Basis
    add_box((0.0, 0.0, 0.025), (3.4, 2.8, 0.05), m_fabric, bevel=0.015, uv_scale=0.65)

    # Niedriges Majlis-Sofa aus geschnitztem Zedernholz (hinten & Seiten)
    add_box((0.0, 0.88, 0.22), (2.6, 0.86, 0.34), m_cedar, bevel=0.02)
    add_box((0.0, 0.84, 0.46), (2.46, 0.78, 0.18), m_fabric, bevel=0.04, uv_scale=0.9)
    add_box((0.0, 1.24, 0.68), (2.62, 0.16, 0.62), m_cedar, bevel=0.02)
    # 3 weiche Rueckenkissen + 2 runde Seitenrollen
    for kx in (-0.78, 0.0, 0.78):
        add_box((kx, 1.08, 0.72), (0.68, 0.20, 0.46), m_cushion if kx == 0.0 else m_fabric, rot=(math.radians(-12), 0, 0), bevel=0.05)
    for rx in (-1.16, 1.16):
        add_cyl((rx, 0.86, 0.62), 0.13, 0.68, m_cushion, rot=(math.radians(90), 0, 0), verts=18, bevel=0.02)

    # Achteckiger Teetisch mit Zellige-Mosaik-Platte in der Mitte
    add_cyl((0.0, -0.22, 0.24), 0.62, 0.42, m_cedar, verts=8, bevel=0.015)
    add_cyl((0.0, -0.22, 0.48), 0.74, 0.07, m_cedar, verts=8, bevel=0.015)
    add_cyl((0.0, -0.22, 0.52), 0.62, 0.02, m_zellige, verts=8, bevel=0.004)

    # Gehaemmertes Messing-Teetablett + geschwungene Teekanne (إِبْرِيقٌ) + 2 Teeglaeser
    add_cyl((0.0, -0.22, 0.545), 0.42, 0.03, m_brass, verts=28, bevel=0.005)
    add_torus((0.0, -0.22, 0.56), 0.41, 0.015, m_brass, maj_s=32, min_s=10)
    # Teekanne
    add_sphere((-0.08, -0.22, 0.68), 0.13, m_brass, scale=(1.0, 1.0, 1.15))
    add_cyl((-0.08, -0.22, 0.83), 0.055, 0.10, m_brass, verts=16, bevel=0.005)
    add_sphere((-0.08, -0.22, 0.90), 0.032, m_brass)
    add_cyl((0.06, -0.22, 0.74), 0.018, 0.18, m_brass, rot=(0, math.radians(48), 0), verts=10, bevel=0.003)
    add_torus((-0.21, -0.22, 0.72), 0.07, 0.012, m_brass, rot=(math.radians(90), 0, 0), maj_s=20, min_s=8)
    # 2 goldene Teeglaeser
    for gx, gy in ((0.18, -0.10), (0.16, -0.34)):
        add_cyl((gx, gy, 0.61), 0.042, 0.11, m_brass, verts=16, bevel=0.004)

    # 2 Boden-Sitzkissen (Poufs) vor dem Tisch
    for px in (-0.98, 0.98):
        add_cyl((px, -0.36, 0.16), 0.34, 0.28, m_cushion, verts=20, bevel=0.05)
        add_torus((px, -0.36, 0.22), 0.34, 0.016, m_brass, maj_s=28, min_s=8)

    export_glb("mod_oasis_furniture_set.glb")


def main() -> None:
    build_arabian_house()
    build_oasis_furniture_set()
    print("Beide HQ Dorf- & Majlis-Modelle erfolgreich exportiert!")


if __name__ == "__main__":
    main()
