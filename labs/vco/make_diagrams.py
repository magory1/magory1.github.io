"""Wiring diagrams for the VCO guide (SVG). Run: python make_diagrams.py"""
import pathlib

OUT = pathlib.Path(__file__).parent
NAVY, BLUE, ORANGE, GREEN, GREY = "#15315a", "#1f5fa8", "#e8892b", "#2e9e5b", "#5b6676"
FONT = "font-family='Helvetica, Arial, sans-serif'"


class SVG:
    def __init__(self, w, h):
        self.w, self.h, self.items = w, h, []

    def box(self, x, y, w, h, label, sub="", fill="#eef3fa", stroke=NAVY, top=False):
        self.items.append(f"<rect x='{x}' y='{y}' width='{w}' height='{h}' rx='8' fill='{fill}' stroke='{stroke}' stroke-width='1.6'/>")
        cy = y + 28 if top else y + h / 2 + (-6 if sub else 5)
        self.items.append(f"<text x='{x+w/2}' y='{cy}' text-anchor='middle' font-size='15' font-weight='bold' fill='{NAVY}' {FONT}>{label}</text>")
        if sub:
            for i, line in enumerate(sub.split("|")):
                self.items.append(f"<text x='{x+w/2}' y='{cy+18+i*15}' text-anchor='middle' font-size='12' fill='{GREY}' {FONT}>{line}</text>")

    def mixer(self, cx, cy, r=22):
        self.items.append(f"<circle cx='{cx}' cy='{cy}' r='{r}' fill='white' stroke='{NAVY}' stroke-width='1.8'/>")
        d = r * 0.6
        self.items.append(f"<path d='M{cx-d},{cy-d} L{cx+d},{cy+d} M{cx-d},{cy+d} L{cx+d},{cy-d}' stroke='{NAVY}' stroke-width='1.8'/>")

    def adder(self, cx, cy, r=20):
        self.items.append(f"<circle cx='{cx}' cy='{cy}' r='{r}' fill='white' stroke='{NAVY}' stroke-width='1.8'/>")
        self.items.append(f"<text x='{cx}' y='{cy+7}' text-anchor='middle' font-size='22' fill='{NAVY}' {FONT}>Σ</text>")

    def wire(self, pts, color=GREY, arrow=True, dash=False):
        d = " ".join(f"{'M' if i == 0 else 'L'}{x},{y}" for i, (x, y) in enumerate(pts))
        self.items.append(f"<path d='{d}' fill='none' stroke='{color}' stroke-width='2' {'stroke-dasharray=\"6 4\"' if dash else ''} {'marker-end=\"url(#a)\"' if arrow else ''}/>")

    def text(self, x, y, s, size=13, color=NAVY, anchor="middle", bold=False):
        self.items.append(f"<text x='{x}' y='{y}' text-anchor='{anchor}' font-size='{size}' fill='{color}' {'font-weight=\"bold\"' if bold else ''} {FONT}>{s}</text>")

    def point(self, x, y, n):
        self.items.append(f"<circle cx='{x}' cy='{y}' r='11' fill='{ORANGE}'/>")
        self.text(x, y + 5, n, 13, "white", bold=True)

    def save(self, name):
        head = (f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {self.w} {self.h}' width='{self.w}' height='{self.h}'>"
                f"<defs><marker id='a' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='7' markerHeight='7' orient='auto'>"
                f"<path d='M0,0 L10,5 L0,10 z' fill='{GREY}'/></marker></defs>"
                f"<rect width='100%' height='100%' fill='white'/>")
        (OUT / name).write_text(head + "".join(self.items) + "</svg>", encoding="utf-8")
        print("saved", name)



def vco(s, x, y):
    s.box(x, y, 190, 140, "VCO", "", "#fff7ec", ORANGE, top=True)
    s.text(x+95, y+46, "from the box", 11, GREY)
    for lbl, yy in [("Vcc", y+70), ("GND", y+95), ("Vtune", y+120)]:
        s.text(x+10, yy+4, lbl, 12, NAVY, "start", True)
    s.text(x+180, y+99, "RF OUT", 12, NAVY, "end", True)

def psu(s, vtune_txt):
    s.box(20, 30, 250, 230, "Dual DC power supply", "", top=True)
    s.box(40, 75, 210, 70, "CH1  (+) (−)", "Vcc of YOUR VCO (e.g. 5 V)|current limit ~50 mA", "white")
    s.box(40, 165, 210, 70, "CH2  (+) (−)", vtune_txt, "white")
    s.text(145, 254, "CH1(−) and CH2(−) tied to GND", 11, ORANGE)

# setup A: spectrum analyzer (part 2)
s = SVG(920, 290)
psu(s, "Vtune: 0 … max, steps of 1 V|current limit ~10 mA")
vco(s, 360, 80)
s.wire([(270, 245), (330, 245), (330, 175), (358, 175)], color=ORANGE)
s.text(300, 238, "(−) GND", 11, ORANGE)
s.wire([(250, 110), (310, 110), (310, 150), (358, 150)])
s.wire([(250, 200), (310, 200), (310, 200), (358, 200)])
s.wire([(550, 175), (660, 175)])
s.text(605, 163, "cable", 12, GREY)
s.box(662, 110, 240, 130, "Spectrum analyzer", "Keysight N9320|Center = your f, Span 100 MHz|Marker → Peak")
s.save("vco_setup_sa.svg")

# setup B: oscilloscope (part 3)
s = SVG(920, 290)
psu(s, "Vtune = 5 V")
vco(s, 360, 80)
s.wire([(270, 245), (330, 245), (330, 175), (358, 175)], color=ORANGE)
s.text(300, 238, "(−) GND", 11, ORANGE)
s.wire([(250, 110), (310, 110), (310, 150), (358, 150)])
s.wire([(250, 200), (358, 200)])
s.wire([(550, 175), (660, 175)])
s.text(605, 163, "BNC cable", 12, GREY)
s.box(662, 110, 240, 130, "Oscilloscope", "CH1|what will you see?")
s.save("vco_setup_scope.svg")

# setup C: cables
s = SVG(900, 230)
vco(s, 30, 40)
s.wire([(220, 135), (360, 135)])
s.box(362, 85, 230, 100, "cable under test", "1) BNC + SMA↔BNC adapters|2) SMA–SMA|(same length if possible)", "white")
s.wire([(592, 135), (690, 135)])
s.box(692, 75, 190, 120, "Spectrum analyzer", "Marker → Peak|read P [dBm]")
s.save("vco_setup_cables.svg")

# component icon: dual supply
s = SVG(300, 170)
s.box(40, 25, 220, 120, "DC supply (2 ch)", "", top=True)
s.box(60, 70, 85, 50, "CH1", "Vcc", "white")
s.box(155, 70, 85, 50, "CH2", "Vtune", "white")
s.save("comp_psu.svg")
