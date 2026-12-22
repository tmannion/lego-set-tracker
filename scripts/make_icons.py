"""Draw the Brick List app icon set: an orange 2x2 LEGO brick with a white heart, on indigo.

Run from the repo root (needs Pillow: pip install Pillow):
    python3 scripts/make_icons.py assets/images
"""
import sys
from PIL import Image, ImageDraw

OUT = sys.argv[1]
S = 1024
SS = 4  # draw at 4x and shrink, for smooth edges

INDIGO = (92, 107, 192, 255)      # Colors.accent #5C6BC0
ORANGE = (255, 107, 53, 255)      # Colors.accentSecondary #FF6B35
ORANGE_DARK = (214, 80, 34, 255)  # stud sides / shading
WHITE = (255, 255, 255, 255)


def heart(draw, cx, cy, w, fill):
    """Smooth heart (classic heart curve), centred on (cx, cy), width w."""
    import math
    k = w / 34
    pts = []
    for i in range(360):
        t = math.radians(i)
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((cx + x * k, cy - (y + 2.5) * k))
    draw.polygon(pts, fill=fill)


def brick(scale, body, stud_top, stud_side, heart_fill):
    """Transparent image with the brick drawn at `scale` of the canvas width."""
    n = S * SS
    img = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    bw = n * scale
    bh = bw * 0.62
    sw, sh = bw * 0.26, bw * 0.13
    total_h = bh + sh
    x0 = (n - bw) / 2
    y0 = (n - total_h) / 2 + sh
    r = bw * 0.06
    # two studs
    for i in (0, 1):
        sx = x0 + bw * (0.25 if i == 0 else 0.75) - sw / 2
        d.rounded_rectangle([sx, y0 - sh, sx + sw, y0 + r], radius=sw * 0.18, fill=stud_side)
        d.rounded_rectangle([sx, y0 - sh, sx + sw, y0 - sh + sh * 0.45], radius=sw * 0.18, fill=stud_top)
    # body
    d.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], radius=r, fill=body)
    # heart on the front
    if heart_fill is not None:
        heart(d, n / 2, y0 + bh * 0.52, bh * 0.62, heart_fill)
    return img


def shrink(img, size=S):
    return img.resize((size, size), Image.LANCZOS)


def on_background(fg, color):
    bg = Image.new('RGBA', fg.size, color)
    bg.alpha_composite(fg)
    return bg


# iOS / main icon: full square indigo (iOS rounds the corners itself), no transparency.
main = brick(0.58, ORANGE, ORANGE, ORANGE_DARK, WHITE)
shrink(on_background(main, INDIGO)).convert('RGB').save(f'{OUT}/icon.png')
shrink(on_background(main, INDIGO), 48).convert('RGB').save(f'{OUT}/favicon.png')

# Splash: brick only, transparent, shown 200px wide on the splash colour.
shrink(brick(0.9, ORANGE, ORANGE, ORANGE_DARK, WHITE)).save(f'{OUT}/splash-icon.png')

# Android adaptive icon: keep the brick inside the centre safe zone (~66%).
shrink(brick(0.46, ORANGE, ORANGE, ORANGE_DARK, WHITE)).save(f'{OUT}/android-icon-foreground.png')
Image.new('RGB', (S, S), INDIGO[:3]).save(f'{OUT}/android-icon-background.png')
# Monochrome (themed icons): white brick, heart cut out.
mono = brick(0.46, WHITE, WHITE, WHITE, (0, 0, 0, 0))
shrink(mono).save(f'{OUT}/android-icon-monochrome.png')
print('done')
