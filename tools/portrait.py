from PIL import Image, ImageOps
src = r"C:\Users\HP\Downloads\Telegram Desktop\IMG_0183.JPG"
im = Image.open(src)
im = ImageOps.exif_transpose(im).convert("RGB")
print("source", im.size)
w = 1400
h = round(im.height * w / im.width)
im2 = im.resize((w, h), Image.LANCZOS)
im2.save("public/assets/img/temilade.jpg", quality=88, optimize=True, progressive=True)
print("saved", im2.size)
