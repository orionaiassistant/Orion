# Generates arc-desk-layout.svg next to this file: python3 draw_layout.py. Units in mm, drawn at K px/mm.
K = 0.62
OX, OY = 70, 90                       # top-view origin (rear-left corner of the desk)
out = []
def X(x): return OX + x * K
def Y(y): return OY + y * K
def rect(x, y, w, h, cls, rx=0): out.append(f'<rect x="{X(x):.1f}" y="{Y(y):.1f}" width="{w*K:.1f}" height="{h*K:.1f}" rx="{rx*K:.1f}" class="{cls}"/>')
def circ(x, y, r, cls): out.append(f'<circle cx="{X(x):.1f}" cy="{Y(y):.1f}" r="{r*K:.1f}" class="{cls}"/>')
def text(x, y, s, cls="t", anchor="middle"): out.append(f'<text x="{x:.1f}" y="{y:.1f}" class="{cls}" text-anchor="{anchor}">{s}</text>')
def line(x1, y1, x2, y2, cls): out.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" class="{cls}"/>')
def hdim(x1, x2, y, label):          # horizontal dimension, mm coords, y in px
    line(X(x1), y, X(x2), y, "dim"); line(X(x1), y - 5, X(x1), y + 5, "dim"); line(X(x2), y - 5, X(x2), y + 5, "dim")
    text((X(x1) + X(x2)) / 2, y - 5, label, "d")
def vdim(y1, y2, x, label):
    line(x, Y(y1), x, Y(y2), "dim"); line(x - 5, Y(y1), x + 5, Y(y1), "dim"); line(x - 5, Y(y2), x + 5, Y(y2), "dim")
    out.append(f'<text x="{x - 7:.1f}" y="{(Y(y1)+Y(y2))/2:.1f}" class="d" text-anchor="middle" transform="rotate(-90 {x - 7:.1f} {(Y(y1)+Y(y2))/2:.1f})">{label}</text>')

# --- top surface
rect(0, 0, 1600, 800, "top", 14)
# --- under-desk (dashed) first, so the top surface draws over it
rect(60, 0, 50, 800, "under"); rect(1490, 0, 50, 800, "under")                 # side frame rails
rect(110, 30, 1380, 50, "under")                                               # rear steel crossbar
rect(70, 370, 80, 60, "under"); rect(1450, 370, 80, 60, "under")               # leg columns
text(X(800), Y(142), "rear steel crossbar (under) · Arc Arm bolts into this", "u")
text(X(110), Y(452), "leg", "u"); text(X(1490), Y(452), "leg", "u")
rect(200, 380, 110, 60, "under"); text(X(255), Y(415), "pod L board", "u")     # pod electronics, 15–20 cm from coils
rect(1295, 400, 110, 60, "under"); text(X(1350), Y(435), "pod R board", "u")
line(X(255), Y(440), X(255), Y(518), "lead"); text(X(262), Y(482), "≥150 mm", "u", "start")
line(X(1350), Y(460), X(1350), Y(570), "lead"); text(X(1357), Y(520), "≥150 mm", "u", "start")
rect(700, 300, 200, 90, "under"); text(X(800), Y(340), "deck controller", "u"); text(X(800), Y(356), "+ PD hub bay", "u")

rect(0, 770, 1600, 30, "lip", 14); text(X(1240), Y(790), "beveled ergonomic front lip", "s")
rect(160, 25, 590, 60, "rail", 6); rect(850, 25, 590, 60, "rail", 6)
text(X(455), Y(60), "utility rail · USB-C PD", "s"); text(X(1145), Y(60), "utility rail · USB-C PD", "s")
circ(800, 55, 40, "anchor"); text(X(800), Y(59), "ARM", "a")
text(X(800), Y(122), "Arc Arm anchor · bolt-through · internal cable route", "s")
# deck
rect(440, 470, 720, 280, "deck", 6)
rect(440 + 217, 470 + 42, 285.75, 95.25, "keys", 3)
rect(440 + 280, 470 + 143, 160, 110, "keys", 6)
rect(440 + 509, 470 + 42, 76.2, 95.25, "keys", 3)
text(X(800), Y(492), "flush 4K OLED touch deck", "s")
text(X(800), Y(575), "keyboard 286 × 95 (19.05 mm pitch)", "k")
text(X(800), Y(695), "trackpad 160 × 110", "k")
# pods
rect(195, 515, 110, 170, "rf", 22); rect(205, 525, 90, 150, "pod", 14); circ(250, 600, 28, "coil")
text(X(250), Y(708), "POD L · 25 W", "p"); text(X(250), Y(722), "phone / earbuds", "s")
circ(1350, 620, 70, "rf"); circ(1350, 620, 50, "pod"); circ(1350, 620, 24, "coil")
text(X(1350), Y(708), "POD R · 15 W", "p"); text(X(1350), Y(722), "watch / accessory", "s")

# dimensions
hdim(0, 1600, OY - 12, "1600"); vdim(0, 800, OX - 30, "800")
hdim(440, 1160, Y(800) + 26, "deck 720"); vdim(470, 750, X(1160) + 22, "280")
line(X(1160), Y(750), X(1160) + 70, Y(750), "dim"); vdim(750, 800, X(1160) + 62, "50")
hdim(0, 250, Y(800) + 52, "250 (proposed)"); hdim(1350, 1600, Y(800) + 52, "250 (proposed)")

# legend
lx, ly = X(0), Y(800) + 92
items = [("top", "top surface"), ("deck", "touch deck"), ("pod", "charging pod (glass / Alcantara)"), ("rf", "Pro: RF window, no carbon (+20 mm)"), ("under", "under the top (hidden)")]
for i, (c, l) in enumerate(items):
    x = lx + i * 230
    out.append(f'<rect x="{x}" y="{ly - 10}" width="16" height="12" class="{c}"/>'); text(x + 22, ly, l, "d", "start")

top_h = Y(800) + 110

# --- section through a pod (exaggerated thickness)
SX, SY, S = 170, top_h + 60, 7.0           # 7 px/mm vertically
text(SX, SY - 28, "SECTION A · charging pod stack (thickness × 7, proposed)", "h", "start")
layers = [
    ("Matte oleophobic glass (Alu) / Alcantara on glass (Pro)", 2.0, "#cfd6dd"),
    ("Qi2 coil + magnet ring", 3.0, "#c9772e"),
    ("Ferrite shield", 0.6, "#3d3d3d"),
    ("Pyrolytic graphite spreader", 0.1, "#111111"),
    ("Thermal pad", 0.5, "#8a9aa8"),
    ("CNC aluminium heatsink (fins open below)", 12.0, "#b8c0c8"),
]
y = SY; W_ = 520; last_label = -1e9
for name, t, col in layers:
    h = max(t * S, 3)
    out.append(f'<rect x="{SX}" y="{y:.1f}" width="{W_}" height="{h:.1f}" fill="{col}" stroke="#1d2126" stroke-width=".6"/>')
    ly_ = max(y + h / 2, last_label + 17)
    out.append(f'<polyline points="{SX + W_},{y + h / 2:.1f} {SX + W_ + 14},{y + h / 2:.1f} {SX + W_ + 30},{ly_:.1f}" class="dim" fill="none"/>')
    text(SX + W_ + 36, ly_ + 4, f"{name} — {t:g} mm", "d", "start")
    last_label = ly_
    y += h
total = sum(t for _, t, _ in layers)
# thermistor
out.append(f'<circle cx="{SX + W_/2}" cy="{SY + 2*S + 1.5*S:.1f}" r="5" fill="#ff5a1f"/>')
text(SX + W_ / 2, SY + 13 * S, "NTC thermistor bonded at coil centre", "d")
# phone
out.append(f'<rect x="{SX + 110}" y="{SY - 22}" width="300" height="20" rx="6" class="phone"/>')
text(SX + 260, SY - 8, "phone", "a")
# 38 mm top outline
out.append(f'<rect x="{SX - 30}" y="{SY:.1f}" width="14" height="{38*S:.1f}" class="slab"/>')
text(SX - 40, SY + 19 * S, "38 mm top", "d", "end")
text(SX + W_ / 2, SY + 38 * S + 18, f"stack ≈ {total:.1f} mm of the 38 mm top · the rest is structure + an air path under the fins", "d")
H_total = SY + 38 * S + 40

css = """
<style>
  svg { background: #f4f2ee; font-family: Inter, ui-sans-serif, -apple-system, Segoe UI, sans-serif; }
  .top { fill: #23272c; stroke: #0f1113; stroke-width: 1; }
  .lip { fill: #1a1d21; }
  .rail { fill: #3a4047; }
  .anchor { fill: #ff5a1f; }
  .deck { fill: #07080a; stroke: #4a5058; stroke-width: .8; }
  .keys { fill: none; stroke: #5f6670; stroke-width: .8; }
  .pod { fill: #6b737c; }
  .coil { fill: none; stroke: #c9772e; stroke-width: 1.6; }
  .rf { fill: none; stroke: #ff5a1f; stroke-width: 1; stroke-dasharray: 4 3; }
  .under { fill: none; stroke: #8b939c; stroke-width: 1; stroke-dasharray: 5 4; }
  .lead { stroke: #c9772e; stroke-width: 1.2; stroke-dasharray: 2 3; }
  .dim { stroke: #5b6168; stroke-width: .8; }
  .slab { fill: none; stroke: #5b6168; stroke-width: 1; }
  .phone { fill: #2a2e33; }
  .t, .s, .u, .k, .p, .a, .d, .h { font-size: 11px; }
  .s { fill: #c7ccd2; } .u { fill: #8b939c; font-size: 10px; } .k { fill: #6c737d; font-size: 10px; }
  .p { fill: #ff8a5c; font-weight: 600; letter-spacing: .08em; } .a { fill: #fff; font-weight: 600; font-size: 10px; }
  .d { fill: #3b4046; } .h { fill: #1d2126; font-weight: 600; letter-spacing: .12em; font-size: 12px; }
  .title { font-size: 18px; font-weight: 600; letter-spacing: .3em; fill: #1d2126; }
  .sub { font-size: 11px; fill: #5b6168; }
</style>"""
# text inside the dark top must be light; outside the top (legend, section labels) dark
body = "\n".join(out)
Wsvg = int(X(1600) + 150)
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{Wsvg}" height="{int(H_total)}" viewBox="0 0 {Wsvg} {int(H_total)}">{css}
<text x="{OX}" y="32" class="title">ARC DESK · TOP VIEW</text>
<text x="{OX}" y="50" class="sub">mm · front edge at the bottom · 38 mm top · legs 650–1250 mm · positions marked "proposed" are not in the brief</text>
{body}
</svg>'''
# legend + section labels sit on the light background: recolour
svg = svg.replace('class="d" text-anchor="start">top surface', 'class="d" text-anchor="start">top surface')
open(__import__('os').path.join(__import__('os').path.dirname(__file__), 'arc-desk-layout.svg'), 'w').write(svg)
print(Wsvg, H_total)
