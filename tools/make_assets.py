#!/usr/bin/env python3
"""Generate assets/print.png and assets/demo.gif with PIL.

Draws a faithful miniature of the real UI: dark mint glass dashboard,
orbit ring with satellite, big score, checklist rows ticking off.
Deterministic; no network, no external fonts beyond DejaVu if present.
"""
import math
import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), "..")
ASSETS = os.path.join(ROOT, "assets")
W, H = 1200, 760
BG = (6, 18, 14)
CARD = (14, 36, 29)
LINE = (38, 92, 74)
ACCENT = (52, 211, 153)
TEXT = (231, 255, 244)
MUTED = (147, 191, 169)
WARN = (250, 204, 21)
BAD = (248, 113, 113)
TEAL = (14, 116, 144)

ROWS = [
    ("Deorbit / disposal plan", "18 pts"),
    ("Passivation", "14 pts"),
    ("Collision avoidance (CAM)", "14 pts"),
    ("Trackability", "12 pts"),
    ("Propellant reserve", "10 pts"),
    ("Conjunction screening", "8 pts"),
    ("Design for demise", "8 pts"),
    ("Data sharing", "6 pts"),
]


def font(size, bold=False):
    names = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
        else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for name in names:
        if os.path.exists(name):
            return ImageFont.truetype(name, size)
    return ImageFont.load_default()


def frame(done_upto, score):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img, "RGBA")
    # ambient glows
    for cx, cy, r, col in [(120, -60, 420, (52, 211, 153, 46)),
                           (1180, 30, 360, (45, 212, 191, 34))]:
        for i in range(r, 0, -18):
            d.ellipse([cx - i, cy - i, cx + i, cy + i],
                      fill=(col[0], col[1], col[2], max(2, col[3] // 6)))
    d.text((48, 36), "ARA 1493 · CLEAN-ORBIT CHECKLIST", font=font(17, True), fill=ACCENT)
    d.text((48, 62), "Space Sustainability Planner", font=font(42, True), fill=TEXT)
    d.text((48, 114), "Weighted debris-mitigation checklist — local-first, trilingual EN/PT/ES",
           font=font(19), fill=MUTED)
    # language pills
    x = 980
    d.rounded_rectangle([x, 40, x + 172, 84], 22, fill=CARD, outline=LINE)
    for i, lab in enumerate(["EN", "PT", "ES"]):
        bx = x + 8 + i * 54
        if i == 0:
            d.rounded_rectangle([bx, 47, bx + 48, 77], 15, fill=ACCENT)
            d.text((bx + 11, 53), lab, font=font(16, True), fill=(4, 35, 26))
        else:
            d.text((bx + 11, 53), lab, font=font(16, True), fill=MUTED)

    # left card: orbit ring + score
    d.rounded_rectangle([48, 168, 470, 712], 26, fill=CARD, outline=LINE)
    cx, cy, r = 259, 356, 128
    for a in range(0, 360, 7):  # dashed orbit
        a1, a2 = math.radians(a), math.radians(a + 3.5)
        d.line([cx + r * math.cos(a1), cy + r * math.sin(a1),
                cx + r * math.cos(a2), cy + r * math.sin(a2)], fill=(52, 211, 153, 160), width=2)
    d.ellipse([cx - 96, cy - 96, cx + 96, cy + 96], outline=(52, 211, 153, 70), width=2)
    d.ellipse([cx - 54, cy - 54, cx + 54, cy + 54], fill=(14, 42, 34), outline=ACCENT, width=2)
    d.arc([cx - 44, cy - 30, cx + 44, cy + 40], 20, 160, fill=ACCENT, width=3)
    ang = math.radians(-90 + score * 3.6)
    sx, sy = cx + r * math.cos(ang), cy + r * math.sin(ang)
    d.rectangle([sx - 34, sy - 6, sx - 13, sy + 6], fill=TEAL)
    d.rectangle([sx + 13, sy - 6, sx + 34, sy + 6], fill=TEAL)
    d.ellipse([sx - 11, sy - 11, sx + 11, sy + 11], fill=ACCENT)
    d.text((cx - 62, 512), str(score), font=font(84, True), fill=ACCENT)
    d.text((cx + 52, 566), "/100", font=font(26), fill=MUTED)
    d.text((cx - 96, 616), "Sustainability score", font=font(19), fill=MUTED)
    band = "Exemplary" if score >= 90 else "Strong" if score >= 75 else "Developing"
    tw = d.textlength(band, font=font(18, True))
    d.rounded_rectangle([cx - tw / 2 - 16, 650, cx + tw / 2 + 16, 688], 19, outline=ACCENT, width=2)
    d.text((cx - tw / 2, 658), band, font=font(18, True), fill=ACCENT)

    # right card: checklist rows
    d.rounded_rectangle([494, 168, 1152, 712], 26, fill=CARD, outline=LINE)
    d.text((526, 192), "Debris-mitigation checklist", font=font(25, True), fill=TEXT)
    d.text((526, 226), "Tap a state for each practice — the score updates live.",
           font=font(17), fill=MUTED)
    y = 268
    for i, (label, pts) in enumerate(ROWS):
        d.rounded_rectangle([526, y, 1120, y + 46], 14, fill=(4, 20, 15), outline=(52, 211, 153, 40))
        d.text((544, y + 6), label, font=font(18, True), fill=TEXT)
        d.text((544, y + 27), pts, font=font(13), fill=MUTED)
        state = "done" if i < done_upto else "partial" if i == done_upto else "missing"
        for j, (lab, col) in enumerate([("Done", ACCENT), ("Partial", WARN), ("Missing", BAD)]):
            bx = 822 + j * 98
            on = lab.lower() == state
            d.rounded_rectangle([bx, y + 9, bx + 90, y + 37], 14,
                                fill=col if on else None, outline=LINE)
            d.text((bx + 45 - d.textlength(lab, font=font(14, True)) / 2, y + 15), lab,
                   font=font(14, True), fill=(4, 35, 26) if on else MUTED)
        y += 56
    return img


def main():
    os.makedirs(ASSETS, exist_ok=True)
    frame(8, 97).save(os.path.join(ASSETS, "print.png"))
    steps = [(0, 12), (1, 30), (2, 44), (3, 58), (4, 70), (5, 80), (6, 88), (7, 94), (8, 97), (8, 97)]
    frames = [frame(n, s) for n, s in steps]
    frames[0].save(os.path.join(ASSETS, "demo.gif"), save_all=True,
                   append_images=frames[1:], duration=650, loop=0)
    print("wrote assets/print.png and assets/demo.gif")


if __name__ == "__main__":
    main()
