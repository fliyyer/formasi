import os
import math
from PIL import Image, ImageDraw

os.makedirs("public/icons", exist_ok=True)

def create_pwa_icon(size: int, maskable: bool = False) -> Image.Image:
    scale = 4
    canvas_size = size * scale
    img = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Gradient background
    if maskable:
        # Full square background for maskable icons
        for y in range(canvas_size):
            t = y / canvas_size
            r = int(30 * (1 - t) + 26 * t)
            g = int(64 * (1 - t) + 86 * t)
            b = int(175 * (1 - t) + 219 * t)
            draw.line([(0, y), (canvas_size, y)], fill=(r, g, b, 255))
    else:
        # Rounded rectangle with smooth corners
        corner_radius = int(canvas_size * 0.22)
        padding = int(canvas_size * 0.03)
        mask = Image.new("L", (canvas_size, canvas_size), 0)
        mask_draw = ImageDraw.Draw(mask)
        mask_draw.rounded_rectangle(
            [(padding, padding), (canvas_size - padding, canvas_size - padding)],
            radius=corner_radius,
            fill=255
        )
        bg = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
        bg_draw = ImageDraw.Draw(bg)
        for y in range(canvas_size):
            t = y / canvas_size
            r = int(30 * (1 - t) + 24 * t)
            g = int(64 * (1 - t) + 78 * t)
            b = int(175 * (1 - t) + 200 * t)
            bg_draw.line([(0, y), (canvas_size, y)], fill=(r, g, b, 255))
        img.paste(bg, (0, 0), mask)

    # Center emblem
    cx = canvas_size / 2
    cy = canvas_size / 2
    
    # Safe area sizing
    safe_factor = 0.50 if maskable else 0.56
    icon_w = canvas_size * safe_factor
    icon_h = canvas_size * safe_factor

    # Top gold star
    star_r = icon_w * 0.08
    star_cy = cy - icon_h * 0.46
    star_pts = []
    for i in range(10):
        angle = -math.pi / 2 + i * (math.pi / 5)
        rad = star_r if i % 2 == 0 else star_r * 0.42
        star_pts.append((cx + rad * math.cos(angle), star_cy + rad * math.sin(angle)))
    draw.polygon(star_pts, fill=(251, 191, 36, 255)) # amber-400

    # Triangular roof (Pediment)
    roof_top = cy - icon_h * 0.34
    roof_bot = cy - icon_h * 0.12
    roof_half_w = icon_w * 0.44
    draw.polygon(
        [(cx, roof_top), (cx - roof_half_w, roof_bot), (cx + roof_half_w, roof_bot)],
        fill=(255, 255, 255, 255)
    )

    # Inner roof decorative triangle
    inner_top = cy - icon_h * 0.27
    inner_bot = cy - icon_h * 0.14
    inner_half_w = icon_w * 0.25
    draw.polygon(
        [(cx, inner_top), (cx - inner_half_w, inner_bot), (cx + inner_half_w, inner_bot)],
        fill=(30, 64, 175, 220)
    )

    # Beam under roof
    beam_t = roof_bot + icon_h * 0.02
    beam_b = beam_t + icon_h * 0.06
    draw.rounded_rectangle(
        [(int(cx - icon_w * 0.46), int(beam_t)), (int(cx + icon_w * 0.46), int(beam_b))],
        radius=int(scale * 3),
        fill=(255, 255, 255, 255)
    )

    # 4 Classical Columns
    col_t = beam_b + icon_h * 0.03
    col_b = col_t + icon_h * 0.32
    col_w = icon_w * 0.11
    col_gap = (icon_w * 0.86 - (4 * col_w)) / 3
    col_start = cx - icon_w * 0.43

    for i in range(4):
        x0 = int(col_start + i * (col_w + col_gap))
        x1 = int(x0 + col_w)
        draw.rounded_rectangle(
            [(x0, int(col_t)), (x1, int(col_b))],
            radius=int(scale * 2),
            fill=(255, 255, 255, 255)
        )

    # Base steps
    step1_t = col_b + icon_h * 0.02
    step1_b = step1_t + icon_h * 0.05
    draw.rounded_rectangle(
        [(int(cx - icon_w * 0.46), int(step1_t)), (int(cx + icon_w * 0.46), int(step1_b))],
        radius=int(scale * 2),
        fill=(255, 255, 255, 255)
    )

    step2_t = step1_b + icon_h * 0.02
    step2_b = step2_t + icon_h * 0.06
    draw.rounded_rectangle(
        [(int(cx - icon_w * 0.50), int(step2_t)), (int(cx + icon_w * 0.50), int(step2_b))],
        radius=int(scale * 3),
        fill=(226, 232, 240, 255) # slate-200
    )

    return img.resize((size, size), Image.Resampling.LANCZOS)

if __name__ == "__main__":
    create_pwa_icon(192, maskable=False).save("public/icons/icon-192x192.png")
    create_pwa_icon(512, maskable=False).save("public/icons/icon-512x512.png")
    create_pwa_icon(180, maskable=False).save("public/icons/apple-touch-icon.png")
    create_pwa_icon(192, maskable=True).save("public/icons/icon-maskable-192x192.png")
    create_pwa_icon(512, maskable=True).save("public/icons/icon-maskable-512x512.png")
    print("All PWA icons generated successfully!")
