import sys, glob; from PIL import Image
fs = sorted(glob.glob(sys.argv[1]+"/*.jpg")); c = int(sys.argv[3]); fs = fs[slice(*map(int, sys.argv[4].split(":")))] if len(sys.argv) > 4 else fs
im = [Image.open(f) for f in fs]; w, h = im[0].size; o = Image.new("RGB", (c*w, -(-len(im)//c)*h)); [o.paste(q, (i % c*w, i//c*h)) for i, q in enumerate(im)]; o.save(sys.argv[2], quality=90)
