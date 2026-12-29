#!/usr/bin/env python3
"""Compose en-GB and es-ES store screenshots with Fraunces headlines."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path("/agent/repos/tmp-12c9c30eea686889")
OUT = Path("/opt/cursor/artifacts")
ASSETS = OUT / "assets"
STORE = ROOT / "store" / "screenshots"
W, H = 1290, 2796
INK = (31, 26, 23)
PAPER = (251, 250, 247)
ACCENT = (154, 74, 50)
MUTED = (110, 103, 95)
WHITE = (255, 255, 255)

DISPLAY = str(ROOT / "node_modules/@expo-google-fonts/fraunces/600SemiBold/Fraunces_600SemiBold.ttf")
DISPLAY_ITALIC = str(ROOT / "node_modules/@expo-google-fonts/fraunces/600SemiBold_Italic/Fraunces_600SemiBold_Italic.ttf")
SANS = str(ROOT / "node_modules/@expo-google-fonts/source-sans-3/400Regular/SourceSans3_400Regular.ttf")
SANS_SEMI = str(ROOT / "node_modules/@expo-google-fonts/source-sans-3/600SemiBold/SourceSans3_600SemiBold.ttf")
SANS_BOLD = str(ROOT / "node_modules/@expo-google-fonts/source-sans-3/700Bold/SourceSans3_700Bold.ttf")


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


def cover(path: Path, size: tuple[int, int], focus=(0.5, 0.45)) -> Image.Image:
    image = Image.open(path).convert("RGB")
    target_w, target_h = size
    scale = max(target_w / image.width, target_h / image.height)
    resized = image.resize((round(image.width * scale), round(image.height * scale)), Image.Resampling.LANCZOS)
    left = int((resized.width - target_w) * focus[0])
    top = int((resized.height - target_h) * focus[1])
    left = max(0, min(left, resized.width - target_w))
    top = max(0, min(top, resized.height - target_h))
    return resized.crop((left, top, left + target_w, top + target_h))


def shade_top(canvas: Image.Image, dark: bool) -> Image.Image:
    shade = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(shade)
    for i in range(620):
        alpha = int((150 if dark else 70) * (1 - i / 620))
        color = (18, 14, 12, alpha) if dark else (243, 239, 232, alpha)
        draw.line((0, i, canvas.size[0], i), fill=color)
    return Image.alpha_composite(canvas.convert("RGBA"), shade).convert("RGB")


def text_width(draw: ImageDraw.ImageDraw, text: str, face: ImageFont.FreeTypeFont, tracking: float) -> float:
    if not text:
        return 0
    width = 0
    for index, char in enumerate(text):
        width += draw.textlength(char, font=face)
        if index < len(text) - 1:
            width += tracking
    return width


def draw_tracked(draw: ImageDraw.ImageDraw, xy: tuple[float, float], text: str, face: ImageFont.FreeTypeFont, fill, tracking: float) -> None:
    x, y = xy
    for char in text:
        draw.text((x, y), char, font=face, fill=fill)
        x += draw.textlength(char, font=face) + tracking


def headline_lines(parts: list[tuple[str, str]], max_width: int, size: int) -> list[list[tuple[str, str]]]:
    """Wrap styled headline parts. parts are (text, role) where role is roman|accent."""
    probe = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    roman = font(DISPLAY, size)
    italic = font(DISPLAY_ITALIC, size)
    tracking = -size * 0.03

    words: list[tuple[str, str]] = []
    for text, role in parts:
        chunks = text.split(" ")
        for index, chunk in enumerate(chunks):
            if chunk:
                words.append((chunk, role))
            if index < len(chunks) - 1:
                words.append((" ", role))

    lines: list[list[tuple[str, str]]] = [[]]
    width = 0.0
    for word, role in words:
        face = italic if role == "accent" else roman
        piece = text_width(probe, word, face, tracking if word != " " else 0)
        if word == " ":
            if lines[-1]:
                lines[-1].append((word, role))
                width += probe.textlength(" ", font=roman)
            continue
        if lines[-1] and width + piece > max_width:
            if lines[-1] and lines[-1][-1][0] == " ":
                lines[-1].pop()
            lines.append([(word, role)])
            width = piece
        else:
            lines[-1].append((word, role))
            width += piece
    if lines and lines[-1] and lines[-1][-1][0] == " ":
        lines[-1].pop()
    # Never leave a single short word alone on the last line.
    if len(lines) > 1:
        last_words = [item[0] for item in lines[-1] if item[0] != " "]
        if len(last_words) == 1:
            prev_words = [item for item in lines[-2] if item[0] != " "]
            if len(prev_words) >= 2:
                moved = prev_words[-1]
                # rebuild simply by joining last two lines and splitting nearer the middle
                combined = lines[-2] + [(" ", "roman")] + lines[-1]
                lines = lines[:-2] + [combined]
    return lines


def draw_headline(canvas: Image.Image, parts: list[tuple[str, str]], y: int, fill, size: int = 92) -> int:
    draw = ImageDraw.Draw(canvas)
    max_width = W - 140
    while size >= 64:
        lines = headline_lines(parts, max_width, size)
        last_words = [item[0] for item in lines[-1] if item[0].strip()]
        if len(lines) == 1 or len(last_words) > 1:
            break
        size -= 4
    roman = font(DISPLAY, size)
    italic = font(DISPLAY_ITALIC, size)
    tracking = -size * 0.028
    for line in lines:
        widths = []
        for text, role in line:
            face = italic if role == "accent" else roman
            widths.append(text_width(draw, text, face, tracking if text != " " else 0) if text != " " else draw.textlength(" ", font=roman))
        total = sum(widths)
        x = 70
        for (text, role), width in zip(line, widths):
            face = italic if role == "accent" else roman
            color = ACCENT if role == "accent" else fill
            if text != " ":
                draw_tracked(draw, (x, y), text, face, color, tracking)
            x += width
        y += size + 8
    return y


def frosted_card(base: Image.Image, box: tuple[int, int, int, int], radius: int = 40) -> None:
    x0, y0, x1, y1 = box
    region = base.crop(box).filter(ImageFilter.GaussianBlur(22))
    overlay = Image.new("RGBA", region.size, (251, 250, 247, 214))
    card = Image.alpha_composite(region.convert("RGBA"), overlay)
    mask = Image.new("L", region.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, region.size[0] - 1, region.size[1] - 1), radius=radius, fill=255)
    base.paste(card.convert("RGB"), (x0, y0), mask)


def waveform(draw: ImageDraw.ImageDraw, x: int, y: int, width: int, height: int) -> None:
    bars = [10, 18, 28, 16, 34, 22, 40, 26, 18, 32, 14, 24, 36, 20, 12, 28, 16, 22, 30, 14]
    gap = 8
    bar_w = 8
    total = len(bars) * bar_w + (len(bars) - 1) * gap
    left = x + (width - total) // 2
    mid = y + height // 2
    for index, bar in enumerate(bars):
        bx = left + index * (bar_w + gap)
        draw.rounded_rectangle((bx, mid - bar, bx + bar_w, mid + bar), radius=4, fill=ACCENT)


def play_button(draw: ImageDraw.ImageDraw, cx: int, cy: int) -> None:
    draw.ellipse((cx - 36, cy - 36, cx + 36, cy + 36), fill=ACCENT)
    draw.polygon([(cx - 10, cy - 16), (cx - 10, cy + 16), (cx + 18, cy)], fill=PAPER)


def fit_font(draw: ImageDraw.ImageDraw, text: str, path: str, size: int, max_width: int) -> ImageFont.FreeTypeFont:
    while size > 36:
        face = font(path, size)
        if draw.textlength(text, font=face) <= max_width:
            return face
        size -= 2
    return font(path, size)


def card_box(height: int) -> tuple[int, int, int, int]:
    y1 = H - 72
    return (64, y1 - height, W - 64, y1)


def packed_card(canvas: Image.Image, phrase: str, translation: str, meta: str, progress: str) -> None:
    box = card_box(430)
    frosted_card(canvas, box)
    draw = ImageDraw.Draw(canvas)
    x0, y0, x1, y1 = box
    phrase_font = fit_font(draw, phrase, DISPLAY, 56, x1 - x0 - 88)
    draw.text((x0 + 44, y0 + 36), phrase, font=phrase_font, fill=INK)
    draw.text((x0 + 44, y0 + 118), translation, font=font(SANS, 34), fill=MUTED)
    play_button(draw, x0 + 84, y0 + 230)
    waveform(draw, x0 + 140, y0 + 188, x1 - x0 - 200, 84)
    draw.line((x0 + 44, y1 - 108, x1 - 44, y1 - 108), fill=(227, 220, 210), width=2)
    draw.text((x0 + 44, y1 - 78), meta, font=font(SANS_SEMI, 28), fill=ACCENT)
    draw.text((x1 - 44, y1 - 78), progress, font=font(SANS, 28), fill=MUTED, anchor="ra")


def lifestyle(bg: Path, parts, dest: Path, ink, card, focus=(0.5, 0.42), dark_shade=False) -> None:
    canvas = cover(bg, (W, H), focus)
    canvas = shade_top(canvas, dark_shade)
    draw_headline(canvas, parts, 84, ink, 96)
    packed_card(canvas, *card)
    canvas.save(dest, "PNG")


def overlay_card(canvas: Image.Image, kicker: str, title: str, lines: list[str], footer: str) -> None:
    box = card_box(500)
    frosted_card(canvas, box, radius=36)
    draw = ImageDraw.Draw(canvas)
    x0, y0, x1, y1 = box
    draw.text((x0 + 40, y0 + 32), kicker, font=font(SANS_SEMI, 26), fill=ACCENT)
    title_font = fit_font(draw, title, DISPLAY, 50, x1 - x0 - 80)
    draw.text((x0 + 40, y0 + 78), title, font=title_font, fill=INK)
    y = y0 + 156
    for line in lines:
        draw.text((x0 + 40, y), line, font=font(SANS, 32), fill=INK)
        y += 46
    play_button(draw, x0 + 80, y + 58)
    waveform(draw, x0 + 140, y + 16, x1 - x0 - 200, 84)
    draw.text((x0 + 40, y1 - 62), footer, font=font(SANS_SEMI, 26), fill=MUTED)


def underlined_sentence(canvas: Image.Image, kicker: str, words: list[tuple[str, bool]], gloss: str, footer: str) -> None:
    box = card_box(500)
    frosted_card(canvas, box, radius=36)
    draw = ImageDraw.Draw(canvas)
    x0, y0, x1, y1 = box
    draw.text((x0 + 40, y0 + 32), kicker, font=font(SANS_SEMI, 26), fill=ACCENT)
    face = font(DISPLAY, 46)
    x = x0 + 40
    y = y0 + 96
    max_x = x1 - 40
    for word, fresh in words:
        width = draw.textlength(word, font=face)
        if x + width > max_x:
            x = x0 + 40
            y += 68
        draw.text((x, y), word, font=face, fill=INK)
        if fresh:
            draw.line((x, y + 56, x + width, y + 56), fill=(224, 161, 0), width=5)
        x += width + 14
    draw.text((x0 + 40, y + 84), gloss, font=font(SANS, 30), fill=MUTED)
    play_button(draw, x0 + 80, y + 188)
    waveform(draw, x0 + 140, y + 146, x1 - x0 - 200, 84)
    draw.text((x0 + 40, y1 - 62), footer, font=font(SANS_SEMI, 26), fill=ACCENT)


def moment(bg: Path, parts, dest: Path, ink, painter, focus=(0.5, 0.4), dark_shade=False) -> None:
    canvas = cover(bg, (W, H), focus)
    canvas = shade_top(canvas, dark_shade)
    draw_headline(canvas, parts, 84, ink, 92)
    painter(canvas)
    canvas.save(dest, "PNG")


def feature(locale: str, line: str, accent: str) -> None:
    photo = cover(ASSETS / "store-cafe-order.jpg", (640, 500), (0.9, 0.36))
    canvas = Image.new("RGB", (1024, 500), (243, 239, 232))
    canvas.paste(photo, (384, 0))
    draw = ImageDraw.Draw(canvas)
    draw.text((40, 168), "1% Better", font=font(DISPLAY, 58), fill=INK)
    draw.text((40, 250), line, font=font(SANS, 28), fill=MUTED)
    draw.text((40, 292), accent, font=font(DISPLAY_ITALIC, 34), fill=ACCENT)
    dest_dir = STORE / locale
    dest_dir.mkdir(parents=True, exist_ok=True)
    canvas.save(dest_dir / "feature-graphic.png", "PNG")
    canvas.save(OUT / f"{locale}-feature-graphic.png", "PNG")
    if locale == "en-GB":
        canvas.save(OUT / "feature-graphic.png", "PNG")


def save_locale(locale: str, name: str, image_path: Path) -> None:
    dest_dir = STORE / locale
    dest_dir.mkdir(parents=True, exist_ok=True)
    Image.open(image_path).save(dest_dir / name, "PNG")
    Image.open(image_path).save(OUT / f"{locale}-{name}", "PNG")


def main() -> None:
    shots = {
        "en-GB": [
            (
                "store-shot-1.png",
                ASSETS / "store-cafe-order.jpg",
                [("Order like a ", "roman"), ("local", "accent")],
                INK,
                ("Queria um galão, por favor.", "A milky coffee, please.", "Lesson 5  ·  At the café", "4 of 12"),
                (0.42, 0.38),
                False,
            ),
            (
                "store-shot-2.png",
                ASSETS / "store-train-commute.jpg",
                [("Portuguese on the ", "roman"), ("train", "accent")],
                WHITE,
                ("Bom dia. Um bilhete, por favor.", "Good morning. One ticket, please.", "Lesson 4  ·  Tickets", "3 of 12"),
                (0.45, 0.4),
                True,
            ),
        ],
        "es-ES": [
            (
                "store-shot-1.png",
                ASSETS / "store-cafe-order.jpg",
                [("Pide como un ", "roman"), ("local", "accent")],
                INK,
                ("Queria um galão, por favor.", "Quería un café con leche, por favor.", "Lección 5  ·  En el café", "4 de 12"),
                (0.42, 0.38),
                False,
            ),
            (
                "store-shot-2.png",
                ASSETS / "store-train-commute.jpg",
                [("Portugués en el ", "roman"), ("tren", "accent")],
                WHITE,
                ("Bom dia. Um bilhete, por favor.", "Buenos días. Un billete, por favor.", "Lección 4  ·  Billetes", "3 de 12"),

                (0.45, 0.4),
                True,
            ),
        ],
    }

    for locale, items in shots.items():
        for name, bg, parts, ink, card, focus, dark in items:
            dest = OUT / f"{locale}-{name}"
            lifestyle(bg, parts, dest, ink, card, focus, dark)
            save_locale(locale, name, dest)

    def lesson_en(canvas):
        overlay_card(
            canvas,
            "LESSON 12  ·  TRANSPORT",
            "O autocarro está atrasado.",
            ["The bus is late.", "Listen, then choose the match."],
            "12 day streak  ·  11 of 30 lessons",
        )

    def lesson_es(canvas):
        overlay_card(
            canvas,
            "LECCIÓN 12  ·  TRANSPORTE",
            "O autocarro está atrasado.",
            ["El autobús llega tarde.", "Escucha y elige la frase."],
            "Racha de 12 días  ·  11 de 30",
        )

    def speak_en(canvas):
        overlay_card(
            canvas,
            "SPEAK AND CHECK",
            "Gosto de ir à paragem.",
            ["I like going to the stop.", "Hear the model, then say it."],
            "Lesson 12  ·  spoken practice",
        )

    def speak_es(canvas):
        overlay_card(
            canvas,
            "HABLA Y COMPRUEBA",
            "Gosto de ir à paragem.",
            ["Me gusta ir a la parada.", "Escucha el modelo y dilo."],
            "Lección 12  ·  práctica oral",
        )

    def read_en(canvas):
        underlined_sentence(
            canvas,
            "DONNA MIMMA  ·  ITALIAN",
            [("ma", False), ("c'è", True), ("pure", True), ("la", False), ("luna,", False), ("di", False), ("notte,", True), ("le", False), ("stelle.", True)],
            "But there is also the moon, at night, the stars.",
            "New words stay underlined",
        )

    def read_es(canvas):
        underlined_sentence(
            canvas,
            "DONNA MIMMA  ·  ITALIANO",
            [("ma", False), ("c'è", True), ("pure", True), ("la", False), ("luna,", False), ("di", False), ("notte,", True), ("le", False), ("stelle.", True)],
            "También está la luna, de noche, las estrellas.",
            "Las palabras nuevas quedan subrayadas",
        )

    moments = [
        ("en-GB", "store-shot-3.png", ASSETS / "store-table-lesson.jpg", [("A short daily ", "roman"), ("lesson", "accent")], INK, lesson_en, (0.48, 0.42), False),
        ("en-GB", "store-shot-4.png", ASSETS / "store-walk-speak-v3.jpg", [("Speak the phrase ", "roman"), ("aloud", "accent")], WHITE, speak_en, (0.5, 0.22), True),
        ("en-GB", "store-shot-5.png", ASSETS / "store-sofa-read.jpg", [("See the ", "roman"), ("new", "accent"), (" words", "roman")], INK, read_en, (0.5, 0.42), False),
        ("es-ES", "store-shot-3.png", ASSETS / "store-table-lesson.jpg", [("Una lección ", "roman"), ("breve", "accent")], INK, lesson_es, (0.48, 0.42), False),
        ("es-ES", "store-shot-4.png", ASSETS / "store-walk-speak-v3.jpg", [("Dilo en voz ", "roman"), ("alta", "accent")], WHITE, speak_es, (0.5, 0.22), True),
        ("es-ES", "store-shot-5.png", ASSETS / "store-sofa-read.jpg", [("Mira las palabras ", "roman"), ("nuevas", "accent")], INK, read_es, (0.5, 0.42), False),
    ]
    for locale, name, bg, parts, ink, painter, focus, dark in moments:
        dest = OUT / f"{locale}-{name}"
        moment(bg, parts, dest, ink, painter, focus, dark)
        save_locale(locale, name, dest)

    # Keep the previous en-GB filenames in artifacts for the launch set.
    for index in range(1, 6):
        Image.open(OUT / f"en-GB-store-shot-{index}.png").save(OUT / f"store-shot-{index}.png", "PNG")

    feature("en-GB", "Speak 6 languages,", "1% a day")
    feature("es-ES", "Habla 6 idiomas,", "1% al día")
    print("store assets written")


if __name__ == "__main__":
    main()
