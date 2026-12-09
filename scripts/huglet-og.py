#!/usr/bin/env python3
# Usage: python3 scripts/huglet-og.py ~/work/huglet/docs/store/icons/icon-1024.png <Nunito.ttf> public/img/apps/huglet/og.jpg
"""Huglet's link preview (1200x630 JPEG): what matters in the centre square."""
import math, random, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1200, 630
S = 2  # supersample
icon_path, font_path, out = sys.argv[1], sys.argv[2], sys.argv[3]

def lerp(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))

# Background: the home screen's soft pink → lavender, as in the feature graphic.
top, bottom = (252, 236, 238), (226, 214, 246)
bg = Image.new('RGB', (W * S, H * S))
px = bg.load()
for y in range(H * S):
    for x in range(W * S):
        t = (0.65 * y / (H * S) + 0.35 * x / (W * S))
        px[x, y] = lerp(top, bottom, t)

# Hand-drawn hearts and little strokes around the card, softly blurred.
layer = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
d = ImageDraw.Draw(layer)
def heart(cx, cy, size, colour, width, rot=0.0):
    pts = []
    for i in range(0, 101):
        t = i / 100 * 2 * math.pi
        x = 16 * math.sin(t) ** 3
        y = -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
        xr = x * math.cos(rot) - y * math.sin(rot)
        yr = x * math.sin(rot) + y * math.cos(rot)
        pts.append((cx + xr * size / 32 * S, cy + yr * size / 32 * S))
    d.line(pts, fill=colour, width=int(width * S), joint='curve')
plum = (199, 72, 95, 150)
lav = (108, 96, 196, 120)
for (cx, cy, size, col, w, rot) in [
    (150, 140, 150, plum, 7, -0.25), (1060, 470, 170, plum, 7, 0.2),
    (240, 500, 90, lav, 6, 0.3), (980, 130, 100, lav, 6, -0.3),
    (90, 360, 60, plum, 5, 0.1), (1130, 280, 60, plum, 5, -0.15),
]:
    heart(cx * S, cy * S, size, col, w, rot)
layer = layer.filter(ImageFilter.GaussianBlur(2.2 * S))
bg = Image.alpha_composite(bg.convert('RGBA'), layer)

# The card in the centre square (630 x 630): the icon, the name, what it is.
cw, ch = 520, 470
cx0, cy0 = (W - cw) // 2, (H - ch) // 2
shadow = Image.new('RGBA', bg.size, (0, 0, 0, 0))
ImageDraw.Draw(shadow).rounded_rectangle(
    [cx0 * S, (cy0 + 14) * S, (cx0 + cw) * S, (cy0 + ch + 14) * S], radius=44 * S, fill=(80, 30, 50, 60))
shadow = shadow.filter(ImageFilter.GaussianBlur(18 * S))
bg = Image.alpha_composite(bg, shadow)
card = ImageDraw.Draw(bg)
card.rounded_rectangle([cx0 * S, cy0 * S, (cx0 + cw) * S, (cy0 + ch) * S], radius=44 * S,
                       fill=(255, 252, 249, 255), outline=(235, 220, 210, 255), width=3 * S)

icon = Image.open(icon_path).convert('RGBA')
isz = 200
icon = icon.resize((isz * S, isz * S), Image.LANCZOS)
mask = Image.new('L', icon.size, 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, icon.size[0] - 1, icon.size[1] - 1], radius=int(isz * 0.225 * S), fill=255)
ix, iy = (W - isz) // 2, cy0 + 48
ishadow = Image.new('RGBA', bg.size, (0, 0, 0, 0))
ImageDraw.Draw(ishadow).rounded_rectangle([ix * S, (iy + 8) * S, (ix + isz) * S, (iy + isz + 8) * S],
                                          radius=int(isz * 0.225 * S), fill=(120, 30, 60, 70))
ishadow = ishadow.filter(ImageFilter.GaussianBlur(10 * S))
bg = Image.alpha_composite(bg, ishadow)
bg.paste(icon, (ix * S, iy * S), mask)

def font(size, weight):
    f = ImageFont.truetype(font_path, size * S)
    f.set_variation_by_name(weight)
    return f
dr = ImageDraw.Draw(bg)
name = font(76, 'ExtraBold')
dr.text((W * S // 2, (iy + isz + 34) * S), 'Huglet', font=name, fill=(51, 34, 42), anchor='mt')
tag = font(32, 'Bold')
dr.text((W * S // 2, (iy + isz + 34 + 96) * S), 'Couple Widget & Notes', font=tag, fill=(199, 72, 95), anchor='mt')

bg = bg.convert('RGB').resize((W, H), Image.LANCZOS)
bg.save(out, 'JPEG', quality=88, optimize=True, progressive=True)
print(out)
