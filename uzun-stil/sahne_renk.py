"""Ortak renkler ve kare konumu (Blender'dan bağımsız)."""


def srgb(h, a=1.0):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v) + (a,)


GORUNUM = {
    'porselen': dict(fon='#d8cdbd', acik='#d6c6a8', koyu='#234a7e', cerceve='#122a52', metal='#dfc08a', beyaz='#fbf7ef', siyah='#0a0d16'),
}


def yer(kare):
    """Kare adı -> dünya konumu (a1 sol alt, beyaz -y yönünde)."""
    return 'abcdefgh'.index(kare[0]) - 3.5, int(kare[1]) - 4.5
