"""
ARABIA - Die verlorene Sprache (HQ PBR 3D Architecture & Props Kit)
Blender 4.x Hochdetail-Generator mit echten arabischen Spitz-/Hufeisenboegen,
abgefasten Kanten (Bevels), Smooth Shading, UV-Projektion und eingebetteten
512x512 PBR-Texturen (Albedo + Roughness + Normal-Map) fuer Godot 4 & Cycles.

Voraussetzung:
    /usr/bin/python3 tools/generate_pbr_textures.py

Ausfuehrung:
    blender --background --python-exit-code 1 --python tools/blender_generate_hq_arabia_kit.py
"""

from __future__ import annotations

import math
from pathlib import Path

try:
    import bpy
    import bmesh
    from mathutils import Vector, Matrix
except ImportError as exc:
    raise SystemExit(
        "Dieses Skript muss direkt mit Blender ausgefuehrt werden:\n"
        "  blender --background --python tools/blender_generate_hq_arabia_kit.py"
    ) from exc


ROOT = Path(__file__).resolve().parent.parent
TEX_DIR = ROOT / "assets" / "textures" / "pbr"
OUT_DIR = ROOT / "assets" / "models"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_pbr_tex_mat(
    name: str,
    tex_prefix: str,
    metallic: float = 0.0,
    normal_strength: float = 0.85,
    uv_scale: float = 1.0,
    emission_rgba: tuple[float, float, float, float] | None = None,
    emission_strength: float = 0.0,
    alpha: float = 1.0,
):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nodes = nt.nodes
    links = nt.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND"

    tc = nodes.new("ShaderNodeTexCoord")
    mp = nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (uv_scale, uv_scale, uv_scale)
    links.new(tc.outputs["UV"], mp.inputs["Vector"])

    albedo_p = TEX_DIR / f"{tex_prefix}_albedo.png"
    rough_p = TEX_DIR / f"{tex_prefix}_roughness.png"
    norm_p = TEX_DIR / f"{tex_prefix}_normal.png"

    if albedo_p.is_file():
        t_alb = nodes.new("ShaderNodeTexImage")
        t_alb.image = bpy.data.images.load(str(albedo_p), check_existing=True)
        links.new(mp.outputs["Vector"], t_alb.inputs["Vector"])
        links.new(t_alb.outputs["Color"], bsdf.inputs["Base Color"])

    if rough_p.is_file():
        t_rgh = nodes.new("ShaderNodeTexImage")
        t_rgh.image = bpy.data.images.load(str(rough_p), check_existing=True)
        t_rgh.image.colorspace_settings.name = "Non-Color"
        links.new(mp.outputs["Vector"], t_rgh.inputs["Vector"])
        links.new(t_rgh.outputs["Color"], bsdf.inputs["Roughness"])

    if norm_p.is_file():
        t_nrm = nodes.new("ShaderNodeTexImage")
        t_nrm.image = bpy.data.images.load(str(norm_p), check_existing=True)
        t_nrm.image.colorspace_settings.name = "Non-Color"
        nmap = nodes.new("ShaderNodeNormalMap")
        nmap.inputs["Strength"].default_value = normal_strength
        links.new(mp.outputs["Vector"], t_nrm.inputs["Vector"])
        links.new(t_nrm.outputs["Color"], nmap.inputs["Color"])
        links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])

    if emission_rgba and emission_strength > 0.0:
        bsdf.inputs["Emission Color"].default_value = emission_rgba
        bsdf.inputs["Emission Strength"].default_value = emission_strength

    return mat


def make_solid_mat(
    name: str,
    rgba: tuple[float, float, float, float],
    rough: float = 0.5,
    metallic: float = 0.0,
    emission_strength: float = 0.0,
    alpha: float = 1.0,
):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metallic
    if emission_strength > 0.0:
        bsdf.inputs["Emission Color"].default_value = rgba
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND"
    return mat


def box_uv_project(obj, scale: float = 0.5) -> None:
    """Saubere Box-UV-Projektion fuer nahtlose Architektur- & Prop-Texturen ohne Verzerrung."""
    mesh = obj.data
    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    uv_layer = mesh.uv_layers.active.data
    world_scale = obj.scale
    for poly in mesh.polygons:
        n = poly.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop_idx in poly.loop_indices:
            v = mesh.vertices[mesh.loops[loop_idx].vertex_index].co
            vx, vy, vz = v.x * world_scale.x, v.y * world_scale.y, v.z * world_scale.z
            if az >= ax and az >= ay:
                u, w = vx, vy
            elif ax >= ay and ax >= az:
                u, w = vy, vz
            else:
                u, w = vx, vz
            uv_layer[loop_idx].uv = (u * scale, w * scale)


def finish_mesh(obj, mat, bevel_width: float = 0.02, segments: int = 2, smooth: bool = True, uv_scale: float = 0.5):
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if bevel_width > 0.0:
        bev = obj.modifiers.new(name="Bevel", type="BEVEL")
        bev.width = bevel_width
        bev.segments = segments
        bev.limit_method = "ANGLE"
        bev.angle_limit = math.radians(32.0)
        bpy.ops.object.modifier_apply(modifier=bev.name)
    if smooth:
        for p in obj.data.polygons:
            p.use_smooth = True
        if hasattr(obj.data, "use_auto_smooth"):
            obj.data.use_auto_smooth = True
            obj.data.auto_smooth_angle = math.radians(42.0)
    box_uv_project(obj, scale=uv_scale)
    return obj


def add_box(loc, size, mat, rot=(0.0, 0.0, 0.0), bevel=0.025, uv_scale=0.45):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.scale = size
    return finish_mesh(o, mat, bevel_width=bevel, segments=2, smooth=True, uv_scale=uv_scale)


def add_cyl(loc, radius, depth, mat, verts=24, rot=(0.0, 0.0, 0.0), bevel=0.015, uv_scale=0.5):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    return finish_mesh(o, mat, bevel_width=bevel, segments=2, smooth=True, uv_scale=uv_scale)


def add_cone(loc, r1, r2, depth, mat, verts=24, rot=(0.0, 0.0, 0.0), bevel=0.012, uv_scale=0.5):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    return finish_mesh(o, mat, bevel_width=bevel, segments=2, smooth=True, uv_scale=uv_scale)


def add_torus(loc, major, minor, mat, maj_seg=56, min_seg=20, rot=(0.0, 0.0, 0.0), uv_scale=1.2):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=maj_seg,
        minor_segments=min_seg,
        major_radius=major,
        minor_radius=minor,
        location=loc,
        rotation=rot,
    )
    o = bpy.context.active_object
    return finish_mesh(o, mat, bevel_width=0.0, smooth=True, uv_scale=uv_scale)


def add_sphere(loc, radius, mat, segs=32, rings=20, scale=(1.0, 1.0, 1.0), uv_scale=0.8):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=radius, location=loc)
    o = bpy.context.active_object
    o.scale = scale
    return finish_mesh(o, mat, bevel_width=0.0, smooth=True, uv_scale=uv_scale)


def add_lathe_mesh(name: str, profile: list[tuple[float, float]], loc, mat, segs: int = 32, uv_scale: float = 0.8):
    """Drehkoerper (Vasen, Schalen, Kuppeln, Brunnensaeulen) per bmesh."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = loc

    bm = bmesh.new()
    rings_v = []
    for r, z in profile:
        ring = []
        for s in range(segs):
            a = 2.0 * math.pi * s / segs
            ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), z)))
        rings_v.append(ring)
    for ri in range(len(rings_v) - 1):
        r0, r1 = rings_v[ri], rings_v[ri + 1]
        for s in range(segs):
            sn = (s + 1) % segs
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
    # Boden & Deckel schliessen, wenn Radius > 0.005
    if profile[0][0] > 0.005:
        bm.faces.new(list(reversed(rings_v[0])))
    if profile[-1][0] > 0.005:
        bm.faces.new(rings_v[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    return finish_mesh(obj, mat, bevel_width=0.0, smooth=True, uv_scale=uv_scale)


def add_lantern_prop(loc, mat_brass, mat_glow, scale: float = 1.0):
    """Kompakte achteckige arabische Messing-Laterne (فَانُوسٌ) als wiederverwendbares Detail."""
    x, y, z = loc
    s = scale
    add_cyl((x, y, z - 0.24 * s), 0.16 * s, 0.06 * s, mat_brass, verts=8, bevel=0.008 * s)
    add_cyl((x, y, z), 0.12 * s, 0.36 * s, mat_glow, verts=8, bevel=0.004 * s)
    # 8 zierliche Messing-Streben um das leuchtende Glas
    for i in range(8):
        a = i * math.pi / 4.0
        add_cyl((x + math.cos(a) * 0.135 * s, y + math.sin(a) * 0.135 * s, z), 0.012 * s, 0.40 * s, mat_brass, verts=8, bevel=0.0)
    add_cone((x, y, z + 0.26 * s), 0.18 * s, 0.05 * s, 0.18 * s, mat_brass, verts=8, bevel=0.006 * s)
    add_sphere((x, y, z + 0.38 * s), 0.04 * s, mat_brass, segs=16, rings=10)
    add_torus((x, y, z + 0.45 * s), 0.045 * s, 0.010 * s, mat_brass, maj_seg=24, min_seg=10, rot=(math.radians(90), 0, 0))


def add_hollow_ring(name: str, sides: int, r_in: float, r_out: float, z0: float, z1: float, mat, bevel=0.015, uv_scale=0.6):
    """Nahtloser, hohler Polygon-Ring ohne ueberlappende Flaechen (kein Z-Fighting)."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    bo, bi, ti, to = [], [], [], []
    for i in range(sides):
        a = 2.0 * math.pi * i / sides
        ca, sa = math.cos(a), math.sin(a)
        bo.append(bm.verts.new((r_out * ca, r_out * sa, z0)))
        bi.append(bm.verts.new((r_in * ca, r_in * sa, z0)))
        ti.append(bm.verts.new((r_in * ca, r_in * sa, z1)))
        to.append(bm.verts.new((r_out * ca, r_out * sa, z1)))
    for i in range(sides):
        j = (i + 1) % sides
        bm.faces.new((bo[i], bo[j], to[j], to[i]))
        bm.faces.new((bi[j], bi[i], ti[i], ti[j]))
        bm.faces.new((to[i], to[j], ti[j], ti[i]))
        bm.faces.new((bi[i], bi[j], bo[j], bo[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    return finish_mesh(obj, mat, bevel_width=bevel, segments=2, smooth=True, uv_scale=uv_scale)


def add_pointed_arch_spandrel(name: str, arch_pts: list[tuple[float, float]], half_w: float, top_z: float, half_d: float, mat, uv_scale=0.55):
    """Saubere Zwickelwand ueber einem Spitzbogen aus reinen Quads (kein eckiger Block im Durchgang)."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    pts = [(-half_w, arch_pts[0][1])] + list(arch_pts) + [(half_w, arch_pts[-1][1])]
    n = len(pts)
    f_bot, f_top, b_bot, b_top = [], [], [], []
    for x, z in pts:
        f_bot.append(bm.verts.new((x, -half_d, z)))
        f_top.append(bm.verts.new((x, -half_d, top_z)))
        b_bot.append(bm.verts.new((x, half_d, z)))
        b_top.append(bm.verts.new((x, half_d, top_z)))
    for i in range(n - 1):
        bm.faces.new((f_bot[i], f_bot[i + 1], f_top[i + 1], f_top[i]))
        bm.faces.new((b_bot[i + 1], b_bot[i], b_top[i], b_top[i + 1]))
        bm.faces.new((f_top[i], f_top[i + 1], b_top[i + 1], b_top[i]))
        bm.faces.new((b_bot[i], b_bot[i + 1], f_bot[i + 1], f_bot[i]))
    bm.faces.new((b_bot[0], f_bot[0], f_top[0], b_top[0]))
    bm.faces.new((f_bot[-1], b_bot[-1], b_top[-1], f_top[-1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    return finish_mesh(obj, mat, bevel_width=0.015, segments=2, smooth=True, uv_scale=uv_scale)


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
    print(f"HQ Exportiert: {target.name} ({target.stat().st_size / 1024:.1f} KB)")


# =============================================================================
# 1. HERO: SANDSTEIN-TORBOGEN (Echter arabischer Spitzbogen + Zellige + Laterne)
# =============================================================================
def build_sandstone_archway() -> None:
    clear_scene()
    m_stone = make_pbr_tex_mat("Sandstone_HQ", "sandstone", metallic=0.0, normal_strength=0.95, uv_scale=0.55)
    m_zellige = make_pbr_tex_mat("Zellige_HQ", "zellige", metallic=0.05, normal_strength=0.85, uv_scale=1.1)
    m_brass = make_pbr_tex_mat("Brass_HQ", "brass", metallic=0.88, normal_strength=0.5, uv_scale=1.2)
    m_glow = make_solid_mat("Lantern_Amber", (1.0, 0.72, 0.26, 1.0), rough=0.18, emission_strength=4.5)

    for sx in (-2.05, 2.05):
        add_box((sx, 0.0, 0.18), (1.36, 1.44, 0.36), m_stone, bevel=0.032)
        add_box((sx, 0.0, 0.48), (1.16, 1.24, 0.26), m_stone, bevel=0.028)
        add_box((sx, 0.0, 2.02), (0.98, 1.08, 2.86), m_stone, bevel=0.028)
        ix = sx - math.copysign(0.46, sx)
        add_cyl((ix, 0.0, 1.85), 0.24, 2.48, m_stone, verts=16, bevel=0.015)
        add_torus((ix, 0.0, 0.65), 0.26, 0.035, m_brass, maj_seg=32, min_seg=12)
        add_torus((ix, 0.0, 3.06), 0.27, 0.038, m_brass, maj_seg=32, min_seg=12)
        add_cone((ix, 0.0, 3.26), 0.24, 0.36, 0.30, m_stone, verts=8, bevel=0.015)
        add_box((sx, 0.0, 3.52), (1.16, 1.24, 0.22), m_stone, bevel=0.022)

    span_r = 1.62
    base_z = 3.52
    num_stones = 23

    def arch_xy(t_val: float) -> tuple[float, float]:
        ang = math.pi * (1.0 - t_val)
        pointed_boost = 0.44 * math.pow(max(0.0, math.sin(ang)), 1.45)
        return (math.cos(ang) * span_r, base_z + math.sin(ang) * (span_r * 0.88) + pointed_boost)

    arch_pts = [arch_xy(i / (num_stones - 1)) for i in range(num_stones)]
    add_pointed_arch_spandrel("ArchSpandrel", arch_pts, half_w=2.52, top_z=5.62, half_d=0.45, mat=m_stone, uv_scale=0.55)

    for i in range(num_stones):
        t = i / (num_stones - 1)
        cx, cz = arch_pts[i]
        x0, z0 = arch_xy(max(0.0, t - 0.01))
        x1, z1 = arch_xy(min(1.0, t + 0.01))
        ry = -math.atan2(z1 - z0, x1 - x0)
        is_key = (i == num_stones // 2)
        depth_y = 1.16 if is_key else (1.08 if i % 2 == 0 else 1.02)
        stone_h = 0.40 if is_key else 0.32
        stone_w = 0.30 if is_key else 0.27
        add_box((cx, 0.0, cz), (stone_w, depth_y, stone_h), m_stone, rot=(0.0, ry, 0.0), bevel=0.018)

    for sx in (-1.86, 1.86):
        add_box((sx, 0.0, 4.98), (0.86, 0.96, 0.72), m_zellige, bevel=0.012, uv_scale=0.85)

    add_box((0.0, 0.0, 5.88), (5.54, 1.06, 0.50), m_stone, bevel=0.025)
    add_box((0.0, 0.0, 5.88), (4.86, 1.12, 0.24), m_zellige, bevel=0.01, uv_scale=0.95)
    add_box((0.0, 0.0, 6.26), (5.84, 1.28, 0.24), m_stone, bevel=0.028)
    for k in range(-4, 5):
        mx = k * 0.62
        add_box((mx, 0.0, 6.52), (0.36, 0.50, 0.28), m_stone, bevel=0.015)
        add_box((mx, 0.0, 6.74), (0.20, 0.40, 0.16), m_stone, bevel=0.012)

    add_cyl((0.0, 0.0, 5.06), 0.016, 0.88, m_brass, verts=10, bevel=0.0)
    add_lantern_prop((0.0, 0.0, 4.34), m_brass, m_glow, scale=1.05)

    export_glb("mod_sandstone_archway.glb")


# =============================================================================
# 2. HERO: KARAWANSEREI-HOFBRUNNEN (Zellige-Becken + Marmor-Lotusschale)
# =============================================================================
def build_caravanserai_fountain() -> None:
    clear_scene()
    m_stone = make_pbr_tex_mat("Sandstone_Fountain", "sandstone", normal_strength=0.9, uv_scale=0.6)
    m_zellige = make_pbr_tex_mat("Zellige_Fountain", "zellige", metallic=0.05, normal_strength=0.85, uv_scale=1.1)
    m_marble = make_pbr_tex_mat("Marble_Fountain", "marble", normal_strength=0.45, uv_scale=0.8)
    m_brass = make_pbr_tex_mat("Brass_Fountain", "brass", metallic=0.90, normal_strength=0.45, uv_scale=1.2)
    m_water = make_solid_mat("Turquoise_Water", (0.06, 0.56, 0.60, 1.0), rough=0.06, metallic=0.05, alpha=0.88)

    add_cyl((0.0, 0.0, 0.08), 2.42, 0.16, m_stone, verts=8, bevel=0.024)
    add_cyl((0.0, 0.0, 0.22), 2.22, 0.14, m_stone, verts=8, bevel=0.020)

    # Nahtlose, hohle achteckige Beckenwand + Marmor-Sitzkante (NULL Z-Fighting!)
    add_hollow_ring("FountainBasinWall", 8, r_in=1.74, r_out=2.04, z0=0.28, z1=0.86, mat=m_stone, bevel=0.018, uv_scale=0.6)
    add_hollow_ring("FountainMarbleRim", 8, r_in=1.68, r_out=2.12, z0=0.86, z1=0.97, mat=m_marble, bevel=0.020, uv_scale=0.8)

    apothem_out = 2.04 * math.cos(math.pi / 8.0)
    apothem_in = 1.74 * math.cos(math.pi / 8.0)
    panel_w = 2.0 * apothem_out * math.tan(math.pi / 8.0) * 0.70
    for i in range(8):
        ang = i * math.pi / 4.0 + math.pi / 8.0
        ox, oy = math.cos(ang) * (apothem_out + 0.02), math.sin(ang) * (apothem_out + 0.02)
        add_box((ox, oy, 0.57), (0.03, panel_w, 0.38), m_zellige, rot=(0.0, 0.0, ang), bevel=0.006, uv_scale=0.95)
        ix, iy = math.cos(ang) * (apothem_in - 0.02), math.sin(ang) * (apothem_in - 0.02)
        add_box((ix, iy, 0.56), (0.03, panel_w * 0.86, 0.44), m_zellige, rot=(0.0, 0.0, ang), bevel=0.004, uv_scale=0.95)

    add_cyl((0.0, 0.0, 0.30), 1.73, 0.06, m_zellige, verts=8, bevel=0.004, uv_scale=0.9)
    add_cyl((0.0, 0.0, 0.74), 1.71, 0.03, m_water, verts=8, bevel=0.003)
    for wr in (0.55, 0.94, 1.28):
        add_torus((0.0, 0.0, 0.76), wr, 0.009, m_water, maj_seg=48, min_seg=10)

    pedestal_profile = [
        (0.56, 0.30), (0.52, 0.42), (0.36, 0.52), (0.28, 0.64),
        (0.24, 0.92), (0.30, 1.02), (0.68, 1.14), (0.86, 1.28),
        (0.84, 1.36), (0.72, 1.36), (0.58, 1.24), (0.20, 1.20),
        (0.18, 1.56), (0.24, 1.64), (0.44, 1.72), (0.48, 1.80),
        (0.42, 1.82), (0.14, 1.74), (0.10, 2.04), (0.04, 2.16),
    ]
    add_lathe_mesh("MarbleFountainCenter", pedestal_profile, (0.0, 0.0, 0.0), m_marble, segs=32, uv_scale=0.7)
    add_cyl((0.0, 0.0, 1.32), 0.74, 0.03, m_water, verts=28, bevel=0.004)

    add_sphere((0.0, 0.0, 2.22), 0.11, m_brass, segs=24, rings=16, scale=(1.0, 1.0, 1.35))
    add_cone((0.0, 0.0, 2.40), 0.045, 0.008, 0.16, m_brass, verts=16, bevel=0.002)
    for i in range(4):
        ang = i * math.pi / 2.0
        add_cyl(
            (math.cos(ang) * 0.34, math.sin(ang) * 0.34, 1.48),
            0.028, 0.36, m_brass, verts=12,
            rot=(0.0, math.radians(74), ang), bevel=0.004,
        )
        add_cyl(
            (math.cos(ang) * 0.62, math.sin(ang) * 0.62, 1.05),
            0.016, 0.74, m_water, verts=10,
            rot=(0.0, math.radians(26), ang), bevel=0.0,
        )

    export_glb("mod_caravanserai_fountain.glb")


# =============================================================================
# 3. HERO: MESSING-ASTROLABIUM (Smooth-Shaded Armillarsphaere + Stativ + Marmor)
# =============================================================================
def build_brass_astrolabe() -> None:
    clear_scene()
    m_marble = make_pbr_tex_mat("Obs_Marble_HQ", "marble", normal_strength=0.45, uv_scale=0.8)
    m_brass = make_pbr_tex_mat("Obs_Brass_HQ", "brass", metallic=0.92, normal_strength=0.55, uv_scale=1.3)
    m_zellige = make_pbr_tex_mat("Obs_Zellige_HQ", "zellige", metallic=0.05, normal_strength=0.8, uv_scale=1.2)
    m_gold = make_solid_mat("Obs_Polished_Gold", (0.98, 0.78, 0.30, 1.0), rough=0.14, metallic=0.96)

    # Gedrechselter achteckiger Marmor-Sockel mit Messing-Ringen & Zellige-Band
    add_cyl((0.0, 0.0, 0.09), 1.04, 0.18, m_marble, verts=8, bevel=0.025)
    add_cyl((0.0, 0.0, 0.24), 0.90, 0.14, m_marble, verts=8, bevel=0.022)
    add_cyl((0.0, 0.0, 0.68), 0.74, 0.76, m_marble, verts=8, bevel=0.02)
    add_cyl((0.0, 0.0, 0.68), 0.76, 0.18, m_zellige, verts=8, bevel=0.008, uv_scale=1.0)
    add_cyl((0.0, 0.0, 1.12), 0.88, 0.14, m_marble, verts=8, bevel=0.022)
    add_torus((0.0, 0.0, 1.21), 0.78, 0.032, m_brass, maj_seg=48, min_seg=16)

    # Massives Messing-Stativ (3 geschwungene Stuetzen + zentraler Zapfen halten die Sphaere!)
    add_cyl((0.0, 0.0, 1.34), 0.16, 0.28, m_brass, verts=20, bevel=0.012)
    add_torus((0.0, 0.0, 1.46), 0.22, 0.04, m_brass, maj_seg=32, min_seg=14)
    for i in range(3):
        ang = i * 2.0 * math.pi / 3.0
        add_cyl(
            (math.cos(ang) * 0.42, math.sin(ang) * 0.42, 1.42),
            0.038, 0.68, m_brass, verts=14,
            rot=(0.0, math.radians(-38.0), ang), bevel=0.005,
        )

    # Halbkreis-Wiege unter der Sphaere
    center_z = 2.16
    add_cyl((0.0, 0.0, 1.44), 0.055, 0.40, m_brass, verts=16, bevel=0.006)

    # 5 glatte, hochaufgeloeste Messing-Himmelsringe (Horizont, Meridian, Ekliptik, Aequator, Kolur)
    add_torus((0.0, 0.0, center_z), 0.82, 0.042, m_brass, maj_seg=64, min_seg=22, rot=(0.0, 0.0, 0.0))
    add_torus((0.0, 0.0, center_z), 0.78, 0.038, m_brass, maj_seg=64, min_seg=22, rot=(math.radians(90.0), 0.0, 0.0))
    add_torus((0.0, 0.0, center_z), 0.74, 0.034, m_brass, maj_seg=64, min_seg=22, rot=(math.radians(90.0), 0.0, math.radians(90.0)))
    add_torus((0.0, 0.0, center_z), 0.70, 0.048, m_gold, maj_seg=64, min_seg=22, rot=(math.radians(23.5), 0.0, math.radians(18.0)))
    add_torus((0.0, 0.0, center_z), 0.56, 0.024, m_brass, maj_seg=56, min_seg=18, rot=(math.radians(-42.0), math.radians(25.0), 0.0))

    # 16 feine Messing-Gradnieten auf dem Horizontring
    for i in range(16):
        a = i * math.pi / 8.0
        add_sphere((math.cos(a) * 0.85, math.sin(a) * 0.85, center_z), 0.022, m_gold, segs=12, rings=8)

    # Polar-Achse, Alidade-Zeiger & polierte goldene Sonne im Kern
    add_cyl((0.0, 0.0, center_z), 0.020, 1.72, m_brass, verts=14, rot=(math.radians(23.5), 0.0, 0.0), bevel=0.0)
    add_box((0.0, 0.0, center_z), (1.35, 0.045, 0.018), m_gold, rot=(0.0, math.radians(-28.0), math.radians(25.0)), bevel=0.004)
    add_sphere((0.0, 0.0, center_z), 0.16, m_gold, segs=32, rings=20)
    add_torus((0.0, 0.0, center_z), 0.24, 0.015, m_brass, maj_seg=36, min_seg=12, rot=(math.radians(55.0), 0.0, 0.0))

    # Kroenung: Mondsichel-Spitze ueber dem Nordpol
    add_cyl((0.0, 0.0, center_z + 0.88), 0.026, 0.22, m_brass, verts=14, bevel=0.004)
    add_sphere((0.0, 0.0, center_z + 1.00), 0.06, m_gold, segs=20, rings=12)
    add_torus((0.0, 0.0, center_z + 1.12), 0.095, 0.022, m_gold, maj_seg=32, min_seg=12, rot=(math.radians(90.0), 0.0, 0.0))

    export_glb("mod_brass_astrolabe.glb")


# =============================================================================
# 4. HERO: BASAR-MARKTSTAND (Zedernholz + Wellen-Stoffdach + Gewuerzschalen + Kruege)
# =============================================================================
def build_market_stall() -> None:
    clear_scene()
    m_wood = make_pbr_tex_mat("Cedar_Stall_HQ", "cedar", normal_strength=0.9, uv_scale=0.6)
    m_fabric = make_pbr_tex_mat("Fabric_Stall_HQ", "fabric", normal_strength=0.85, uv_scale=0.75)
    m_brass = make_pbr_tex_mat("Brass_Stall_HQ", "brass", metallic=0.88, normal_strength=0.45, uv_scale=1.2)
    m_clay = make_solid_mat("Terracotta_Clay_HQ", (0.72, 0.35, 0.20, 1.0), rough=0.62, metallic=0.02)
    m_glow = make_solid_mat("Stall_Lantern_Glow", (1.0, 0.72, 0.26, 1.0), rough=0.18, emission_strength=4.2)

    # Geschnitzter Zedernholz-Tresen mit Rahmenleisten & Front-Fuellungen
    add_box((0.0, 0.0, 0.10), (1.76, 3.96, 0.20), m_wood, bevel=0.02)
    add_box((0.0, 0.0, 0.56), (1.58, 3.74, 0.82), m_wood, bevel=0.02)
    add_box((0.0, 0.0, 1.02), (1.82, 4.02, 0.12), m_wood, bevel=0.022)
    # Dekorative Front-Kassetten & Messing-Beschlaege
    for py in (-1.22, 0.0, 1.22):
        add_box((0.81, py, 0.56), (0.06, 0.96, 0.58), m_wood, bevel=0.015)
        add_box((-0.81, py, 0.56), (0.06, 0.96, 0.58), m_wood, bevel=0.015)
        add_sphere((0.85, py, 0.56), 0.04, m_brass, segs=12, rings=8)

    # 4 gedrechselte Eckpfosten + korrekt nach innen stuetzende Kopfbaender + Querbalken
    for sx in (-0.78, 0.78):
        for sy in (-1.82, 1.82):
            add_cyl((sx, sy, 1.50), 0.075, 2.86, m_wood, verts=16, bevel=0.008)
            add_torus((sx, sy, 1.14), 0.095, 0.025, m_brass, maj_seg=20, min_seg=10)
            add_torus((sx, sy, 2.74), 0.095, 0.025, m_brass, maj_seg=20, min_seg=10)
            # Diagonales Stuetzholz (Kopfband) sauber vom Pfosten zum Balken
            add_box(
                (sx, sy - math.copysign(0.24, sy), 2.52),
                (0.08, 0.56, 0.09), m_wood,
                rot=(-math.copysign(math.radians(42.0), sy), 0.0, 0.0), bevel=0.01,
            )
    add_box((-0.78, 0.0, 2.84), (0.12, 3.86, 0.14), m_wood, bevel=0.015)
    add_box((0.78, 0.0, 2.66), (0.12, 3.86, 0.14), m_wood, bevel=0.015)
    for sy in (-1.82, 0.0, 1.82):
        add_box((0.0, sy, 2.76), (1.92, 0.12, 0.12), m_wood, rot=(0.0, math.radians(6.5), 0.0), bevel=0.012)

    # Echtes geschwungenes Stoff-Baldachin-Dach ueber den Sparren (kein Durchdringen!)
    mesh = bpy.data.meshes.new("DrapedAwning")
    awning = bpy.data.objects.new("DrapedAwning", mesh)
    bpy.context.scene.collection.objects.link(awning)
    bm = bmesh.new()
    nx, ny = 18, 28
    grid_v = []
    for iy in range(ny):
        v_row = []
        ty = iy / (ny - 1)  # 0..1 entlang Laenge (-2.1..2.1)
        y = (ty - 0.5) * 4.25
        # Sanfter Durchhang zwischen den 3 Dachsparren
        sag_y = -0.055 * abs(math.sin(ty * 2.0 * math.pi))
        for ix in range(nx):
            tx = ix / (nx - 1)  # 0..1 entlang Tiefe (-1.18..1.26)
            x = -1.18 + tx * 2.44
            slope_z = 3.04 - tx * 0.28
            sag_x = -0.045 * math.sin(tx * math.pi)
            z = slope_z + sag_y + sag_x
            v_row.append(bm.verts.new((x, y, z)))
        grid_v.append(v_row)
    # Vorderer & hinterer gewellter Stoff-Volant (herabhaengend)
    front_drop = []
    for iy in range(ny):
        ty = iy / (ny - 1)
        y = (ty - 0.5) * 4.25
        scallop = 0.07 * math.sin(ty * 10.0 * math.pi)
        base_v = grid_v[iy][-1]
        front_drop.append(bm.verts.new((base_v.co.x + 0.03, y, base_v.co.z - 0.28 - abs(scallop))))
    for iy in range(ny - 1):
        for ix in range(nx - 1):
            bm.faces.new((grid_v[iy][ix], grid_v[iy][ix + 1], grid_v[iy + 1][ix + 1], grid_v[iy + 1][ix]))
        bm.faces.new((grid_v[iy][-1], front_drop[iy], front_drop[iy + 1], grid_v[iy + 1][-1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    # Solidify fuer reale Stoffdicke
    sol = awning.modifiers.new("Solidify", "SOLIDIFY")
    sol.thickness = 0.035
    bpy.context.view_layer.objects.active = awning
    bpy.ops.object.modifier_apply(modifier=sol.name)
    finish_mesh(awning, m_fabric, bevel_width=0.0, smooth=True, uv_scale=0.55)

    # 4 gefuellte Gewuerzschalen auf dem Tresen (Safran, Sumach, Kurkuma, Minze)
    spices = [
        (-1.15, (0.94, 0.68, 0.10, 1.0)),  # Safran-Gold
        (-0.38, (0.68, 0.12, 0.14, 1.0)),  # Sumach-Karmin
        (0.38,  (0.88, 0.42, 0.08, 1.0)),  # Kurkuma-Ocker
        (1.15,  (0.24, 0.52, 0.22, 1.0)),  # Minz-Gruen
    ]
    bowl_prof = [(0.14, 0.0), (0.24, 0.05), (0.30, 0.18), (0.27, 0.20), (0.16, 0.08)]
    for idx, (sy, scol) in enumerate(spices):
        m_sp = make_solid_mat(f"Spice_{idx}", scol, rough=0.92)
        add_lathe_mesh(f"SpiceBowl_{idx}", bowl_prof, (0.26, sy, 1.08), m_brass, segs=22, uv_scale=1.2)
        add_cone((0.26, sy, 1.26), 0.25, 0.02, 0.26, m_sp, verts=22, bevel=0.005)

    # 2 gedrechselte Terrakotta-Amphoren auf dem Tresen + Messing-Halsring
    jug_prof = [
        (0.11, 0.0), (0.17, 0.08), (0.20, 0.22), (0.15, 0.36),
        (0.08, 0.46), (0.09, 0.56), (0.12, 0.60), (0.09, 0.60),
    ]
    add_lathe_mesh("Amphora_1", jug_prof, (-0.36, -1.42, 1.08), m_clay, segs=28, uv_scale=1.0)
    add_torus((-0.36, -1.42, 1.54), 0.092, 0.014, m_brass, maj_seg=24, min_seg=10)
    add_lathe_mesh("Amphora_2", jug_prof, (-0.32, 1.44, 1.08), m_clay, segs=28, uv_scale=1.0)
    add_torus((-0.32, 1.44, 1.54), 0.092, 0.014, m_brass, maj_seg=24, min_seg=10)
    # Gerollter Basar-Teppich an der Seite
    add_cyl((-0.34, 0.0, 1.24), 0.15, 1.45, m_fabric, verts=20, rot=(math.radians(90.0), 0.0, 0.0), bevel=0.012)

    # Haengende Messing-Laterne am vorderen Balken
    add_cyl((0.78, 0.0, 2.48), 0.012, 0.36, m_brass, verts=10, bevel=0.0)
    add_lantern_prop((0.78, 0.0, 2.15), m_brass, m_glow, scale=0.72)

    export_glb("mod_market_stall.glb")


# =============================================================================
# 5. NEU: ARABISCHE MESSING-LATERNE (فَانُوسٌ)
# =============================================================================
def build_arabian_lantern() -> None:
    clear_scene()
    m_brass = make_pbr_tex_mat("Lantern_Brass_HQ", "brass", metallic=0.92, normal_strength=0.5, uv_scale=1.4)
    m_glow = make_solid_mat("Lantern_Glass_Glow", (1.0, 0.74, 0.28, 1.0), rough=0.14, emission_strength=5.0)
    add_lantern_prop((0.0, 0.0, 0.90), m_brass, m_glow, scale=2.2)
    export_glb("mod_arabian_lantern.glb")


# =============================================================================
# 6–16. HQ-UPGRADES DER UEBRIGEN 11 MODULE (Bevels + Smooth + PBR-Maps)
# =============================================================================
def build_letter_stele() -> None:
    clear_scene()
    m_stone = make_pbr_tex_mat("Stele_Sandstone", "sandstone", normal_strength=0.9, uv_scale=0.65)
    m_zellige = make_pbr_tex_mat("Stele_Zellige", "zellige", normal_strength=0.8, uv_scale=1.2)
    m_brass = make_pbr_tex_mat("Stele_Brass", "brass", metallic=0.92, normal_strength=0.5, uv_scale=1.3)
    m_gold = make_solid_mat("Stele_Halo", (0.98, 0.78, 0.30, 1.0), rough=0.18, metallic=0.95, emission_strength=1.2)

    add_box((0.0, 0.0, 0.14), (1.30, 0.84, 0.28), m_stone, bevel=0.03)
    add_box((0.0, 0.0, 0.36), (1.08, 0.64, 0.18), m_stone, bevel=0.025)
    add_box((0.0, 0.0, 0.96), (0.86, 0.44, 1.06), m_stone, bevel=0.03)
    add_box((0.0, 0.0, 0.96), (0.58, 0.48, 0.72), m_zellige, bevel=0.01, uv_scale=1.2)
    add_cyl((0.0, 0.0, 1.56), 0.10, 0.22, m_brass, verts=16, bevel=0.008)
    add_torus((0.0, 0.0, 2.02), 0.38, 0.042, m_gold, maj_seg=56, min_seg=18, rot=(math.radians(90.0), 0.0, 0.0))
    add_torus((0.0, 0.0, 2.02), 0.28, 0.020, m_brass, maj_seg=48, min_seg=14, rot=(math.radians(90.0), 0.0, 0.0))
    export_glb("mod_letter_stele.glb")


def build_sky_bridge_arch() -> None:
    clear_scene()
    m_stone = make_pbr_tex_mat("Sky_Sandstone", "sandstone", normal_strength=0.9, uv_scale=0.45)
    m_zellige = make_pbr_tex_mat("Sky_Zellige", "zellige", normal_strength=0.8, uv_scale=1.0)
    m_brass = make_pbr_tex_mat("Sky_Brass", "brass", metallic=0.90, normal_strength=0.5, uv_scale=1.2)
    m_glow = make_solid_mat("Sky_Glow", (1.0, 0.76, 0.30, 1.0), rough=0.18, emission_strength=4.0)

    for sx in (-3.1, 3.1):
        add_box((sx, 0.0, 0.30), (1.55, 1.55, 0.60), m_stone, bevel=0.04)
        add_box((sx, 0.0, 3.05), (1.22, 1.22, 5.00), m_stone, bevel=0.035)
        add_box((sx, 0.0, 5.65), (1.42, 1.42, 0.28), m_stone, bevel=0.03)
        add_lantern_prop((sx, 0.0, 6.32), m_brass, m_glow, scale=1.35)

    # Spitzbogen ueber der Himmelsbruecke (exakt tangential ausgerichtet)
    def sky_xy(tv: float) -> tuple[float, float]:
        a = math.pi * (1.0 - tv)
        return (math.cos(a) * 2.55, 3.55 + math.sin(a) * 2.15 + 0.45 * math.pow(max(0.0, math.sin(a)), 1.4))

    for i in range(19):
        t = i / 18.0
        cx, cz = sky_xy(t)
        x0, z0 = sky_xy(max(0.0, t - 0.01))
        x1, z1 = sky_xy(min(1.0, t + 0.01))
        ry = -math.atan2(z1 - z0, x1 - x0)
        add_box((cx, 0.0, cz), (0.44, 1.18, 0.44), m_stone, rot=(0.0, ry, 0.0), bevel=0.022)
    add_box((0.0, 0.0, 6.08), (7.6, 1.32, 0.56), m_stone, bevel=0.03)
    add_box((0.0, 0.0, 6.08), (6.4, 1.38, 0.22), m_zellige, bevel=0.01, uv_scale=0.9)
    export_glb("mod_sky_bridge_arch.glb")


def build_dhow_boat() -> None:
    clear_scene()
    m_wood = make_pbr_tex_mat("Dhow_Cedar", "cedar", normal_strength=0.9, uv_scale=0.5)
    m_fabric = make_pbr_tex_mat("Dhow_Sail", "marble", normal_strength=0.35, uv_scale=0.6)
    m_brass = make_pbr_tex_mat("Dhow_Brass", "brass", metallic=0.88, normal_strength=0.45, uv_scale=1.2)
    m_stripe = make_pbr_tex_mat("Dhow_Carpet", "fabric", normal_strength=0.8, uv_scale=0.8)

    # Echter geschwungener Dhau-Rumpf per bmesh
    mesh = bpy.data.meshes.new("DhowHull")
    hull = bpy.data.objects.new("DhowHull", mesh)
    bpy.context.scene.collection.objects.link(hull)
    bm = bmesh.new()
    stations = [(-2.6, 0.15, 0.85), (-1.8, 0.82, 0.65), (-0.4, 1.05, 0.58), (1.1, 0.96, 0.68), (2.2, 0.52, 0.92), (2.9, 0.06, 1.28)]
    rings_h = []
    for y, half_w, top_z in stations:
        pts = [
            (0.0, y, 0.05),
            (half_w * 0.65, y, 0.22),
            (half_w, y, top_z),
            (half_w * 0.86, y, top_z),
            (half_w * 0.45, y, 0.34),
            (-half_w * 0.45, y, 0.34),
            (-half_w * 0.86, y, top_z),
            (-half_w, y, top_z),
            (-half_w * 0.65, y, 0.22),
        ]
        rings_h.append([bm.verts.new(p) for p in pts])
    for ri in range(len(rings_h) - 1):
        r0, r1 = rings_h[ri], rings_h[ri + 1]
        n = len(r0)
        for k in range(n):
            kn = (k + 1) % n
            bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
    bm.faces.new(list(reversed(rings_h[0])))
    bm.faces.new(rings_h[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    finish_mesh(hull, m_wood, bevel_width=0.015, smooth=True, uv_scale=0.5)

    # Ruderbaenke, Frachtkiste & geschwungener Mast mit geblaehtem Lateinsegel
    for by in (-1.0, 0.2, 1.1):
        add_box((0.0, by, 0.54), (1.45, 0.28, 0.08), m_wood, bevel=0.012)
    add_box((0.0, -1.55, 0.66), (0.72, 0.72, 0.54), m_wood, bevel=0.018)
    add_box((0.0, -1.55, 0.94), (0.76, 0.76, 0.04), m_stripe, bevel=0.008)
    add_cyl((0.0, 0.45, 2.65), 0.075, 4.75, m_wood, verts=16, rot=(math.radians(-6.0), 0.0, 0.0), bevel=0.005)
    add_cyl((0.0, 0.05, 3.65), 0.045, 4.40, m_wood, verts=14, rot=(math.radians(52.0), 0.0, 0.0), bevel=0.004)

    # Geblaehtes Lateinsegel (bmesh gekruemmte Flaeche)
    sm = bpy.data.meshes.new("LateenSail")
    sail = bpy.data.objects.new("LateenSail", sm)
    bpy.context.scene.collection.objects.link(sail)
    bm = bmesh.new()
    sgrid = []
    for iu in range(12):
        row = []
        u = iu / 11.0
        for iv in range(12):
            v = iv / 11.0 * (1.0 - u * 0.85)
            y = -1.65 + u * 3.65 + v * 0.4
            z = 1.25 + u * 3.45 - v * 2.1
            billow_x = 0.55 * math.sin(u * math.pi) * math.sin((iv / 11.0) * math.pi)
            row.append(bm.verts.new((billow_x, y, z)))
        sgrid.append(row)
    for iu in range(11):
        for iv in range(11):
            bm.faces.new((sgrid[iu][iv], sgrid[iu][iv + 1], sgrid[iu + 1][iv + 1], sgrid[iu + 1][iv]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(sm)
    bm.free()
    sol = sail.modifiers.new("Sol", "SOLIDIFY")
    sol.thickness = 0.03
    bpy.context.view_layer.objects.active = sail
    bpy.ops.object.modifier_apply(modifier=sol.name)
    finish_mesh(sail, m_fabric, bevel_width=0.0, smooth=True, uv_scale=0.5)
    add_sphere((0.0, 0.20, 5.05), 0.07, m_brass, segs=16, rings=10)
    export_glb("mod_dhow_boat.glb")


def build_observatory_dome() -> None:
    clear_scene()
    m_marble = make_pbr_tex_mat("Dome_Marble", "marble", normal_strength=0.45, uv_scale=0.4)
    m_brass = make_pbr_tex_mat("Dome_Brass", "brass", metallic=0.88, normal_strength=0.45, uv_scale=0.6)
    m_zellige = make_pbr_tex_mat("Dome_Zellige", "zellige", normal_strength=0.8, uv_scale=0.8)

    add_cyl((0.0, 0.0, 0.90), 3.35, 1.80, m_marble, verts=32, bevel=0.03)
    add_cyl((0.0, 0.0, 1.65), 3.42, 0.32, m_zellige, verts=32, bevel=0.015, uv_scale=0.8)
    add_torus((0.0, 0.0, 1.84), 3.40, 0.12, m_brass, maj_seg=48, min_seg=14)
    dome_prof = [
        (3.32, 1.84), (3.44, 2.35), (3.26, 3.05), (2.78, 3.78),
        (2.05, 4.38), (1.15, 4.82), (0.35, 5.08), (0.04, 5.20),
    ]
    add_lathe_mesh("IslamicDome", dome_prof, (0.0, 0.0, 0.0), m_brass, segs=36, uv_scale=0.45)
    add_cyl((0.0, 0.0, 5.45), 0.07, 0.56, m_brass, verts=16, bevel=0.006)
    add_sphere((0.0, 0.0, 5.52), 0.16, m_brass, segs=20, rings=14)
    add_torus((0.0, 0.0, 5.88), 0.24, 0.045, m_brass, maj_seg=32, min_seg=12, rot=(math.radians(90.0), 0.0, 0.0))
    export_glb("mod_observatory_dome.glb")


def build_remaining_hq_props() -> None:
    # 1) Schatztruhe (gewoelbter Zedernholz-Deckel + Messingbaender + Schloss)
    clear_scene()
    m_wood = make_pbr_tex_mat("Chest_Cedar", "cedar", normal_strength=0.9, uv_scale=0.8)
    m_brass = make_pbr_tex_mat("Chest_Brass", "brass", metallic=0.92, normal_strength=0.5, uv_scale=1.2)
    add_box((0.0, 0.0, 0.34), (1.32, 0.82, 0.64), m_wood, bevel=0.025)
    add_cyl((0.0, 0.0, 0.66), 0.41, 1.32, m_wood, verts=24, rot=(0.0, math.radians(90.0), 0.0), bevel=0.015)
    for sx in (-0.54, 0.0, 0.54):
        add_box((sx, 0.0, 0.34), (0.09, 0.87, 0.67), m_brass, bevel=0.01)
        add_torus((sx, 0.0, 0.66), 0.425, 0.032, m_brass, maj_seg=32, min_seg=12, rot=(0.0, math.radians(90.0), 0.0))
    add_box((0.0, -0.43, 0.54), (0.20, 0.08, 0.22), m_brass, bevel=0.012)
    export_glb("mod_treasure_chest.glb")

    # 2) Wuestenbrunnen (Sandstein-Zylinder + Zellige-Ring + Zedernholz-Balken + Kupfereimer)
    clear_scene()
    m_stone = make_pbr_tex_mat("Well_Stone", "sandstone", normal_strength=0.9, uv_scale=0.6)
    m_wood = make_pbr_tex_mat("Well_Wood", "cedar", normal_strength=0.85, uv_scale=0.7)
    m_brass = make_pbr_tex_mat("Well_Brass", "brass", metallic=0.88, normal_strength=0.5, uv_scale=1.2)
    m_water = make_solid_mat("Well_Water", (0.08, 0.50, 0.56, 1.0), rough=0.08)
    add_cyl((0.0, 0.0, 0.46), 1.24, 0.92, m_stone, verts=16, bevel=0.03)
    add_torus((0.0, 0.0, 0.94), 1.18, 0.14, m_stone, maj_seg=32, min_seg=14)
    add_cyl((0.0, 0.0, 0.78), 1.02, 0.06, m_water, verts=24, bevel=0.005)
    for sx in (-1.05, 1.05):
        add_cyl((sx, 0.0, 1.72), 0.09, 1.85, m_wood, verts=16, bevel=0.008)
    add_box((0.0, 0.0, 2.66), (2.48, 0.22, 0.20), m_wood, bevel=0.02)
    add_cyl((0.0, 0.0, 2.38), 0.07, 2.10, m_wood, verts=16, rot=(0.0, math.radians(90.0), 0.0), bevel=0.006)
    add_cone((0.0, 0.0, 1.56), 0.16, 0.22, 0.30, m_brass, verts=16, bevel=0.008)
    export_glb("mod_desert_well.glb")

    # 3) Oasen-Herd (Sandstein-Ofen + Kupferkessel + glimmende Kohlen)
    clear_scene()
    m_stone = make_pbr_tex_mat("Hearth_Stone", "sandstone", normal_strength=0.9, uv_scale=0.65)
    m_brass = make_pbr_tex_mat("Hearth_Copper", "brass", metallic=0.88, normal_strength=0.55, uv_scale=1.2)
    m_ember = make_solid_mat("Hearth_Ember", (1.0, 0.32, 0.06, 1.0), rough=0.4, emission_strength=3.8)
    add_box((0.0, 0.0, 0.48), (1.75, 1.22, 0.96), m_stone, bevel=0.035)
    add_cyl((0.0, 0.0, 0.98), 0.46, 0.08, m_ember, verts=20, bevel=0.006)
    pot_prof = [(0.24, 0.0), (0.38, 0.14), (0.40, 0.34), (0.30, 0.48), (0.34, 0.52)]
    add_lathe_mesh("CopperPot", pot_prof, (0.0, 0.0, 0.98), m_brass, segs=28, uv_scale=1.0)
    export_glb("mod_oasis_hearth.glb")

    # 4) Manuskript-Lesepult (Geschnitztes Zedernholz + Pergament-Buch + Messing-Ecken)
    clear_scene()
    m_wood = make_pbr_tex_mat("Lectern_Cedar", "cedar", normal_strength=0.9, uv_scale=0.8)
    m_parch = make_pbr_tex_mat("Lectern_Parch", "marble", normal_strength=0.3, uv_scale=1.0)
    m_brass = make_pbr_tex_mat("Lectern_Brass", "brass", metallic=0.90, normal_strength=0.45, uv_scale=1.2)
    add_box((0.0, 0.0, 0.08), (0.82, 0.72, 0.16), m_wood, bevel=0.02)
    add_cyl((0.0, 0.0, 0.62), 0.18, 0.98, m_wood, verts=8, bevel=0.015)
    add_box((0.0, 0.0, 1.18), (0.96, 0.66, 0.08), m_wood, rot=(math.radians(24.0), 0.0, 0.0), bevel=0.015)
    add_box((0.0, 0.02, 1.24), (0.74, 0.48, 0.06), m_parch, rot=(math.radians(24.0), 0.0, 0.0), bevel=0.01)
    add_torus((0.0, 0.0, 0.62), 0.21, 0.025, m_brass, maj_seg=24, min_seg=10)
    export_glb("mod_manuscript_lectern.glb")

    # 5) Schnellreise-Wegstein (Zellige-Monolith + schwebender goldener Kompassring)
    clear_scene()
    m_zellige = make_pbr_tex_mat("Way_Zellige", "zellige", metallic=0.08, normal_strength=0.9, uv_scale=0.9)
    m_stone = make_pbr_tex_mat("Way_Stone", "sandstone", normal_strength=0.85, uv_scale=0.6)
    m_gold = make_solid_mat("Way_Gold", (0.98, 0.78, 0.30, 1.0), rough=0.18, metallic=0.95, emission_strength=1.6)
    add_cyl((0.0, 0.0, 0.16), 1.02, 0.32, m_stone, verts=8, bevel=0.03)
    add_cone((0.0, 0.0, 1.38), 0.68, 0.24, 2.20, m_zellige, verts=8, bevel=0.02)
    add_torus((0.0, 0.0, 1.72), 0.86, 0.055, m_gold, maj_seg=56, min_seg=16, rot=(math.radians(18.0), 0.0, 0.0))
    add_sphere((0.0, 0.0, 2.66), 0.16, m_gold, segs=24, rings=16)
    export_glb("mod_fast_travel_waystone.glb")

    # 6) Meister-Obelisk (Marmor-Sockel + vergoldeter Obelisk mit Zellige-Band)
    clear_scene()
    m_marble = make_pbr_tex_mat("Ob_Marble", "marble", normal_strength=0.4, uv_scale=0.7)
    m_brass = make_pbr_tex_mat("Ob_Brass", "brass", metallic=0.92, normal_strength=0.45, uv_scale=0.9)
    m_zellige = make_pbr_tex_mat("Ob_Zellige", "zellige", normal_strength=0.8, uv_scale=1.1)
    add_box((0.0, 0.0, 0.25), (1.32, 1.32, 0.50), m_marble, bevel=0.035)
    add_box((0.0, 0.0, 0.62), (1.04, 1.04, 0.24), m_zellige, bevel=0.015)
    add_cone((0.0, 0.0, 2.35), 0.54, 0.12, 3.20, m_brass, verts=4, rot=(0.0, 0.0, math.radians(45.0)), bevel=0.018)
    add_cone((0.0, 0.0, 4.18), 0.13, 0.005, 0.46, m_brass, verts=4, rot=(0.0, 0.0, math.radians(45.0)), bevel=0.005)
    export_glb("mod_master_obelisk.glb")

    # 7) Sternenruinen-Saeule (Kannelierte Sandsteinsaeule mit Kapitell & Messingring)
    clear_scene()
    m_stone = make_pbr_tex_mat("Pillar_Stone", "sandstone", normal_strength=0.95, uv_scale=0.55)
    m_brass = make_pbr_tex_mat("Pillar_Brass", "brass", metallic=0.88, normal_strength=0.5, uv_scale=1.2)
    add_box((0.0, 0.0, 0.22), (1.12, 1.12, 0.44), m_stone, bevel=0.03)
    add_cyl((0.0, 0.0, 2.15), 0.38, 3.45, m_stone, verts=16, bevel=0.018)
    add_torus((0.0, 0.0, 0.52), 0.42, 0.045, m_brass, maj_seg=32, min_seg=12)
    add_torus((0.0, 0.0, 3.82), 0.42, 0.045, m_brass, maj_seg=32, min_seg=12)
    add_cone((0.0, 0.0, 4.08), 0.38, 0.56, 0.42, m_stone, verts=8, bevel=0.02)
    export_glb("mod_star_ruin_pillar.glb")


if __name__ == "__main__":
    build_sandstone_archway()
    build_caravanserai_fountain()
    build_brass_astrolabe()
    build_market_stall()
    build_arabian_lantern()
    build_letter_stele()
    build_sky_bridge_arch()
    build_dhow_boat()
    build_observatory_dome()
    build_remaining_hq_props()
    print("Alle 16 HQ-PBR 3D-Modelle erfolgreich als glTF 2.0 (.glb) exportiert!")
