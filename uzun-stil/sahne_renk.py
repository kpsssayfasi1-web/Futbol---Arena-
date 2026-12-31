"""Ortak renkler ve kare konumu (Blender'dan bağımsız)."""


def srgb(h, a=1.0):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v) + (a,)


GORUNUM = {
    'porselen': dict(fon='#d8cdbd', acik='#d1bf9d', koyu='#3b689c', cerceve='#122a52', metal='#dfc08a', beyaz='#fbf7ef', siyah='#0a0d16'),
}


# Taş takımları: model dosyası, taş renkleri, malzemesi ve hangi taşın hangi yöne baktığı (radyan; beyaz, siyah). aci yoksa taş izleyiciye düz bakar.
TAKIM = {
    'porselen': dict(dosya='takim', aci={'n': (0.18, 2.96), 'b': (0.30, 0.30)}),          # atlar tam yandan görünür, filin yarığı izleyiciye bakar
    'klasik': dict(dosya='takim-klasik', beyaz='#f6e3bd', siyah='#1f0f09', ahsap=True, aci={'n': (0.18, 2.96), 'b': (0.95, 0.95)}),
    'figur': dict(dosya='takim-figur', aci={'n': (0.18, 2.96), 'b': (0.42, -0.42)}),
    'siluet': dict(dosya='takim-siluet', aci={}),
}


def yer(kare):
    """Kare adı -> dünya konumu (a1 sol alt, beyaz -y yönünde)."""
    return 'abcdefgh'.index(kare[0]) - 3.5, int(kare[1]) - 4.5
