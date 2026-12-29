#!/usr/bin/env python3
"""Compose en-GB store screenshots and the Play feature graphic."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = Path("/opt/cursor/artifacts")
ASSETS = OUT / "assets"
W, H = 1290, 2796
BOLD = "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


def cover(path: Path, size: tuple[int, int]) -> Image.Image:
    image = Image.open(path).convert("RGB")
    target_w, target_h = size
    scale = max(target_w / image.width, target_h / image.height)
    resized = image.resize((round(image.width * scale), round(image.height * scale)), Image.Resampling.LANCZOS)
    left = (resized.width - target_w) // 2
    top = (resized.height - target_h) // 2
    return resized.crop((left, top, left + target_w, top + target_h))


def wrap(draw: ImageDraw.ImageDraw, text: str, face: ImageFont.FreeTypeFont, width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        trial = word if not current else f"{current} {word}"
        if draw.textlength(trial, font=face) <= width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def draw_headline(base: Image.Image, text: str, y: int, fill: tuple[int, int, int], size: int = 100) -> int:
    draw = ImageDraw.Draw(base)
    face = font(BOLD, size)
    lines = wrap(draw, text, face, W - 120)
    for line in lines:
        draw.text((60, y), line, font=face, fill=fill)
        y += size + 12
    return y


def frosted_card(base: Image.Image, box: tuple[int, int, int, int], radius: int = 36) -> None:
    x0, y0, x1, y1 = box
    region = base.crop(box).filter(ImageFilter.GaussianBlur(18))
    overlay = Image.new("RGBA", region.size, (255, 255, 255, 168))
    card = Image.alpha_composite(region.convert("RGBA"), overlay)
    mask = Image.new("L", region.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, region.size[0] - 1, region.size[1] - 1), radius=radius, fill=255)
    base.paste(card.convert("RGB"), (x0, y0), mask)


def lifestyle(bg: Path, headline: str, card_lines: list[tuple[str, int, tuple[int, int, int]]], dest: Path, ink: tuple[int, int, int]) -> None:
    canvas = cover(bg, (W, H))
    shade = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    shade_draw = ImageDraw.Draw(shade)
    for i in range(520):
        alpha = int(90 * (1 - i / 520))
        shade_draw.line((0, i, W, i), fill=(20, 16, 12, alpha))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), shade).convert("RGB")
    draw_headline(canvas, headline, 88, ink, 100)
    card = (72, 2288, W - 72, 2628)
    frosted_card(canvas, card)
    draw = ImageDraw.Draw(canvas)
    y = card[1] + 48
    for text, size, fill in card_lines:
        face = font(BOLD if size >= 48 else REG, size)
        draw.text((card[0] + 48, y), text, font=face, fill=fill)
        y += size + 22
    canvas.save(dest, "PNG")


def ui_shot(screen: Path, headline: str, dest: Path) -> None:
    canvas = Image.new("RGB", (W, H), (246, 241, 232))
    draw_headline(canvas, headline, 72, (28, 25, 23), 100)
    phone = Image.open(screen).convert("RGB")
    phone_w = 980
    phone_h = round(phone.height * (phone_w / phone.width))
    phone = phone.resize((phone_w, phone_h), Image.Resampling.LANCZOS)
    max_h = H - 420
    if phone_h > max_h:
        phone = phone.crop((0, 0, phone_w, max_h))
        phone_h = max_h
    mask = Image.new("L", phone.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, phone_w - 1, phone_h - 1), radius=48, fill=255)
    x = (W - phone_w) // 2
    y = 340
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((x + 10, y + 18, x + phone_w + 10, y + phone_h + 18), radius=48, fill=(40, 30, 20, 50))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), shadow).convert("RGB")
    canvas.paste(phone, (x, y), mask)
    canvas.save(dest, "PNG")


def feature() -> None:
    canvas = cover(ASSETS / "feature-bg-algarve.jpg", (1024, 500))
    shade = Image.new("RGBA", (1024, 500), (0, 0, 0, 0))
    draw = ImageDraw.Draw(shade)
    for i in range(1024):
        alpha = int(150 * (1 - i / 1024))
        draw.line((i, 0, i, 500), fill=(18, 28, 36, alpha))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), shade).convert("RGB")
    draw = ImageDraw.Draw(canvas)
    draw.text((48, 150), "1% Better Language", font=font(BOLD, 54), fill=(255, 255, 255))
    draw.text((48, 230), "Speak 6 languages, 1% a day", font=font(REG, 32), fill=(255, 248, 236))
    draw.text((48, 286), "A calm daily companion", font=font(REG, 28), fill=(255, 248, 236))
    canvas.save(OUT / "feature-graphic.png", "PNG")


def main() -> None:
    lifestyle(
        ASSETS / "store-bg-algarve-order.jpg",
        "Order like a local",
        [
            ("Um galão, por favor", 56, (28, 25, 23)),
            ("30-day streak", 36, (22, 101, 52)),
        ],
        OUT / "store-shot-1.png",
        (255, 255, 255),
    )
    lifestyle(
        ASSETS / "store-bg-train-clean.jpg",
        "Turn your commute into Portuguese",
        [
            ("Bom dia. Um bilhete, por favor.", 40, (28, 25, 23)),
            ("Lesson 1  ·  spoken practice", 32, (22, 101, 52)),
        ],
        OUT / "store-shot-2.png",
        (255, 255, 255),
    )
    ui_shot(OUT / "lesson.png", "A short lesson every day", OUT / "store-shot-3.png")
    ui_shot(OUT / "speaking-drill.png", "Say the phrase out loud", OUT / "store-shot-4.png")
    ui_shot(OUT / "book-reader-it.png", "Read with the words you know", OUT / "store-shot-5.png")
    feature()
    print("store assets written")


if __name__ == "__main__":
    main()
