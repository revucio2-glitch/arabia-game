"""
ARABIA - Die verlorene Sprache (v2.0.0)
Hochdetaillierter Blender-4.x-Generator fuer 5 neue lebende 3D-Assets mit echten
eingebetteten 512x512 PBR-Texturen (Albedo + Roughness + Normal aus assets/textures/pbr/):
  1. char_falcon_shahin.glb  (Begleiter-Falke Shahin - صَقْرٌ mit Schwingen & Falknerblock)
  2. char_arabian_camel.glb  (Wuestenkamel - جَمَلٌ mit Beduinen-Satteldecke & Messingbuegeln)
  3. char_arabian_horse.glb  (Arabisches Pferd - حِصَانٌ mit geschwungenem Hals & Prunksattel)
  4. char_scholar_karim.glb  (Gelehrter Meister Karim - الأُسْتَاذُ كَرِيم mit Turban & Schriftrolle)
  5. char_date_palm.glb      (Oasen-Dattelpalme - نَخْلَةٌ mit Ringstamm, 12 Wedeln & Datteln)

Ausfuehrung:
    blender --background --python-exit-code 1 --python tools/blender_generate_hq_characters_kit.py
"""

import math
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector, Matrix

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


def make_pbr_tex_mat(
    mat_name: str,
    tex_prefix: str,
    metallic: float = 0.0,
    normal_strength: float = 0.85,
    uv_scale: float = 1.0,
):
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


def make_solid_mat(name: str, rgba, rough=0.65, metallic=0.0, emission_strength=0.0):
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


def box_uv_project(obj, scale: float = 0.6) -> None:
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


def finish_mesh(obj, mat, bevel_width=0.0, smooth=True, uv_scale=0.6):
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if bevel_width > 0.0:
        bev = obj.modifiers.new("Bevel", "BEVEL")
        bev.width = bevel_width
        bev.segments = 2
        bev.limit_method = "ANGLE"
        bev.angle_limit = math.radians(34.0)
        bpy.ops.object.modifier_apply(modifier=bev.name)
    if smooth:
        for p in obj.data.polygons:
            p.use_smooth = True
        if hasattr(obj.data, "use_auto_smooth"):
            obj.data.use_auto_smooth = True
            obj.data.auto_smooth_angle = math.radians(48.0)
    box_uv_project(obj, scale=uv_scale)
    return obj


def add_sphere(loc, r, mat, scale=(1, 1, 1), rot=(0, 0, 0), segs=24, rings=16, uv_scale=0.8):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=r, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.scale = scale
    return finish_mesh(o, mat, smooth=True, uv_scale=uv_scale)


def add_cyl(loc, r, depth, mat, rot=(0, 0, 0), verts=18, bevel=0.008, uv_scale=0.7):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    return finish_mesh(o, mat, bevel_width=bevel, smooth=True, uv_scale=uv_scale)


def add_cone(loc, r1, r2, depth, mat, rot=(0, 0, 0), verts=18, bevel=0.006, uv_scale=0.7):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    return finish_mesh(o, mat, bevel_width=bevel, smooth=True, uv_scale=uv_scale)


def add_torus(loc, maj, minr, mat, rot=(0, 0, 0), maj_s=36, min_s=14, uv_scale=1.0):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=maj_s, minor_segments=min_s,
        major_radius=maj, minor_radius=minr, location=loc, rotation=rot,
    )
    o = bpy.context.active_object
    return finish_mesh(o, mat, smooth=True, uv_scale=uv_scale)


def add_box(loc, size, mat, rot=(0, 0, 0), bevel=0.015, uv_scale=0.6):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.scale = size
    return finish_mesh(o, mat, bevel_width=bevel, smooth=True, uv_scale=uv_scale)


def add_tube_along_curve(name: str, pts_radii: list[tuple[Vector, float]], mat, segs=16, cap=True, uv_scale=0.8):
    """Organischer Schlauch entlang einer 3D-Kurve (Hals, Beine, Stamm, Schweif, Schnabel)."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()

    rings = []
    n = len(pts_radii)
    prev_up = Vector((0, 0, 1))
    for i, (pt, rad) in enumerate(pts_radii):
        if i == 0:
            tang = (pts_radii[1][0] - pt).normalized()
        elif i == n - 1:
            tang = (pt - pts_radii[i - 1][0]).normalized()
        else:
            tang = (pts_radii[i + 1][0] - pts_radii[i - 1][0]).normalized()

        ref = prev_up if abs(tang.dot(prev_up)) < 0.92 else Vector((1, 0, 0))
        side = tang.cross(ref).normalized()
        up = side.cross(tang).normalized()
        prev_up = up

        ring = []
        for s in range(segs):
            a = 2.0 * math.pi * s / segs
            offset = (side * math.cos(a) + up * math.sin(a)) * rad
            ring.append(bm.verts.new(pt + offset))
        rings.append(ring)

    for i in range(n - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(segs):
            sn = (s + 1) % segs
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
    if cap and pts_radii[0][1] > 0.004:
        bm.faces.new(list(reversed(rings[0])))
    if cap and pts_radii[-1][1] > 0.004:
        bm.faces.new(rings[-1])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    return finish_mesh(obj, mat, smooth=True, uv_scale=uv_scale)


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
    print(f"HQ Charakter/Prop Exportiert: {target.name} ({target.stat().st_size / 1024:.1f} KB)")


# =============================================================================
# 1. BEGLEITER-FALKE SHAHIN (صَقْرٌ شَاهِينٌ) – Ausgebreitete Schwingen auf Falknerblock
# =============================================================================
def build_falcon_shahin() -> None:
    clear_scene()
    m_wood = make_pbr_tex_mat("Falcon_Perch_Cedar", "cedar", normal_strength=0.85, uv_scale=1.0)
    m_brass = make_pbr_tex_mat("Falcon_Brass", "brass", metallic=0.92, normal_strength=0.45, uv_scale=1.4)
    m_feather_dark = make_solid_mat("Falcon_Slate", (0.20, 0.16, 0.14, 1.0), rough=0.72)
    m_feather_chest = make_solid_mat("Falcon_Cream", (0.86, 0.78, 0.64, 1.0), rough=0.78)
    m_wing_tip = make_solid_mat("Falcon_WingTip", (0.12, 0.10, 0.11, 1.0), rough=0.68)
    m_beak = make_solid_mat("Falcon_GoldBeak", (0.88, 0.66, 0.18, 1.0), rough=0.32, metallic=0.15)
    m_eye = make_solid_mat("Falcon_AmberEye", (0.06, 0.04, 0.03, 1.0), rough=0.06)

    # Geschnitzter Falkner-Sockel (Zedernholz + Messingring)
    add_cyl((0.0, 0.0, 0.05), 0.28, 0.10, m_wood, verts=16, bevel=0.01)
    add_cone((0.0, 0.0, 0.24), 0.14, 0.19, 0.30, m_wood, verts=16, bevel=0.01)
    add_torus((0.0, 0.0, 0.38), 0.19, 0.022, m_brass, maj_s=32, min_s=12)

    # Kraeftige Falken-Krallen & Messing-Fussringe
    for sx in (-0.08, 0.08):
        add_cyl((sx, 0.0, 0.48), 0.022, 0.20, m_beak, rot=(math.radians(-12), 0, 0), verts=12, bevel=0.003)
        add_torus((sx, 0.01, 0.44), 0.029, 0.008, m_brass, maj_s=20, min_s=8)
        for ta in (-0.45, 0.0, 0.45):
            add_cyl((sx + math.sin(ta) * 0.05, -0.06, 0.40), 0.011, 0.10, m_beak, rot=(math.radians(82), 0, ta), verts=8, bevel=0.0)

    # Aerodynamischer Koerper + helle Brust
    add_sphere((0.0, 0.02, 0.72), 0.20, m_feather_dark, scale=(0.88, 1.38, 1.12), rot=(math.radians(28), 0, 0))
    add_sphere((0.0, -0.09, 0.70), 0.15, m_feather_chest, scale=(0.82, 0.85, 1.15), rot=(math.radians(22), 0, 0))

    # Kopf, dunkler Wangenstreif, gekruemmter Hakenschnabel & glanzvolle Augen
    add_sphere((0.0, -0.15, 0.98), 0.125, m_feather_dark, scale=(0.94, 1.12, 0.96))
    add_sphere((0.0, -0.16, 0.92), 0.095, m_feather_chest, scale=(0.88, 0.92, 0.72))
    add_tube_along_curve(
        "FalconBeak",
        [
            (Vector((0.0, -0.24, 0.98)), 0.042),
            (Vector((0.0, -0.33, 0.96)), 0.026),
            (Vector((0.0, -0.37, 0.90)), 0.006),
        ],
        m_beak, segs=12,
    )
    for sx in (-0.088, 0.088):
        add_sphere((sx, -0.21, 1.00), 0.026, m_beak, segs=14, rings=10)
        add_sphere((sx * 1.08, -0.225, 1.00), 0.018, m_eye, segs=14, rings=10)

    # Majestaetische, durchgehende geschwungene Falken-Schwingen (bmesh Tragflaeche + gefaecherte Spitzen)
    for side in (-1.0, 1.0):
        mesh = bpy.data.meshes.new(f"FalconWing_{int(side)}")
        wobj = bpy.data.objects.new(f"FalconWing_{int(side)}", mesh)
        bpy.context.scene.collection.objects.link(wobj)
        bm = bmesh.new()
        stations = [
            (0.14, -0.02, 0.80, 0.34, 0.055),
            (0.38,  0.04, 0.96, 0.38, 0.048),
            (0.68,  0.14, 1.08, 0.34, 0.036),
            (0.96,  0.24, 1.12, 0.24, 0.024),
            (1.18,  0.34, 1.10, 0.11, 0.014),
        ]
        rings_w = []
        for sx, sy, sz, chord, thick in stations:
            lead = Vector((side * sx, sy - chord * 0.28, sz))
            mid_t = Vector((side * sx, sy + chord * 0.15, sz + thick))
            trail = Vector((side * sx, sy + chord * 0.72, sz - 0.05))
            mid_b = Vector((side * sx, sy + chord * 0.15, sz - thick * 0.65))
            rings_w.append([bm.verts.new(lead), bm.verts.new(mid_t), bm.verts.new(trail), bm.verts.new(mid_b)])
        for i in range(len(rings_w) - 1):
            r0, r1 = rings_w[i], rings_w[i + 1]
            for k in range(4):
                kn = (k + 1) % 4
                bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
        bm.faces.new(list(reversed(rings_w[0])))
        bm.faces.new(rings_w[-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(mesh)
        bm.free()
        finish_mesh(wobj, m_feather_dark, smooth=True, uv_scale=0.8)

        # 5 dunkle Handschwingen-Spitzen sauber an der Fluegelspitze
        for fi in range(5):
            t = fi / 4.0
            add_box(
                (side * (0.98 + t * 0.24), 0.30 + t * 0.16, 1.07 - t * 0.03),
                (0.28, 0.075, 0.018),
                m_wing_tip,
                rot=(math.radians(8), side * math.radians(-8), side * math.radians(-22 - fi * 8)),
                bevel=0.004,
            )

    # Gefaecherter Schwanz (5 Steuerfedern)
    for ti in range(-2, 3):
        ang = ti * 0.14
        add_box(
            (math.sin(ang) * 0.14, 0.34, 0.54),
            (0.085, 0.42, 0.020),
            m_wing_tip if abs(ti) == 2 else m_feather_dark,
            rot=(math.radians(-32), 0, ang),
            bevel=0.004,
        )

    export_glb("char_falcon_shahin.glb")


# =============================================================================
# 2. WUESTENKAMEL (جَمَلٌ عَرَبِيٌّ) – Beduinen-Satteldecke, Gepaeck & Messing-Zaumzeug
# =============================================================================
def build_arabian_camel() -> None:
    clear_scene()
    m_fur = make_solid_mat("Camel_SandFur", (0.76, 0.58, 0.36, 1.0), rough=0.88)
    m_fur_dark = make_solid_mat("Camel_DarkFur", (0.50, 0.35, 0.20, 1.0), rough=0.90)
    m_fabric = make_pbr_tex_mat("Camel_SaddleFabric", "fabric", normal_strength=0.85, uv_scale=1.1)
    m_leather = make_pbr_tex_mat("Camel_Leather", "cedar", normal_strength=0.75, uv_scale=1.2)
    m_brass = make_pbr_tex_mat("Camel_Brass", "brass", metallic=0.90, normal_strength=0.45, uv_scale=1.4)
    m_eye = make_solid_mat("Camel_Eye", (0.06, 0.04, 0.03, 1.0), rough=0.08)

    # Kraeftiger Rumpf & markanter Dromedar-Hoecker
    add_sphere((0.0, 0.0, 1.48), 0.56, m_fur, scale=(0.76, 1.55, 0.88))
    add_sphere((0.0, 0.04, 1.96), 0.36, m_fur, scale=(0.82, 1.15, 0.95))
    add_sphere((0.0, -0.52, 1.44), 0.40, m_fur, scale=(0.82, 0.92, 0.90))

    # Geschwungener S-foermiger Kamelhals
    add_tube_along_curve(
        "CamelNeck",
        [
            (Vector((0.0, -0.70, 1.38)), 0.25),
            (Vector((0.0, -1.04, 1.30)), 0.19),
            (Vector((0.0, -1.30, 1.58)), 0.16),
            (Vector((0.0, -1.36, 2.02)), 0.15),
            (Vector((0.0, -1.42, 2.24)), 0.14),
        ],
        m_fur, segs=18,
    )
    # Lange Kehlmahne
    add_sphere((0.0, -1.16, 1.46), 0.16, m_fur_dark, scale=(0.55, 0.95, 1.65), rot=(math.radians(38), 0, 0))

    # Charakteristischer Kamelkopf, Schnauze, Ohren & Augen
    add_sphere((0.0, -1.56, 2.24), 0.17, m_fur, scale=(0.82, 1.35, 0.84))
    add_sphere((0.0, -1.78, 2.18), 0.12, m_fur, scale=(0.78, 1.18, 0.72))
    for sx in (-0.12, 0.12):
        add_sphere((sx, -1.54, 2.31), 0.032, m_eye, segs=12, rings=8)
        add_sphere((sx * 1.15, -1.40, 2.37), 0.048, m_fur_dark, scale=(0.7, 0.5, 1.1))
    # Zaumzeug + Messingringe
    add_torus((0.0, -1.68, 2.20), 0.12, 0.016, m_leather, rot=(math.radians(82), 0, 0), maj_s=24, min_s=8)
    add_torus((0.0, -1.48, 2.24), 0.145, 0.016, m_leather, rot=(math.radians(78), 0, 0), maj_s=24, min_s=8)
    for sx in (-0.13, 0.13):
        add_torus((sx, -1.66, 2.18), 0.032, 0.008, m_brass, rot=(0, math.radians(90), 0), maj_s=18, min_s=8)

    # 4 lange, schlanke Kamelbeine mit Gelenken & breiten Wuesten-Sohlen
    legs = [
        (-0.29, -0.58, 0.08),
        (0.29, -0.54, -0.06),
        (-0.29, 0.56, -0.07),
        (0.29, 0.58, 0.07),
    ]
    for idx, (lx, ly, stride) in enumerate(legs):
        add_tube_along_curve(
            f"CamelLeg_{idx}",
            [
                (Vector((lx, ly, 1.34)), 0.15),
                (Vector((lx, ly + stride * 0.4, 0.76)), 0.088),
                (Vector((lx, ly + stride, 0.10)), 0.068),
                (Vector((lx, ly + stride - 0.03, 0.02)), 0.115),
            ],
            m_fur, segs=14,
        )
        add_sphere((lx, ly + stride * 0.4, 0.76), 0.098, m_fur_dark, segs=14, rings=10)

    # Quastenschwanz
    add_tube_along_curve(
        "CamelTail",
        [
            (Vector((0.0, 0.80, 1.48)), 0.055),
            (Vector((0.0, 0.94, 1.18)), 0.038),
            (Vector((0.0, 0.98, 0.92)), 0.060),
        ],
        m_fur_dark, segs=12,
    )

    # Praechtige rot-goldene Beduinen-Satteldecke + Holz-Sattelknauf + Satteltaschen
    add_box((0.0, 0.02, 1.78), (0.98, 1.18, 0.44), m_fabric, bevel=0.08, uv_scale=1.1)
    add_cyl((0.0, -0.34, 2.26), 0.055, 0.36, m_leather, rot=(math.radians(-18), 0, 0), verts=14, bevel=0.01)
    add_sphere((0.0, -0.39, 2.44), 0.072, m_brass, segs=16, rings=12)
    add_cyl((0.0, 0.36, 2.24), 0.055, 0.32, m_leather, rot=(math.radians(18), 0, 0), verts=14, bevel=0.01)
    add_sphere((0.0, 0.40, 2.40), 0.068, m_brass, segs=16, rings=12)
    for sx in (-0.54, 0.54):
        add_box((sx, 0.16, 1.54), (0.20, 0.56, 0.44), m_leather, bevel=0.04)
        add_torus((sx * 1.06, -0.14, 1.14), 0.09, 0.015, m_brass, rot=(0, math.radians(90), 0), maj_s=20, min_s=8)

    export_glb("char_arabian_camel.glb")


# =============================================================================
# 3. ARABISCHES PFERD (حِصَانٌ عَرَبِيٌّ) – Edler Hengst mit Prunkdecke & Maehne
# =============================================================================
def build_arabian_horse() -> None:
    clear_scene()
    m_coat = make_solid_mat("Horse_Chestnut", (0.42, 0.19, 0.10, 1.0), rough=0.46)
    m_mane = make_solid_mat("Horse_DarkMane", (0.09, 0.06, 0.05, 1.0), rough=0.72)
    m_hoof = make_solid_mat("Horse_Hoof", (0.14, 0.11, 0.09, 1.0), rough=0.38)
    m_fabric = make_pbr_tex_mat("Horse_RoyalCloth", "fabric", normal_strength=0.85, uv_scale=1.2)
    m_leather = make_pbr_tex_mat("Horse_SaddleLeather", "cedar", normal_strength=0.75, uv_scale=1.3)
    m_brass = make_pbr_tex_mat("Horse_GoldBridle", "brass", metallic=0.92, normal_strength=0.45, uv_scale=1.4)
    m_eye = make_solid_mat("Horse_Eye", (0.04, 0.03, 0.02, 1.0), rough=0.05)

    # Athletischer Koerper, Brust & Kruppe
    add_sphere((0.0, 0.0, 1.24), 0.44, m_coat, scale=(0.82, 1.72, 0.88))
    add_sphere((0.0, -0.52, 1.28), 0.36, m_coat, scale=(0.86, 0.95, 0.96))
    add_sphere((0.0, 0.56, 1.28), 0.38, m_coat, scale=(0.88, 1.02, 0.94))

    # Stolz gewoelbter Araber-Hals
    add_tube_along_curve(
        "HorseNeck",
        [
            (Vector((0.0, -0.62, 1.32)), 0.24),
            (Vector((0.0, -0.84, 1.62)), 0.18),
            (Vector((0.0, -0.96, 1.94)), 0.15),
            (Vector((0.0, -1.04, 2.08)), 0.13),
        ],
        m_coat, segs=18,
    )
    # Fließende schwarze Maehne am hinteren Halskamm + Schopf
    for mi in range(8):
        t = mi / 7.0
        add_sphere(
            (0.0, -0.50 - t * 0.36, 1.50 + t * 0.62),
            0.105, m_mane, scale=(0.48, 1.15, 1.45), rot=(math.radians(-26), 0, 0),
        )
    add_sphere((0.0, -1.08, 2.15), 0.08, m_mane, scale=(0.65, 1.25, 0.75))

    # Edler schmaler Araberkopf mit Ohren & goldenem Zaumzeug
    add_tube_along_curve(
        "HorseHead",
        [
            (Vector((0.0, -1.02, 2.08)), 0.14),
            (Vector((0.0, -1.24, 1.98)), 0.115),
            (Vector((0.0, -1.44, 1.84)), 0.088),
        ],
        m_coat, segs=16,
    )
    for sx in (-0.095, 0.095):
        add_sphere((sx, -1.16, 2.04), 0.028, m_eye, segs=12, rings=8)
        add_cone((sx * 0.9, -1.00, 2.22), 0.042, 0.008, 0.16, m_coat, rot=(math.radians(-14), sx * 1.4, 0), verts=12, bevel=0.0)
    add_torus((0.0, -1.36, 1.90), 0.098, 0.013, m_brass, rot=(math.radians(52), 0, 0), maj_s=24, min_s=8)
    add_torus((0.0, -1.14, 2.02), 0.132, 0.013, m_leather, rot=(math.radians(52), 0, 0), maj_s=24, min_s=8)

    # 4 schlanke, kraftvolle Beine + Hufe
    legs = [
        (-0.23, -0.54, 0.09),
        (0.23, -0.52, -0.08),
        (-0.23, 0.56, -0.07),
        (0.23, 0.58, 0.08),
    ]
    for idx, (lx, ly, stride) in enumerate(legs):
        add_tube_along_curve(
            f"HorseLeg_{idx}",
            [
                (Vector((lx, ly, 1.14)), 0.135),
                (Vector((lx, ly + stride * 0.5, 0.62)), 0.070),
                (Vector((lx, ly + stride, 0.12)), 0.054),
            ],
            m_coat, segs=14,
        )
        add_cyl((lx, ly + stride - 0.01, 0.055), 0.068, 0.11, m_hoof, verts=14, bevel=0.008)

    # Hoher, stolzer Araber-Schweif
    add_tube_along_curve(
        "HorseTail",
        [
            (Vector((0.0, 0.86, 1.38)), 0.075),
            (Vector((0.0, 1.08, 1.32)), 0.095),
            (Vector((0.0, 1.18, 0.96)), 0.105),
            (Vector((0.0, 1.16, 0.56)), 0.065),
            (Vector((0.0, 1.14, 0.36)), 0.022),
        ],
        m_mane, segs=14,
    )

    # Koenigliche rot-goldene Satteldecke + Ledersattel + Messing-Steigbuegel
    add_box((0.0, 0.04, 1.42), (0.80, 0.92, 0.36), m_fabric, bevel=0.06, uv_scale=1.2)
    add_sphere((0.0, 0.02, 1.64), 0.32, m_leather, scale=(0.98, 1.15, 0.38))
    add_sphere((0.0, -0.24, 1.72), 0.11, m_brass, scale=(1.1, 0.7, 0.9))
    for sx in (-0.42, 0.42):
        add_cyl((sx, 0.0, 1.22), 0.016, 0.52, m_leather, verts=8, bevel=0.0)
        add_torus((sx, 0.0, 0.94), 0.075, 0.014, m_brass, rot=(0, math.radians(90), 0), maj_s=20, min_s=8)

    export_glb("char_arabian_horse.glb")


# =============================================================================
# 4. MEISTER KARIM / ARABISCHER GELEHRTER (الأُسْتَاذُ كَرِيم) – Gewand, Turban & Schriftrolle
# =============================================================================
def build_scholar_karim() -> None:
    clear_scene()
    m_robe = make_solid_mat("Scholar_IndigoRobe", (0.14, 0.24, 0.44, 1.0), rough=0.80)
    m_inner = make_pbr_tex_mat("Scholar_CreamTunic", "marble", normal_strength=0.35, uv_scale=1.1)
    m_sash = make_pbr_tex_mat("Scholar_BazaarSash", "fabric", normal_strength=0.8, uv_scale=1.4)
    m_skin = make_solid_mat("Scholar_WarmSkin", (0.72, 0.52, 0.38, 1.0), rough=0.58)
    m_beard = make_solid_mat("Scholar_SilverBeard", (0.28, 0.25, 0.23, 1.0), rough=0.82)
    m_brass = make_pbr_tex_mat("Scholar_GoldTrim", "brass", metallic=0.90, normal_strength=0.45, uv_scale=1.5)
    m_scroll = make_solid_mat("Scholar_GlowScroll", (0.98, 0.88, 0.64, 1.0), rough=0.38, emission_strength=0.9)
    m_eye = make_solid_mat("Scholar_Eye", (0.06, 0.05, 0.04, 1.0), rough=0.08)

    # Fließendes langes Gelehrten-Gewand (Kaftan + Untergewand + goldene Borte)
    add_cone((0.0, 0.0, 0.54), 0.42, 0.25, 1.08, m_robe, verts=28, bevel=0.02)
    add_cone((0.0, -0.04, 0.56), 0.22, 0.16, 1.06, m_inner, verts=20, bevel=0.01)
    add_cyl((0.0, 0.0, 1.24), 0.24, 0.42, m_robe, verts=24, bevel=0.02)
    # Gewebte Schaerpe + goldener Guertelring
    add_torus((0.0, 0.0, 1.04), 0.245, 0.055, m_sash, maj_s=32, min_s=12)
    add_torus((0.0, 0.0, 1.04), 0.268, 0.016, m_brass, maj_s=32, min_s=10)
    # Breite Schultern / Mantelkragen
    add_sphere((0.0, 0.0, 1.44), 0.28, m_robe, scale=(1.22, 0.84, 0.58))
    add_torus((0.0, 0.0, 1.50), 0.145, 0.028, m_brass, maj_s=28, min_s=10)

    # Kopf, weiser Bart, freundliche Augen & gewickelter Turban (عِمَامَةٌ)
    add_cyl((0.0, 0.0, 1.56), 0.075, 0.12, m_skin, verts=16, bevel=0.0)
    add_sphere((0.0, 0.0, 1.72), 0.155, m_skin, scale=(0.94, 1.02, 1.08))
    add_sphere((0.0, -0.07, 1.62), 0.115, m_beard, scale=(0.88, 0.82, 1.08))
    for sx in (-0.055, 0.055):
        add_sphere((sx, -0.142, 1.74), 0.019, m_eye, segs=12, rings=8)
    # Mehrlagiger Turban mit Gold-Brosche
    add_torus((0.0, 0.0, 1.84), 0.165, 0.068, m_inner, maj_s=36, min_s=16)
    add_torus((0.0, 0.0, 1.90), 0.145, 0.056, m_sash, rot=(math.radians(8), 0, 0), maj_s=36, min_s=14)
    add_sphere((0.0, 0.0, 1.92), 0.125, m_inner, scale=(1.0, 1.0, 0.72))
    add_sphere((0.0, -0.20, 1.88), 0.036, m_brass, segs=16, rings=10)

    # Linker Arm haelt eine leuchtende goldene Kalligrafie-Schriftrolle
    add_tube_along_curve(
        "LeftArm",
        [
            (Vector((-0.28, 0.0, 1.40)), 0.088),
            (Vector((-0.36, -0.10, 1.18)), 0.076),
            (Vector((-0.24, -0.32, 1.16)), 0.064),
        ],
        m_robe, segs=14,
    )
    add_sphere((-0.22, -0.36, 1.16), 0.052, m_skin, segs=14, rings=10)
    add_cyl((-0.18, -0.40, 1.20), 0.042, 0.34, m_scroll, rot=(math.radians(15), math.radians(72), 0), verts=18, bevel=0.004)
    add_torus((-0.18, -0.40, 1.20), 0.048, 0.010, m_brass, rot=(math.radians(15), math.radians(72), 0), maj_s=20, min_s=8)

    # Rechter Arm mit freundlicher Einladungs-Geste + goldener Gelehrten-Stab
    add_tube_along_curve(
        "RightArm",
        [
            (Vector((0.28, 0.0, 1.40)), 0.088),
            (Vector((0.38, -0.06, 1.18)), 0.076),
            (Vector((0.36, -0.22, 1.12)), 0.064),
        ],
        m_robe, segs=14,
    )
    add_sphere((0.36, -0.26, 1.12), 0.052, m_skin, segs=14, rings=10)
    add_cyl((0.40, -0.26, 0.96), 0.022, 1.92, m_brass, verts=14, bevel=0.004)
    add_torus((0.40, -0.26, 1.98), 0.095, 0.020, m_brass, rot=(math.radians(90), 0, 0), maj_s=28, min_s=10)

    # Ledersandalen am Boden
    for sx in (-0.12, 0.12):
        add_box((sx, -0.06, 0.04), (0.12, 0.24, 0.08), m_beard, bevel=0.02)

    export_glb("char_scholar_karim.glb")


# =============================================================================
# 5. OASEN-DATTELPALME (نَخْلَةُ الوَاحَةِ) – Ringstamm, 12 gebogene Wedel & Datteln
# =============================================================================
def build_date_palm() -> None:
    clear_scene()
    m_trunk = make_pbr_tex_mat("Palm_Trunk_Cedar", "cedar", normal_strength=0.95, uv_scale=0.8)
    m_frond = make_solid_mat("Palm_OasisGreen", (0.18, 0.44, 0.19, 1.0), rough=0.64)
    m_frond_light = make_solid_mat("Palm_SunGreen", (0.26, 0.54, 0.22, 1.0), rough=0.58)
    m_dates = make_solid_mat("Palm_GoldenDates", (0.78, 0.44, 0.10, 1.0), rough=0.36)

    # Natuerlich leicht geschwungener Palmenstamm mit charakteristischen Rindenringen
    trunk_pts = [
        (Vector((0.0, 0.0, 0.0)), 0.38),
        (Vector((0.08, 0.04, 1.1)), 0.31),
        (Vector((0.20, 0.09, 2.3)), 0.27),
        (Vector((0.28, 0.12, 3.6)), 0.23),
        (Vector((0.26, 0.10, 4.9)), 0.20),
        (Vector((0.22, 0.08, 5.7)), 0.24),
    ]
    add_tube_along_curve("PalmTrunk", trunk_pts, m_trunk, segs=16, uv_scale=0.75)

    # Rindenringe entlang des Stamms fuer plastische Silhouette
    for k in range(1, 13):
        t = k / 13.0
        idx = min(len(trunk_pts) - 2, int(t * (len(trunk_pts) - 1)))
        frac = t * (len(trunk_pts) - 1) - idx
        p = trunk_pts[idx][0].lerp(trunk_pts[idx + 1][0], frac)
        r = trunk_pts[idx][1] * (1.0 - frac) + trunk_pts[idx + 1][1] * frac
        add_torus(p, r * 1.02, 0.036, m_trunk, maj_s=18, min_s=8)

    crown = Vector((0.22, 0.08, 5.68))

    # 4 volle goldene Dattel-Rispen unter der Krone
    for di in range(4):
        a = di * math.pi / 2.0 + 0.35
        dc = crown + Vector((math.cos(a) * 0.34, math.sin(a) * 0.34, -0.32))
        add_sphere(dc, 0.17, m_dates, scale=(0.85, 0.85, 1.38), segs=14, rings=10)

    # 12 anmutig gebogene Palmwedel (2 Etagen: 7 aeussere + 5 obere)
    frond_specs = [
        (i * 2.0 * math.pi / 7.0, 2.55, 0.48, -0.78, m_frond) for i in range(7)
    ] + [
        (i * 2.0 * math.pi / 5.0 + 0.4, 2.05, 0.92, -0.25, m_frond_light) for i in range(5)
    ]

    for fidx, (yaw, length, lift, droop, fmat) in enumerate(frond_specs):
        mesh = bpy.data.meshes.new(f"PalmFrond_{fidx}")
        obj = bpy.data.objects.new(f"PalmFrond_{fidx}", mesh)
        bpy.context.scene.collection.objects.link(obj)
        bm = bmesh.new()

        dir_xy = Vector((math.cos(yaw), math.sin(yaw), 0.0))
        side_xy = Vector((-math.sin(yaw), math.cos(yaw), 0.0))

        steps = 10
        rows = []
        for s in range(steps):
            t = s / (steps - 1)
            # Parabel-Bogen: erst aufwaerts, dann elegant herabhaengend
            z_off = lift * math.sin(t * math.pi * 0.72) + droop * (t * t)
            center = crown + dir_xy * (t * length) + Vector((0.0, 0.0, z_off))
            half_w = 0.06 + math.sin(t * math.pi) * 0.44
            # Leichte V-Faltung der Fiederblaetter fuer realistisches Lichtspiel
            v_drop = -0.10 * math.sin(t * math.pi)
            vL = bm.verts.new(center - side_xy * half_w + Vector((0.0, 0.0, v_drop)))
            vC = bm.verts.new(center + Vector((0.0, 0.0, 0.03)))
            vR = bm.verts.new(center + side_xy * half_w + Vector((0.0, 0.0, v_drop)))
            rows.append((vL, vC, vR))

        for s in range(steps - 1):
            l0, c0, r0 = rows[s]
            l1, c1, r1 = rows[s + 1]
            bm.faces.new((l0, c0, c1, l1))
            bm.faces.new((c0, r0, r1, c1))

        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(mesh)
        bm.free()

        sol = obj.modifiers.new("Solidify", "SOLIDIFY")
        sol.thickness = 0.018
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=sol.name)
        finish_mesh(obj, fmat, smooth=True, uv_scale=0.6)

    export_glb("char_date_palm.glb")


def main() -> None:
    build_falcon_shahin()
    build_arabian_camel()
    build_arabian_horse()
    build_scholar_karim()
    build_date_palm()
    print("Alle 5 neuen HQ-PBR Charaktere, Reittiere & Dattelpalme erfolgreich als .glb exportiert!")


if __name__ == "__main__":
    main()
