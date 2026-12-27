"""Renders the site's icons from the brand island, public/brand/island.svg, pixel for pixel (nearest neighbour).

    python scripts/favicons.py

Writes public/favicon.ico (16, 32, 48 px), public/brand/icon-192.png (the PNG icon search engines show),
public/apple-touch-icon.png (180 px, on the page colour: iOS fills transparency black) and public/brand/logo-512.png
(the logo in the structured data). The SVG is a 16 x 16 grid of one-pixel rects; rerun this when it changes.
"""
import re
from pathlib import Path

from PIL import Image

PUBLIC = Path(__file__).resolve().parent.parent / "public"
PAGE_BG = (248, 250, 247, 255)


def island() -> Image.Image:
    svg = (PUBLIC / "brand" / "island.svg").read_text()
    size = int(re.search(r'viewBox="0 0 (\d+) \d+"', svg).group(1))
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    for x, y, w, h, fill in re.findall(
            r'<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" fill="#([0-9a-f]{6})"/>', svg):
        colour = tuple(int(fill[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
        image.paste(colour, (int(x), int(y), int(x) + int(w), int(y) + int(h)))
    return image


def scaled(image: Image.Image, size: int, background=None) -> Image.Image:
    """The image at the largest whole-pixel scale that fits `size`, centred."""
    factor = size // image.width
    big = image.resize((image.width * factor, image.height * factor), Image.NEAREST)
    canvas = Image.new("RGBA", (size, size), background or (0, 0, 0, 0))
    offset = (size - big.width) // 2
    canvas.alpha_composite(big, (offset, offset))
    return canvas


def main() -> None:
    art = island()
    ico = [scaled(art, size) for size in (48, 32, 16)]
    ico[0].save(PUBLIC / "favicon.ico", sizes=[i.size for i in ico], append_images=ico[1:])
    scaled(art, 192).save(PUBLIC / "brand" / "icon-192.png", optimize=True)
    scaled(art, 180, PAGE_BG).convert("RGB").save(PUBLIC / "apple-touch-icon.png", optimize=True)
    scaled(art, 512).save(PUBLIC / "brand" / "logo-512.png", optimize=True)


if __name__ == "__main__":
    main()
