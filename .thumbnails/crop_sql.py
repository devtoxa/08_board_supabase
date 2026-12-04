from PIL import Image, ImageChops

src = r"C:\Users\toxa-\Downloads\sql.png"
dst = r"C:\workspace\08_board_supabase\docs\screenshots\sql.png"

img = Image.open(src).convert("RGB")
w, h = img.size
print("source:", w, "x", h)

# content = anything darker than near-white
gray = img.convert("L")
mask = gray.point(lambda p: 255 if p < 245 else 0)
bbox = mask.getbbox()
print("content bbox:", bbox)

pad = 26
left = max(0, bbox[0] - pad)
top = max(0, bbox[1] - pad)
right = min(w, bbox[2] + pad)
bottom = min(h, bbox[3] + pad)
print("crop box:", (left, top, right, bottom))

out = img.crop((left, top, right, bottom))
print("cropped:", out.size, "ratio", round(out.size[0] / out.size[1], 3))
out.save(dst, "PNG", optimize=True)
print("saved:", dst)
