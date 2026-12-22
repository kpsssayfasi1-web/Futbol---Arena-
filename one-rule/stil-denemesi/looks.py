"""LOOK=altin|kagit|oyuncak: aynı sahnenin üç gündüz görünümü (malzeme, ışık, gökyüzü)."""
import os, colorsys
LOOK = os.environ.get("LOOK", "")
def lin(hexa): return tuple((c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4) for c in (int(hexa[i:i+2], 16)/255 for i in (0, 2, 4)))
# hava perspektifi: (renk, şiddet, mesafe)
HAZES = {"altin": (lin("BBD3EA"), .95, 2600.0), "kagit": (lin("CDE9EA"), 1.0, 1700.0), "oyuncak": (lin("BFE6FB"), 1.0, 2100.0)}
SKY = {"altin": ("D9E6EF", "A9CBEA", "5F9FDC", "2F6FBE"), "kagit": ("E9F6F3", "BFE4E6", "8CCFD6", "5DB4C4"), "oyuncak": ("D8F3FF", "9ADCFB", "4DB8F2", "2391E0")}
RAINBOW = ("FF3B4E", "FF8A1F", "FFC91F", "35C76A", "19B5D8", "4B6BFF", "A24BFF", "FF4FA3")

class Kit:
    def __init__(self, m):
        self.N, self.L = m.node_tree.nodes, m.node_tree.links; self.p = next(n for n in self.N if n.type == "BSDF_PRINCIPLED")
    def math(self, op, *v):
        n = self.N.new("ShaderNodeMath"); n.operation = op
        for k, q in enumerate(v):
            if isinstance(q, (int, float)): n.inputs[k].default_value = q
            else: self.L.new(q, n.inputs[k])
        return n.outputs[0]
    def ramp(self, v, a, b, lo=0.0, hi=1.0):
        n = self.N.new("ShaderNodeMapRange"); n.interpolation_type = "SMOOTHSTEP"; self.L.new(v, n.inputs["Value"])
        for k, q in zip(("From Min", "From Max", "To Min", "To Max"), (a, b, lo, hi)):
            if isinstance(q, (int, float)): n.inputs[k].default_value = q
            else: self.L.new(q, n.inputs[k])
        return n.outputs[0]
    def mix(self, f, a, b):
        n = self.N.new("ShaderNodeMixRGB"); self.L.new(f, n.inputs[0])
        for k, q in ((1, a), (2, b)):
            if isinstance(q, tuple): n.inputs[k].default_value = (*q, 1)
            else: self.L.new(q, n.inputs[k])
        return n.outputs[0]
    def noise(self, vec, scale, detail=6, rough=.6):
        n = self.N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = detail; n.inputs["Roughness"].default_value = rough; self.L.new(vec, n.inputs["Vector"]); return n
    def set(self, key, v):
        s = self.p.inputs[key]
        for l in list(s.links): self.L.remove(l)
        if isinstance(v, (int, float)): s.default_value = v
        elif isinstance(v, tuple): s.default_value = (*v, 1)
        else: self.L.new(v, s)

def stone(S, name, n, h, contact, is_pip):
    """Taşın malzemesi: 'reach' düğümü büyüdükçe değişim çarpma noktasından yayılır (film.py her karede ayarlar)."""
    m = S.material(name, (.8,.8,.8), .3); k = Kit(m); N, L = k.N, k.L
    rv = N.new("ShaderNodeValue"); rv.name = "reach"; at = lambda o: k.math("ADD", rv.outputs[0], o)
    tc, sc = N.new("ShaderNodeTexCoord"), N.new("ShaderNodeVectorMath"); sc.operation = "SCALE"; sc.inputs["Scale"].default_value = 1/h; L.new(tc.outputs["Object"], sc.inputs[0]); P = sc.outputs[0]
    df = N.new("ShaderNodeVectorMath"); df.operation = "DISTANCE"; L.new(P, df.inputs[0]); df.inputs[1].default_value = [c/h for c in contact]
    nz = k.noise(P, 4.5, 8); d = k.math("ADD", df.outputs["Value"], k.math("MULTIPLY", k.math("SUBTRACT", nz.outputs[0], .5), .26))
    mask = k.ramp(d, at(.010), at(-.010)); front = k.math("MULTIPLY", k.ramp(d, at(-.06), at(-.004)), mask)
    if LOOK == "altin":
        vn = k.noise(P, 2.6, 10, .62); v1 = k.math("ABSOLUTE", k.math("SUBTRACT", vn.outputs[0], .5)); vein = k.ramp(v1, .028, 0.0, 0, .75)
        base = k.mix(vein, lin("F4F0E8"), lin("8B8A8C")) if not is_pip else lin("17181C"); ahead = k.math("MULTIPLY", k.ramp(v1, .017, .006), k.ramp(d, at(.45), at(.05))) if not is_pip else k.math("MULTIPLY", mask, 0.0)
        gold = k.math("MAXIMUM", mask, ahead); target = lin("F2B23A") if not is_pip else lin("3A1D06")
        k.set("Base Color", k.mix(gold, base, target)); k.set("Metallic", gold if not is_pip else k.math("MULTIPLY", mask, .4)); k.set("Roughness", k.ramp(gold, 0.0, 1.0, .16, .20)); k.set("Coat Weight", .6)
        k.set("Emission Color", lin("FFC24A")); k.set("Emission Strength", k.math("MULTIPLY", front, 1.6))
    elif LOOK == "kagit":
        fib = k.noise(P, 60, 5); k.set("Base Color", k.mix(mask, lin("FAF6EE") if not is_pip else lin("2B2A33"), lin("F2361C") if not is_pip else lin("FFF6E6"))); k.set("Roughness", .85); k.set("Specular IOR Level", .2)
        bp = N.new("ShaderNodeBump"); bp.inputs["Distance"].default_value = .0025*h; L.new(fib.outputs[0], bp.inputs["Height"]); k.set("Normal", bp.outputs[0]); k.set("Emission Color", lin("FF9A2E")); k.set("Emission Strength", k.math("MULTIPLY", front, .8))
    else:
        c = lin(RAINBOW[n % 8]); k.set("Base Color", c if not is_pip else lin("FFFFFF")); k.set("Roughness", .12); k.set("Coat Weight", 1.0)
        k.set("Emission Color", c if not is_pip else lin("FFF3C9")); k.set("Emission Strength", k.math("ADD", k.math("MULTIPLY", mask, .32), k.math("MULTIPLY", front, 1.6)))
    return m

PAL = {
 "altin": dict(w=("DDB682", "B9674A", "D6AE90", "CC7B5C", "98A5B0"), trim="F1ECE2", roof="8D8780", glass="4F7FA8", lit="6E9DBF", ground="8E8D8C", pave="D8CDBB", water="1F7FA3", leaf=("5E8F35", "7FA63C"), plank=("6B4226", "AD7845"), bus="E23D2E", pole="3A3F45"),
 "kagit": dict(w=("FBF7F0", "F6EEE4", "FFFDF8", "F4E9DE", "F9F1E9"), trim="FFFFFF", roof="EFE4D9", glass="B9CDD3", lit="FFD98A", ground="F3E9DF", pave="FBF5EC", water="1E9AA3", leaf=("F7EFE2", "EFE3D2"), plank=("EBDCC9", "F7ECDD"), bus="FFFDF8", pole="FFFFFF"),
 "oyuncak": dict(w=("FFD66B", "FF9E80", "FFA9C4", "8FE0C8", "B9A7FF"), trim="FFFFFF", roof="F4EBDD", glass="6CC7F2", lit="A6E3FF", ground="C9CEDA", pave="F7E7CB", water="18B7D6", leaf=("4CC95A", "86D94A"), plank=("E9B477", "F6CF98"), bus="FF4F5E", pole="FFFFFF")}

def apply(S, bpy):
    """scene + film kurulduktan sonra renkleri, gökyüzünü ve ışığı değiştirir."""
    P = PAL[LOOK]; paper = LOOK == "kagit"; toy = LOOK == "oyuncak"; matte = .9 if paper else .55 if toy else None
    def restyle(m, hexa, rough=None, coat=0.0, metal=None, emit=0.0):
        k = Kit(m); k.set("Base Color", lin(hexa)); k.set("Emission Color", lin(hexa)); k.set("Emission Strength", emit); k.set("Coat Weight", coat)
        if rough is not None: k.set("Roughness", rough)
        if metal is not None: k.set("Metallic", metal)
        if paper: k.set("Specular IOR Level", .2)
    for m in list(bpy.data.materials):
        n = m.name.split(".")[0]                        # Blender aynı adlı malzemeye .001 ekler
        if m.node_tree is None or not any(q.type == "BSDF_PRINCIPLED" for q in m.node_tree.nodes) or n.startswith(("fire", "dark_")): continue
        if n[0] == "w" and n[1:].isdigit(): restyle(m, P["w"][int(n[1:])], matte or .8)
        elif n in ("trim", "roof", "ground", "pave"): restyle(m, P[n], matte or .75)
        elif n == "glass": restyle(m, P[n], .9 if paper else .08)
        elif n == "lit": restyle(m, P[n], .9 if paper else .1, emit=.55 if paper else 0)
        elif n == "water": restyle(m, P[n], .35 if paper else .06, coat=.3 if paper else 1)
        elif n.startswith("leaf"): restyle(m, P["leaf"][int(n[4])], .8)
        elif n == "deck" and any(q.type == "VALTORGB" for q in m.node_tree.nodes):
            e = next(q for q in m.node_tree.nodes if q.type == "VALTORGB").color_ramp.elements; e[0].color, e[1].color = (*lin(P["plank"][0]), 1), (*lin(P["plank"][1]), 1); Kit(m).set("Roughness", .8 if paper else .38)
        elif n in ("busp", "busw"): restyle(m, P["bus"] if n == "busp" else "FFFFFF", .8 if paper else .2, coat=0 if paper else 1)
        elif n == "busg": restyle(m, "DCC9C4" if paper else "2E4A60", .1)
        elif n in ("bulb", "fest", "beacon"): restyle(m, "FFF1C9" if n != "beacon" else "FF4030", .3, emit=1.0)
        elif n in ("lamp", "tail", "cabin"): restyle(m, {"lamp": "FFFFFF", "tail": "D9261C", "cabin": "7FB6D6"}[n], .2)
        elif n in ("pole", "iron", "rail") and (paper or toy): restyle(m, P["pole"], .6, metal=0)
        elif paper and (n.startswith(("paint", "p0", "p1", "p2", "p3")) or n in ("trunk", "cglass", "hull", "deck", "helib", "ink", "china", "top", "terra", "line", "gold", "silver", "wood")): restyle(m, "F2361C" if n in ("p01", "p21", "paint2") else "D8C8C0" if n in ("cglass", "ink") else "FFFBF4", .9, metal=0)
        elif toy and n.startswith("paint"): restyle(m, RAINBOW[int(n[5])], .15, coat=1)
        elif toy and n in ("p01", "p11", "p21", "p31"): restyle(m, RAINBOW[(int(n[1])*3) % 8], .6)
        elif toy and n in ("trunk", "terra", "top"): restyle(m, {"trunk": "B4794A", "terra": "FF7A59", "top": "FFFFFF"}[n], .5)
    for o in list(S.col.objects):
        if o.type == "LIGHT" or o.name.startswith("beam"): bpy.data.objects.remove(o)
    wn, wl = S.wn, S.wl; ramp = next(q for q in wn if q.type == "VALTORGB" and len(q.color_ramp.elements) == 5).color_ramp
    for e, pos, c in zip(sorted(ramp.elements, key=lambda q: q.position), (0, .10, .32, .62, 1), (SKY[LOOK][0], SKY[LOOK][0], *SKY[LOOK][1:])): e.color = (*lin(c), 1); e.position = pos
    S.mix.inputs[2].default_value = (*lin("FFFFFF" if not paper else "FFFFFF"), 1); S.cr.color_ramp.elements[1].color = (.85, .85, .85, 1); S.cr.color_ramp.elements[0].position, S.cr.color_ramp.elements[1].position = (.50, .72)
    S.bg.inputs[1].default_value = {"altin": .66, "kagit": .80, "oyuncak": .80}[LOOK]
    S.lamp_("SUN", {"altin": 5.6, "kagit": 3.4, "oyuncak": 3.8}[LOOK], {"altin": (1, .83, .62), "kagit": (1, .93, .86), "oyuncak": (1, .94, .84)}[LOOK], (.62, .50, -.52), size=.02 if LOOK == "altin" else .06)
    joint = {"altin": "A8977F", "kagit": "D9D2C8", "oyuncak": "E9CFA0"}[LOOK]           # meydan taşları
    k = Kit(S.pave); ge, br = k.N.new("ShaderNodeNewGeometry"), k.N.new("ShaderNodeTexBrick"); k.L.new(ge.outputs["Position"], br.inputs["Vector"]); br.inputs["Scale"].default_value = 1
    for key, v in (("Brick Width", 1.2), ("Row Height", .6), ("Mortar Size", .018), ("Mortar Smooth", .1)): br.inputs[key].default_value = v
    c = lin(P["pave"])
    for key, q in (("Color1", 1.05), ("Color2", .88)): br.inputs[key].default_value = (*[min(1, x*q) for x in c], 1)
    br.inputs["Mortar"].default_value = (*lin(joint), 1); k.set("Base Color", br.outputs["Color"])
