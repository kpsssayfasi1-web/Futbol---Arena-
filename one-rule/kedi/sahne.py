"""python sahne.py <çıktı klasörü> G Y ÖRNEK test|k/n"""
import sys, os, math, json; import bpy; from mathutils import Vector
import kedi as K
OUT, W, H, SPP, SEL = sys.argv[1], *map(int, sys.argv[2:5]), sys.argv[5]; os.makedirs(OUT, exist_ok=True); HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection; kd = K.Kedi(col, float(os.environ.get("TUY", 1))); ck = K.cilek(col, .98); ck.location = (.50, -.05, 0); ck.rotation_euler = (0, 0, .6)
me = bpy.data.meshes.new("masa"); me.from_pydata([(-9, -6, 0), (9, -6, 0), (9, 2.6, 0), (-9, 2.6, 0)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); [setattr(uv.data[i], "uv", c) for i, c in enumerate(((0, 0), (3.4, 0), (3.4, 1.62), (0, 1.62)))]
m = K.mat("masa", "B98350", .4, Coat_Weight=.25, Coat_Roughness=.25); N, L = m.node_tree.nodes, m.node_tree.links; p = K.bsdf(m)
for k, s in (("Diffuse", "Base Color"), ("Rough", "Roughness"), ("nor_gl", None)):
    t = N.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(f"{HERE}/doku/oak_wood_planks_{k}.jpg")
    if k != "Diffuse": t.image.colorspace_settings.name = "Non-Color"
    if s: L.new(t.outputs[0], p.inputs[s])
    else: nm = N.new("ShaderNodeNormalMap"); L.new(t.outputs[0], nm.inputs["Color"]); L.new(nm.outputs[0], p.inputs["Normal"])
me.materials.append(m); o = bpy.data.objects.new("masa", me); col.objects.link(o)
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; e = N.new("ShaderNodeTexEnvironment"); e.image = bpy.data.images.load(f"{HERE}/hdri/{os.environ.get('HDRI', 'comfy_cafe')}.hdr"); mp, tc = N.new("ShaderNodeMapping"), N.new("ShaderNodeTexCoord"); L.new(tc.outputs["Generated"], mp.inputs[0]); L.new(mp.outputs[0], e.inputs[0]); L.new(e.outputs[0], N["Background"].inputs[0]); mp.inputs["Rotation"].default_value = (0, 0, math.radians(float(os.environ.get("RZ", 250)))); N["Background"].inputs[1].default_value = float(os.environ.get("HE", 1.1))
def area(en, c, loc, aim, size): l = bpy.data.lights.new("l", "AREA"); l.energy = en; l.color = K.lin(c); l.size = size; o = bpy.data.objects.new("l", l); col.objects.link(o); o.location = loc; o.rotation_euler = (Vector(aim)-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
area(150, "FFE3BC", (-2.6, -2.8, 3.2), (0, 0, .5), 1.6); area(170, "FFD199", (2.4, 2.4, 2.6), (0, 0, .6), 1.4); area(28, "DCE9FF", (2.6, -2.6, 1.2), (.2, 0, .5), 2); area(48, "FFF4E4", (-.4, -4.4, .35), (0, 0, .5), 2.2)
cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); col.objects.link(co); sc.camera = co; cam.sensor_fit = "VERTICAL"; cam.angle_y = math.radians(30); cam.dof.use_dof = True; cam.dof.aperture_fstop = .35
def kamera(loc, aim, fd): co.location = loc; co.rotation_euler = (Vector(aim)-Vector(loc)).to_track_quat("-Z", "Y").to_euler(); cam.dof.focus_distance = fd
r = sc.render; r.engine = "CYCLES"; cy = sc.cycles; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.use_denoising = True; cy.max_bounces = 8; cy.transparent_max_bounces = 16; cy.sample_clamp_indirect = 4; sc.cycles_curves.shape = "RIBBONS"; sc.cycles_curves.subdivisions = 2; r.use_persistent_data = True
r.resolution_x, r.resolution_y = W, H; r.threads_mode = "FIXED"; r.threads = int(os.environ.get("THREADS", 1)); sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; r.image_settings.file_format = "PNG"
import oyun, time
def kur(t):
    q = oyun.kare(t); kd.pose(**q["kedi"]); ck.rotation_euler = (math.radians(q["cilek"][1]), math.radians(q["cilek"][0]), .6); kamera(*q["kamera"]); return q["hud"]
if SEL.startswith("t="): T = [float(x) for x in SEL[2:].split(",")]
else: k, n = map(int, SEL.split("/")); T = [i/oyun.FPS for i in range(round(oyun.SURE*oyun.FPS))][k::n]
for t in T:
    f = os.path.abspath(f"{OUT}/{round(t*oyun.FPS):04d}.png")
    if os.path.exists(f): continue
    json.dump(kur(t), open(f+".json", "w")); r.filepath = f+".part.png"; z = time.time(); bpy.ops.render.render(write_still=True); os.replace(f+".part.png", f); print("KARE", round(t, 2), round(time.time()-z, 1), flush=True)
