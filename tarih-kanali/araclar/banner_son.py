# Final banner: A's faceted gold title + B's topic words with a restyled, image-matched plate.
from banner_yazi import *

def gem_diamond(s, color):
    """small faceted rhombus (4 facets, navy rim), like the logo's gem"""
    SS = 4; n = s * SS; im = Image.new('RGBA', (n, n)); d = ImageDraw.Draw(im); c = n / 2; r = n / 2 - 2
    d.polygon([(c, 0), (n, c), (c, n), (0, c)], fill=NAVY + (255,))
    r2 = r - 3 * SS; T, R, B, L = (c, c - r2), (c + r2, c), (c, c + r2), (c - r2, c)
    hi = tuple(min(255, int(v * 1.2 + 40)) for v in color); lo = tuple(int(v * 0.6) for v in color)
    d.polygon([T, L, (c, c)], fill=hi + (255,)); d.polygon([T, R, (c, c)], fill=color + (255,))
    d.polygon([B, L, (c, c)], fill=color + (255,)); d.polygon([B, R, (c, c)], fill=lo + (255,))
    return im.resize((s, s), Image.LANCZOS)

def hexplate(w, h):
    """pointed-end plate shape mask (supersampled)"""
    SS = 3; m = Image.new('L', (w * SS, h * SS)); d = ImageDraw.Draw(m); p = h * SS * 0.5; W_, H_ = w * SS, h * SS
    d.polygon([(p, 0), (W_ - p, 0), (W_, H_ / 2), (W_ - p, H_), (p, H_), (0, H_ / 2)], fill=255)
    return m

def words_row(words, f, sep, gap=26):
    parts = [text_img(w, f, CREAM, sw=5, tracking=5) for w in words]
    total = sum(p.width for p in parts) + (sep.width + 2 * gap) * (len(parts) - 1)
    hh = max(p.height for p in parts); row = Image.new('RGBA', (int(total), hh)); x = 0
    for k, p in enumerate(parts):
        row.alpha_composite(p, (int(x), (hh - p.height) // 2)); x += p.width
        if k < len(parts) - 1: row.alpha_composite(sep, (int(x + gap), (hh - sep.height) // 2 + 2)); x += sep.width + 2 * gap
    return row

WORDS = ['TARİH', 'GİZEM', 'BİLİM', 'UZAY']

def navy_plate(w, h):
    """faceted night-blue plate with gold rim: low-poly like the title, calm like the sky"""
    SS = 3; m = hexplate(w, h); rim = hexplate(w, h)
    inner = Image.new('L', m.size); inner.paste(hexplate(w - 6, h - 6).resize((m.width - 18 * SS // 3 * 3 // 3 * 0 - 6 * SS, m.height - 6 * SS)), (3 * SS, 3 * SS))
    inner2 = Image.new('L', m.size); inner2.paste(hexplate(w - 14, h - 14).resize((m.width - 14 * SS, m.height - 14 * SS)), (7 * SS, 7 * SS))
    out = Image.new('RGBA', m.size)
    out.alpha_composite(solid(m, NAVY))
    out.alpha_composite(gradient(inner, (255, 226, 110), (228, 130, 26)))
    out.alpha_composite(faceted(inner2, light=(44, 58, 120), dark=(16, 22, 58), cell=26 * SS, seed=9))
    return out.resize((w, h), Image.LANCZOS)

def V1():
    im = base(); t = title('CEVAPSIZ SORULAR', nunito(190), lambda m: faceted(m), sw=16, depth=12, glow_c=(255, 150, 40), glow_r=40)
    put_c(im, t, W / 2, 655, 1480)
    row = words_row(WORDS, nunito(54, 'Black'), gem_diamond(40, (255, 190, 50)), gap=30)
    pl = plate_gem(row.width + 170, 96); put_c(im, pl, W / 2, 838); put_c(im, row, W / 2, 835); return im

def V2():
    im = base(); t = title('CEVAPSIZ SORULAR', nunito(190), lambda m: faceted(m), sw=16, depth=12, glow_c=(255, 150, 40), glow_r=40)
    put_c(im, t, W / 2, 655, 1480)
    row = words_row(WORDS, nunito(48, 'Black'), gem_diamond(34, TURQ), gap=24)
    pl = navy_plate(row.width + 170, 90)
    sh = solid(pl.getchannel('A').filter(ImageFilter.GaussianBlur(12)), (5, 8, 25))
    put_c(im, sh, W / 2 + 4, 850); put_c(im, pl, W / 2, 838); put_c(im, row, W / 2, 835); return im

def V3():
    im = base(); t = title('CEVAPSIZ SORULAR', nunito(190), lambda m: faceted(m), sw=16, depth=12, glow_c=(255, 150, 40), glow_r=40)
    put_c(im, t, W / 2, 655, 1480)
    f = nunito(50, 'Black'); chips = []
    for w in WORDS:
        tx = text_img(w, f, CREAM, sw=5, tracking=4); pl = plate_gem(tx.width + 90, 84); c = Image.new('RGBA', pl.size)
        c.alpha_composite(pl); c.alpha_composite(tx, ((pl.width - tx.width) // 2, (pl.height - tx.height) // 2 - 3)); chips.append(c)
    gap = 34; total = sum(c.width for c in chips) + gap * 3; x = W / 2 - total / 2; y = 838; d = ImageDraw.Draw(im)
    d.line([(x + 40, y), (x + total - 40, y)], fill=NAVY + (255,), width=12); d.line([(x + 40, y), (x + total - 40, y)], fill=GOLD + (255,), width=5)
    for c in chips: im.alpha_composite(c, (int(x), int(y - c.height / 2))); x += c.width + gap
    return im

if __name__ == '__main__':
    out = S + 'kanal/secenek/'; strips = []
    for n, fn in [('V1', V1), ('V2', V2), ('V3', V3)]:
        im = fn().convert('RGB'); im.save(out + f'banner_{n}.jpg', quality=93); strips.append((n, im.crop((SAFE[0], 740, SAFE[2], 932))))
    sheet = Image.new('RGB', (1546, 3 * 262), (245, 242, 236)); d = ImageDraw.Draw(sheet)
    for k, (n, s) in enumerate(strips): d.text((14, k * 262 + 8), n, font=nunito(46), fill=NAVY); sheet.paste(s, (0, k * 262 + 66))
    sheet.save(out + 'alt_metin.jpg', quality=90)
