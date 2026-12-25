#!/usr/bin/env python3
# Usage: python3 scripts/huglet-og-drawing.py public/img/apps/huglet/og-drawing.jpg
"""The link preview of an invite with a drawing waiting (1200x630 JPEG): a
drawing still folded away, on a phone's home screen. No words, so one picture
serves every language (the title above it says the rest); what matters sits in
the centre square, which is what most chat apps show."""
import math, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

W, H, S = 1200, 630, 2
def px(*v): return [round(x * S) for x in v]
def lerp(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))

def gradient(size, top, bottom):
    g = Image.new('RGB', (1, 256))
    for y in range(256): g.putpixel((0, y), lerp(top, bottom, y / 255))
    return g.resize(size, Image.BICUBIC).convert('RGBA')

img = gradient((W * S, H * S), (252, 236, 238), (226, 214, 246))

def shadow(box, r, dy, blur, alpha):
    global img
    s = Image.new('RGBA', img.size, (0, 0, 0, 0))
    x0, y0, x1, y1 = box
    ImageDraw.Draw(s).rounded_rectangle(px(x0, y0 + dy, x1, y1 + dy), radius=r * S, fill=(80, 30, 50, alpha))
    img = Image.alpha_composite(img, s.filter(ImageFilter.GaussianBlur(blur * S)))

# The phone, cut by the bottom edge.
phone = (390, 44, 810, 800)
shadow(phone, 62, 16, 26, 80)
d = ImageDraw.Draw(img)
d.rounded_rectangle(px(*phone), radius=62 * S, fill=(51, 34, 42, 255))
screen = (404, 58, 796, 800)
mask = Image.new('L', img.size, 0)
ImageDraw.Draw(mask).rounded_rectangle(px(*screen), radius=50 * S, fill=255)
img.paste(gradient(img.size, (251, 225, 230), (238, 226, 246)), (0, 0), mask)
d = ImageDraw.Draw(img)
apps = [(108, 96, 196), (79, 157, 122), (224, 161, 60), (199, 72, 95)]
for i in range(4):
    x = 440 + i * 84
    d.rounded_rectangle(px(x, 480, x + 62, 542), radius=17 * S, fill=lerp(apps[i], (251, 230, 236), .35) + (255,))
    d.rounded_rectangle(px(x, 566, x + 62, 628), radius=17 * S, fill=lerp(apps[(i + 2) % 4], (251, 230, 236), .35) + (255,))

# The hug: a heart in pen, blurred as if behind frosted paper.
card = (440, 112, 760, 432)
shadow(card, 62, 10, 16, 70)
paper = Image.new('RGBA', img.size, (255, 253, 248, 255))
p = ImageDraw.Draw(paper)
pts = []
for i in range(161):
    t = i / 160 * 2 * math.pi
    x = 16 * math.sin(t) ** 3
    y = -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
    pts.append(((600 + x * 6.4) * S, (262 + y * 6.4) * S))
p.line(pts, fill=(199, 72, 95, 255), width=20 * S, joint='curve')
for x, y, c in [(486, 170, (108, 96, 196)), (712, 178, (224, 161, 60)), (492, 372, (224, 161, 60)), (706, 376, (108, 96, 196))]:
    p.line(px(x - 15, y, x + 15, y), fill=c + (255,), width=9 * S)
    p.line(px(x, y - 15, x, y + 15), fill=c + (255,), width=9 * S)
paper = paper.filter(ImageFilter.GaussianBlur(9 * S))
mask = Image.new('L', img.size, 0)
ImageDraw.Draw(mask).rounded_rectangle(px(*card), radius=62 * S, fill=255)

# The corner is lifted: under it, the drawing is sharp.
img.paste(paper, (0, 0), mask)
d = ImageDraw.Draw(img)
fold = [(760, 336), (760, 432), (664, 432)]
corner = Image.new('L', img.size, 0)
ImageDraw.Draw(corner).polygon([(x * S, y * S) for x, y in fold], fill=255)
img.paste(gradient(img.size, (249, 214, 222), (244, 196, 207)), (0, 0), ImageChops.multiply(corner, mask))
d.polygon([(x * S, y * S) for x, y in [(760, 336), (664, 432), (672, 348)]], fill=(255, 246, 240, 255))
d.line([(760 * S, 336 * S), (672 * S, 348 * S), (664 * S, 432 * S)], fill=(235, 214, 206, 255), width=2 * S, joint='curve')

img.convert('RGB').resize((W, H), Image.LANCZOS).save(sys.argv[1], quality=90, optimize=True)
