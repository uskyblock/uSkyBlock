"""Builds the site's two fonts from Google Fonts' sources and prints the @font-face rules of their stand-ins.

    python scripts/fonts.py <google/fonts checkout>/ofl

The sources are ofl/nunitosans/NunitoSans[YTLC,opsz,wdth,wght].ttf (version 3.101) and ofl/lora/Lora[wght].ttf
(version 3.008) of github.com/google/fonts; each folder's OFL.txt goes beside its built file unchanged. Built with
fontTools 4.69.1, brotli 1.2.1 and uharfbuzz 0.57.0 (pip install fonttools brotli uharfbuzz).

Writes, both subset to Google Fonts' "latin" range (add a character to LATIN and rerun):
- public/fonts/nunito-sans/NunitoSans.subset.woff2: Nunito Sans at opsz 12, wdth 100 and YTLC 500, variable in weight
  only, its weight axis remapped so the site's 400, 600, 700 and 800 draw it at 333, 678, 850 and 1000.
- public/fonts/uskyblock-serif/uSkyBlockSerif.subset.woff2: Lora at 548, the site's only serif weight (600), renamed:
  Lora's licence reserves its name, and this is a modified copy.
The site was designed in Avenir Next and Iowan Old Style; at these weights the stems of Nunito Sans's and Lora's 'n',
measured at half the x-height, are as thick as those of Avenir Next Regular, Demi Bold, Bold and Heavy and of the
Iowan Old Style Bold that drew the site's 600 headings.

The stand-ins draw the text until the fonts arrive: Arial and Georgia Bold, scaled so the built site's paragraphs and
headings are as wide as in the fonts, and given the fonts' ascent and descent. Their rules go into src/styles/site.css;
they need a built site (npm run build) and Arial and Georgia (the paths below are macOS's).
"""
import io
import re
import sys
from bisect import bisect_right
from html import unescape
from pathlib import Path

import uharfbuzz as hb
from fontTools import subset
from fontTools.otlLib.builder import buildStatTable
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

DOCS = Path(__file__).resolve().parent.parent
PUBLIC = DOCS / "public" / "fonts"
DIST = DOCS / "dist"
SYSTEM = Path("/System/Library/Fonts/Supplemental")

LATIN = (list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + [0x131, 0x152, 0x153, 0x2BB, 0x2BC, 0x2C6, 0x2DA, 0x2DC,
         0x304, 0x308, 0x329, 0x20AC, 0x2122, 0x2191, 0x2193, 0x2212, 0x2215, 0xFEFF, 0xFFFD] + list(range(0x2000, 0x2070)))

# The site's weight -> Nunito Sans's.
SANS = {400: 333, 600: 678, 700: 850, 800: 1000}
SERIF = 548
SERIF_NAME = "uSkyBlock Serif"


def load(source) -> TTFont:
    # The sources' timestamps are kept, so a rerun writes the same bytes.
    return TTFont(source, recalcTimestamp=False)


def reloaded(font: TTFont) -> TTFont:
    buf = io.BytesIO()
    font.save(buf)
    buf.seek(0)
    return load(buf)


def piecewise(points: dict, x: float) -> float:
    xs = sorted(points)
    i = min(max(bisect_right(xs, x) - 1, 0), len(xs) - 2)
    x0, x1 = xs[i], xs[i + 1]
    return points[x0] + (points[x1] - points[x0]) * (x - x0) / (x1 - x0)


def nunito_sans(path: Path) -> TTFont:
    lo, hi = min(SANS.values()), max(SANS.values())
    pins = {"wght": (lo, hi), "opsz": 12, "wdth": 100, "YTLC": 500}
    font = reloaded(instancer.instantiateVariableFont(load(path), pins))
    axis = font["fvar"].axes[0]
    assert axis.axisTag == "wght" and (axis.minValue, axis.defaultValue, axis.maxValue) == (lo, lo, hi)
    # The new axis runs from 400 to 800. Its avar is ours (new -> old axis, through the matched weights) followed by the
    # font's own (old axis -> design), with a breakpoint wherever either map bends.
    umin, umax = min(SANS), max(SANS)
    ours = {(u - umin) / (umax - umin): (w - lo) / (hi - lo) for u, w in SANS.items()}
    theirs = {k: v for k, v in font["avar"].segments["wght"].items() if k >= 0}
    back = {v: k for k, v in ours.items()}
    breaks = set(ours) | {piecewise(back, o) for o in theirs if 0 < o < 1}
    font["avar"].segments["wght"] = {-1.0: -1.0, **{u: piecewise(theirs, piecewise(ours, u)) for u in sorted(breaks)}}
    axis.minValue, axis.defaultValue, axis.maxValue = umin, umin, umax
    font["fvar"].instances = []
    # WebKit (Core Text) applies no variation to a font without a STAT table: every weight would draw the same.
    buildStatTable(font, [{"tag": "wght", "name": "Weight", "values": [
        {"value": 400, "name": "Regular", "flags": 0x2, "linkedValue": 700}, {"value": 600, "name": "SemiBold"},
        {"value": 700, "name": "Bold"}, {"value": 800, "name": "ExtraBold"}]}])
    font["OS/2"].usWeightClass = umin
    names = font["name"]
    for name_id, text in {1: "Nunito Sans", 2: "Regular", 3: "NunitoSans-Regular", 4: "Nunito Sans Regular",
                          6: "NunitoSans-Regular", 25: "NunitoSans"}.items():
        names.setName(text, name_id, 3, 1, 0x409)
    for name_id in (16, 17):
        names.removeNames(nameID=name_id)
    return font


def serif(path: Path) -> TTFont:
    font = reloaded(instancer.instantiateVariableFont(load(path), {"wght": SERIF}))
    names = font["name"]
    for record in list(names.names):
        if record.nameID in (1, 4, 16, 21):
            record.string = SERIF_NAME
        elif record.nameID in (3, 6):
            record.string = SERIF_NAME.replace(" ", "") + "-Regular"
        elif record.nameID in (17, 22, 25):
            names.removeNames(nameID=record.nameID)
    return font


def subset_latin(font: TTFont) -> TTFont:
    options = subset.Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    options.notdef_outline = True
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=LATIN)
    subsetter.subset(font)
    return reloaded(font)


def write_woff2(font: TTFont, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    font.flavor = "woff2"
    font.save(path)
    font.flavor = None
    print(f"{path.relative_to(DOCS)}: {path.stat().st_size} bytes, {len(font.getBestCmap())} characters")


def site_text() -> tuple[list[str], list[str]]:
    """The built site's paragraphs and headings."""
    pages = sorted(DIST.rglob("*.html"))
    if not pages:
        sys.exit("No built site for the stand-ins' metrics: run npm run build first.")
    def clean(html: str) -> str:
        return re.sub(r"\s+", " ", unescape(re.sub(r"<[^>]+>", "", html))).strip()
    paragraphs, headings = [], []
    for page in pages:
        html = page.read_text(encoding="utf-8")
        paragraphs += [t for t in map(clean, re.findall(r"<p[^>]*>(.*?)</p>", html, re.S)) if len(t) > 40]
        headings += [t for t in map(clean, re.findall(r"<h[123][^>]*>(.*?)</h[123]>", html, re.S)) if len(t) > 8]
    return paragraphs, headings


def width(data: bytes, texts: list[str], wght: int | None = None) -> float:
    """Total advance of the texts, shaped as a browser shapes them (kerning and ligatures on), in ems."""
    face = hb.Face(data)
    font = hb.Font(face)
    if wght is not None:
        font.set_variations({"wght": wght})
    total = 0
    for text in texts:
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(font, buf, {})
        total += sum(p.x_advance for p in buf.glyph_positions)
    return total / face.upem


def stand_in(family: str, local: str, weight: int, font: TTFont, scale: float) -> str:
    upem = font["head"].unitsPerEm
    os2 = font["OS/2"]
    assert os2.fsSelection & 0x80 and os2.sTypoLineGap == 0, "the fonts use their typo metrics, without a line gap"
    ascent, descent = os2.sTypoAscender / upem, -os2.sTypoDescender / upem
    return (f"@font-face {{ font-family: '{family}'; src: {local}; font-weight: {weight}; size-adjust: {scale:.1%}; "
            f"ascent-override: {ascent / scale:.1%}; descent-override: {descent / scale:.1%}; line-gap-override: 0%; }}")


def ttf_bytes(font: TTFont) -> bytes:
    buf = io.BytesIO()
    font.save(buf)
    return buf.getvalue()


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    ofl = Path(sys.argv[1])
    sans = subset_latin(nunito_sans(ofl / "nunitosans" / "NunitoSans[YTLC,opsz,wdth,wght].ttf"))
    lora = subset_latin(serif(ofl / "lora" / "Lora[wght].ttf"))
    write_woff2(sans, PUBLIC / "nunito-sans" / "NunitoSans.subset.woff2")
    write_woff2(lora, PUBLIC / "uskyblock-serif" / "uSkyBlockSerif.subset.woff2")

    paragraphs, headings = site_text()
    sans_data, lora_data = ttf_bytes(sans), ttf_bytes(lora)
    arial = (SYSTEM / "Arial.ttf").read_bytes()
    arial_bold = (SYSTEM / "Arial Bold.ttf").read_bytes()
    georgia_bold = (SYSTEM / "Georgia Bold.ttf").read_bytes()
    print("\nThe stand-ins, for src/styles/site.css:")
    for weight in SANS:
        local, data = ("local('Arial'), local('Liberation Sans')", arial) if weight == 400 else \
            ("local('Arial Bold'), local('Liberation Sans Bold')", arial_bold)
        scale = width(sans_data, paragraphs, weight) / width(data, paragraphs)
        print(stand_in("Nunito Sans fallback", local, weight, sans, scale))
    scale = width(lora_data, headings) / width(georgia_bold, headings)
    print(stand_in(f"{SERIF_NAME} fallback", "local('Georgia Bold')", 600, lora, scale))


if __name__ == "__main__":
    main()
