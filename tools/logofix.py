import re, os
from PIL import Image, ImageFilter
import numpy as np

# DaVinci mark: simple-icons ships it dark blue; recolour for the cream chip.
p = "public/assets/logos/davinciresolve.svg"
svg = open(p, encoding="utf-8").read()
svg = svg.replace('fill="#233A51"', 'fill="#3a2418"')
open(p, "w", encoding="utf-8").write(svg)
print("resolve recoloured:", 'fill="#3a2418"' in svg)

# warm film grain tile
rng = np.random.default_rng(9)
g = np.clip(rng.normal(128, 26, (512, 512)), 0, 255).astype(np.uint8)
im = Image.fromarray(g, "L").filter(ImageFilter.GaussianBlur(0.5))
im = im.convert("RGB")
arr = np.asarray(im).astype(np.int16)
arr[:, :, 0] = np.clip(arr[:, :, 0] + 6, 0, 255)
arr[:, :, 2] = np.clip(arr[:, :, 2] - 6, 0, 255)
Image.fromarray(arr.astype(np.uint8)).save("public/assets/img/grain.jpg", quality=48, optimize=True)
print("grain:", round(os.path.getsize("public/assets/img/grain.jpg") / 1024), "KB")
