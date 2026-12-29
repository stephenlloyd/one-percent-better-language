#!/usr/bin/env python3
"""Compose en-GB and es-ES store screenshots with Fraunces headlines."""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path("/agent/repos/tmp-12c9c30eea686889")
OUT = Path("/opt/cursor/artifacts")
R12 = Path("/cursor/stores/self/artifacts/r12")
ASSETS = ROOT / "store" / "assets"
STORE = ROOT / "store" / "screenshots"
W, H = 1290, 2796
INK = (31, 26, 23)
PAPER = (251, 250, 247)
CREAM = (243, 239, 232)
ACCENT = (154, 74, 50)
ACCENT_ON_DARK = (255, 198, 158)
MUTED = (110, 103, 95)
WHITE = (255, 255, 255)
GOLD = (224, 161, 0)
SKY = (198, 225, 246)
LINE = (227, 220, 210)
LISTEN = (61, 130, 68)

DISPLAY = str(ROOT / "node_modules/@expo-google-fonts/fraunces/600SemiBold/Fraunces_600SemiBold.ttf")
DISPLAY_ITALIC = str(ROOT / "node_modules/@expo-google-fonts/fraunces/600SemiBold_Italic/Fraunces_600SemiBold_Italic.ttf")
SANS = str(ROOT / "node_modules/@expo-google-fonts/source-sans-3/400Regular/SourceSans3_400Regular.ttf")
SANS_SEMI = str(ROOT / "node_modules/@expo-google-fonts/source-sans-3/600SemiBold/SourceSans3_600SemiBold.ttf")
SANS_BOLD = str(ROOT / "node_modules/@expo-google-fonts/source-sans-3/700Bold/SourceSans3_700Bold.ttf")
CHALK = str(ROOT / "store/fonts/Caveat-Regular.ttf")

# Inner chalkboard on r12-cafe-order-r12b.jpg, clockwise from top-left.
BOARD_QUAD = [(448, 78), (688, 66), (678, 448), (442, 458)]
# Inner tablet screen on r12-tablet-older-man.jpg, clockwise from top-left.
TABLET_QUAD = [(272, 708), (679, 699), (588, 943), (176, 962)]
HEADLINE_WIDTH = 1096  # ~85% of 1290
HEADLINE_X = 72


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


def cover(path: Path | Image.Image, size: tuple[int, int], focus=(0.5, 0.45)) -> Image.Image:
    image = path.convert("RGB") if isinstance(path, Image.Image) else Image.open(path).convert("RGB")
    target_w, target_h = size
    scale = max(target_w / image.width, target_h / image.height)
    resized = image.resize((round(image.width * scale), round(image.height * scale)), Image.Resampling.LANCZOS)
    left = int((resized.width - target_w) * focus[0])
    top = int((resized.height - target_h) * focus[1])
    left = max(0, min(left, resized.width - target_w))
    top = max(0, min(top, resized.height - target_h))
    return resized.crop((left, top, left + target_w, top + target_h))


def extend_top(photo: Image.Image, pad: int, color: tuple[int, int, int]) -> Image.Image:
    out = Image.new("RGB", (photo.width, photo.height + pad), color)
    out.paste(photo, (0, pad))
    return out


def sample_sky(photo: Image.Image) -> tuple[int, int, int]:
    patch = np.asarray(photo)[90:140, 280:420]
    median = np.median(patch.reshape(-1, 3), axis=0)
    return tuple(int(value) for value in median)


def extend_top_sky(photo: Image.Image, pad: int, fade: int = 56) -> Image.Image:
    color = sample_sky(photo)
    out = extend_top(photo, pad, color)
    arr = np.array(out).astype(np.float32)
    sky = np.array(color, dtype=np.float32)
    for i in range(fade):
        t = i / max(fade - 1, 1)
        row = arr[pad + i]
        sky_like = (row[:, 2] > row[:, 0] + 8) & (row[:, 2] > 170)
        mix = np.where(sky_like, (1 - t) ** 1.35, 0.22 * (1 - t))[:, None]
        arr[pad + i] = row * (1 - mix) + sky * mix
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


def extend_top_columns(photo: Image.Image, pad: int, fade: int = 64) -> Image.Image:
    arr = np.asarray(photo).astype(np.float32)
    sample = arr[:14].mean(axis=0)
    kernel = np.ones(9, dtype=np.float32) / 9
    for channel in range(3):
        padded = np.pad(sample[:, channel], (4, 4), mode="edge")
        sample[:, channel] = np.convolve(padded, kernel, mode="valid")
    out = np.zeros((photo.height + pad, photo.width, 3), dtype=np.float32)
    out[:pad] = sample
    out[pad:] = arr
    for i in range(fade):
        t = i / max(fade - 1, 1)
        out[pad + i] = sample * (1 - t) + arr[min(i, photo.height - 1)] * t
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def shade_top(canvas: Image.Image, dark: bool) -> Image.Image:
    shade = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(shade)
    height = 900 if dark else 820
    for i in range(height):
        t = 1 - i / height
        alpha = int((228 if dark else 118) * (t * t))
        color = (12, 10, 8, alpha) if dark else (243, 239, 232, alpha)
        draw.line((0, i, canvas.size[0], i), fill=color)
    return Image.alpha_composite(canvas.convert("RGBA"), shade).convert("RGB")


def shade_train_window(canvas: Image.Image) -> Image.Image:
    arr = np.array(canvas).astype(np.float32)
    height, width = arr.shape[:2]
    band = 760
    vertical = np.linspace(1.0, 0.0, band, dtype=np.float32)[:, None] ** 1.25
    horizontal = np.linspace(0.25, 1.0, width, dtype=np.float32)[None, :]
    alpha = np.clip(vertical * horizontal * 0.62, 0, 0.72)
    arr[:band] *= 1 - alpha[..., None]
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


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


def line_width(draw: ImageDraw.ImageDraw, parts: list[tuple[str, str]], size: int) -> float:
    roman = font(DISPLAY, size)
    italic = font(DISPLAY_ITALIC, size)
    tracking = -size * 0.028
    width = 0.0
    for text, role in parts:
        face = italic if role == "accent" else roman
        width += text_width(draw, text, face, tracking)
    return width


def headline_size(lines: list[list[tuple[str, str]]]) -> int:
    probe = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    size = 320
    while size > 96:
        widest = max(line_width(probe, line, size) for line in lines)
        if widest <= HEADLINE_WIDTH:
            break
        size -= 2
    return size


def draw_headline(canvas: Image.Image, lines: list[list[tuple[str, str]]], y: int, fill, shadow: bool = False) -> int:
    draw = ImageDraw.Draw(canvas)
    size = headline_size(lines)
    roman = font(DISPLAY, size)
    italic = font(DISPLAY_ITALIC, size)
    tracking = -size * 0.028
    accent = ACCENT_ON_DARK if fill == WHITE else ACCENT
    for line in lines:
        x = HEADLINE_X
        for text, role in line:
            face = italic if role == "accent" else roman
            color = accent if role == "accent" else fill
            if shadow:
                draw_tracked(draw, (x + 3, y + 4), text, face, (8, 7, 6), tracking)
            draw_tracked(draw, (x, y), text, face, color, tracking)
            x += text_width(draw, text, face, tracking)
        y += int(size * 0.96)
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
    draw.line((x0 + 44, y1 - 108, x1 - 44, y1 - 108), fill=LINE, width=2)
    draw.text((x0 + 44, y1 - 78), meta, font=font(SANS_SEMI, 28), fill=ACCENT)
    draw.text((x1 - 44, y1 - 78), progress, font=font(SANS, 28), fill=MUTED, anchor="ra")


def listening_pill(draw: ImageDraw.ImageDraw, x: int, y: int, label: str) -> None:
    face = font(SANS_BOLD, 24)
    text_w = draw.textlength(label, font=face)
    width = int(text_w + 52)
    height = 40
    draw.rounded_rectangle((x, y, x + width, y + height), radius=20, fill=(232, 242, 230))
    draw.ellipse((x + 14, y + 14, x + 26, y + 26), fill=LISTEN)
    draw.text((x + 34, y + 6), label, font=face, fill=LISTEN)


def overlay_card(canvas: Image.Image, kicker: str, title: str, lines: list[str], footer: str, listening: str | None = None) -> None:
    box = card_box(520 if listening else 500)
    frosted_card(canvas, box, radius=36)
    draw = ImageDraw.Draw(canvas)
    x0, y0, x1, y1 = box
    draw.text((x0 + 40, y0 + 32), kicker, font=font(SANS_SEMI, 26), fill=ACCENT)
    if listening:
        pill_w = int(draw.textlength(listening, font=font(SANS_BOLD, 24)) + 52)
        listening_pill(draw, x1 - 40 - pill_w, y0 + 26, listening)
    title_font = fit_font(draw, title, DISPLAY, 50, x1 - x0 - 80)
    draw.text((x0 + 40, y0 + 86), title, font=title_font, fill=INK)
    y = y0 + 164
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
            draw.line((x, y + 56, x + width, y + 56), fill=GOLD, width=5)
        x += width + 14
    gloss_font = font(SANS, 30)
    gloss_y = y + 84
    line = ""
    for word in gloss.split():
        trial = word if not line else f"{line} {word}"
        if draw.textlength(trial, font=gloss_font) <= (x1 - x0 - 80):
            line = trial
        else:
            draw.text((x0 + 40, gloss_y), line, font=gloss_font, fill=MUTED)
            gloss_y += 38
            line = word
    if line:
        draw.text((x0 + 40, gloss_y), line, font=gloss_font, fill=MUTED)
    play_button(draw, x0 + 80, y + 188)
    waveform(draw, x0 + 140, y + 146, x1 - x0 - 200, 84)
    draw.text((x0 + 40, y1 - 62), footer, font=font(SANS_SEMI, 26), fill=ACCENT)


def perspective_coeffs(dest_quad, src_quad):
    matrix = []
    targets = []
    for (x, y), (u, v) in zip(dest_quad, src_quad):
        matrix.append([x, y, 1, 0, 0, 0, -u * x, -u * y])
        matrix.append([0, 0, 0, x, y, 1, -v * x, -v * y])
        targets.extend([u, v])
    solved = np.linalg.solve(np.asarray(matrix, dtype=np.float64), np.asarray(targets, dtype=np.float64))
    return solved.tolist()


def warp_onto(src: Image.Image, dest_size: tuple[int, int], dest_quad) -> Image.Image:
    src_quad = [(0, 0), (src.width, 0), (src.width, src.height), (0, src.height)]
    coeffs = perspective_coeffs(dest_quad, src_quad)
    return src.transform(dest_size, Image.Transform.PERSPECTIVE, coeffs, Image.Resampling.BICUBIC)


def polygon_mask(size: tuple[int, int], quad, blur: float = 0.8) -> Image.Image:
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).polygon(quad, fill=255)
    if blur:
        mask = mask.filter(ImageFilter.GaussianBlur(blur))
    return mask


def paint_chalkboard(photo: Image.Image) -> Image.Image:
    overlay = Image.new("RGBA", (520, 760), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    chalk = font(CHALK, 124)
    lines = ["Galão", "Bica", "Água", "Tosta"]
    y = 36
    for line in lines:
        draw.text((42, y), line, font=chalk, fill=(236, 232, 220, 236))
        y += 128
    overlay = overlay.filter(ImageFilter.GaussianBlur(0.45))
    warped = warp_onto(overlay, photo.size, BOARD_QUAD)
    original = np.array(photo)
    lum = original.mean(axis=2)
    warm = original[:, :, 0].astype(np.int16) - original[:, :, 2].astype(np.int16)
    board = (lum < 48) & (warm < 16)
    poly = np.array(polygon_mask(photo.size, BOARD_QUAD, blur=0.6))
    alpha = np.array(warped.split()[-1])
    mask = np.where(board, np.minimum(poly, alpha), 0).astype(np.uint8)
    out = photo.convert("RGBA")
    chalk_rgb = warped.convert("RGBA")
    out.paste(chalk_rgb, (0, 0), Image.fromarray(mask))
    return out.convert("RGB")


# Passage and marks from src/data/books/books/pt-o-tesouro.json, sentence ch-3-p12-s1.
# New words are lemmas outside the book's curriculumKnownLemmas set.
TESOURO_ACTIVE = [
    ("O", False),
    ("tesouro", True),
    ("ainda", False),
    ("lá", True),
    ("está,", False),
    ("na", False),
    ("mata", True),
    ("de", False),
    ("Roquelanes.", True),
]
TESOURO_EN = "The treasure is still there in the woods of Roquelanes."
TESOURO_ES = "El tesoro sigue allí, en el bosque de Roquelanes."


def reader_screen(locale: str) -> Image.Image:
    # Header, pills, and coverage label follow app/book.tsx.
    # The reader always glosses in English. baselineCoveragePct 62.13 displays as 62.1% known.
    del locale
    canvas = Image.new("RGB", (1324, 800), CREAM)
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((0, 0, 1324, 148), fill=PAPER)
    draw.line((0, 148, 1324, 148), fill=LINE, width=2)
    draw.text((28, 14), "Books", font=font(SANS_BOLD, 28), fill=ACCENT)
    draw.text((148, 18), "O Tesouro", font=font(DISPLAY, 46), fill=INK)
    draw.text((148, 82), "62.1% known · Capítulo III", font=font(SANS_SEMI, 28), fill=MUTED)

    pills = [("Show known", False), ("Chapters", False), ("S", False), ("M", True), ("L", False), ("English", True)]
    x = 24
    y = 164
    for label, on in pills:
        face = font(SANS_BOLD, 26)
        tw = draw.textlength(label, font=face)
        box = (x, y, x + tw + 28, y + 48)
        draw.rounded_rectangle(box, radius=14, fill=ACCENT if on else PAPER, outline=ACCENT if on else LINE, width=2)
        draw.text((x + 14, y + 8), label, font=face, fill=WHITE if on else INK)
        x += tw + 40

    def sentence_card(top: int, height: int, words: list[tuple[str, bool]], gloss: str, active: bool, size: int) -> None:
        fill = (251, 246, 241) if active else PAPER
        draw.rounded_rectangle((24, top, 1248, top + height), radius=22, fill=fill, outline=GOLD if active else LINE, width=4 if active else 2)
        face = font(SANS_SEMI, size)
        x = 48
        y = top + 28
        line_h = int(size * 1.38)
        for word, fresh in words:
            width = draw.textlength(word, font=face)
            if x + width > 1220:
                x = 48
                y += line_h
            draw.text((x, y), word, font=face, fill=INK)
            if fresh:
                draw.line((x, y + size + 5, x + width, y + size + 5), fill=GOLD, width=6)
            x += width + 14
        hint_y = top + height - (78 if active else 46)
        draw.text((48, hint_y), "Show English", font=font(SANS_SEMI, 24), fill=MUTED)
        if active:
            draw.text((48, hint_y + 32), gloss, font=font(SANS_SEMI, 26), fill=INK)

    sentence_card(228, 438, TESOURO_ACTIVE, TESOURO_EN, True, 52)

    draw.rectangle((0, 692, 1324, 800), fill=PAPER)
    draw.line((0, 692, 1324, 692), fill=LINE, width=2)
    draw.rounded_rectangle((28, 716, 196, 780), radius=18, fill=CREAM, outline=LINE, width=2)
    draw.text((112, 748), "Prev", font=font(SANS_BOLD, 28), fill=INK, anchor="mm")
    draw.rounded_rectangle((430, 712, 700, 784), radius=26, fill=ACCENT)
    draw.text((565, 748), "Play", font=font(SANS_BOLD, 30), fill=WHITE, anchor="mm")
    draw.rounded_rectangle((860, 716, 1028, 780), radius=18, fill=CREAM, outline=LINE, width=2)
    draw.text((944, 748), "Next", font=font(SANS_BOLD, 28), fill=INK, anchor="mm")
    draw.rounded_rectangle((1060, 716, 1228, 780), radius=18, fill=CREAM, outline=LINE, width=2)
    draw.text((1144, 748), "1.0×", font=font(SANS_BOLD, 28), fill=INK, anchor="mm")
    return canvas


def paint_tablet(photo: Image.Image, locale: str) -> Image.Image:
    screen = reader_screen(locale).convert("RGBA")
    warped = warp_onto(screen, photo.size, TABLET_QUAD)
    original = np.array(photo)
    red = original[:, :, 0].astype(np.int16)
    green = original[:, :, 1].astype(np.int16)
    blue = original[:, :, 2].astype(np.int16)
    cream = (
        (red > 200)
        & (green > 186)
        & (blue > 164)
        & (red < 252)
        & (np.abs(red - green) < 30)
        & ((red - blue) < 52)
    )
    poly = np.array(polygon_mask(photo.size, TABLET_QUAD, blur=0.7))
    mask = Image.fromarray(np.where(cream, poly, 0).astype(np.uint8))
    out = photo.copy()
    out.paste(warped.convert("RGB"), (0, 0), mask)
    return out


def paint_bus_sign(photo: Image.Image) -> Image.Image:
    out = photo.copy()
    draw = ImageDraw.Draw(out)
    draw.rounded_rectangle((70, 652, 200, 680), radius=3, fill=(16, 26, 34))
    draw.text((78, 655), "28", font=font(SANS_BOLD, 16), fill=(236, 96, 46))
    draw.text((108, 657), "CENTRO", font=font(SANS_BOLD, 13), fill=(236, 96, 46))
    box = (66, 648, 204, 684)
    softened = out.crop(box).filter(ImageFilter.GaussianBlur(0.7))
    out.paste(softened, box)
    return out


def place_tablet_photo(photo: Image.Image) -> Image.Image:
    """Scale the recast tablet photo to the store width and leave wall above the headline."""
    scale = W / photo.width
    scaled = photo.resize((W, round(photo.height * scale)), Image.Resampling.LANCZOS)
    top = 620
    src = np.asarray(scaled).astype(np.float32)
    canvas = np.zeros((H, W, 3), dtype=np.float32)
    # Continue each wall column upward so the headline sits on the same plaster.
    wall = src[:16].mean(axis=0)
    canvas[:top] = wall
    canvas[top : top + scaled.height] = src
    fade = 48
    for i in range(fade):
        t = i / max(fade - 1, 1)
        canvas[top + i] = wall * (1 - t) + src[i] * t
    bottom = top + scaled.height
    if bottom < H:
        # Stretch the lower sweater and chair out of frame. Do not mirror, which repeats the cuffs.
        need = H - bottom
        band = Image.fromarray(np.clip(src[-20:], 0, 255).astype(np.uint8))
        stretched = band.resize((W, need), Image.Resampling.BICUBIC).filter(ImageFilter.GaussianBlur(7))
        canvas[bottom:] = np.asarray(stretched).astype(np.float32)
        seam = 24
        for i in range(min(seam, need)):
            t = i / max(seam - 1, 1)
            canvas[bottom + i] = src[-1] * (1 - t) + canvas[bottom + i] * t
    return Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8))


def prepare_backgrounds() -> dict[str, Image.Image]:
    cafe = paint_chalkboard(Image.open(ASSETS / "r12-cafe-order-r12b.jpg").convert("RGB"))
    cafe_store = extend_top_sky(cafe, 400)
    bus = paint_bus_sign(Image.open(ASSETS / "r12-bus-stop-sunny.jpg").convert("RGB"))
    walk = Image.open(ASSETS / "r12-walk-speak-low.jpg").convert("RGB")
    train = Image.open(ASSETS / "store-train-commute.jpg").convert("RGB")
    tablet_src = Image.open(ASSETS / "r12-tablet-older-man.jpg").convert("RGB")
    tablet_en = place_tablet_photo(paint_tablet(tablet_src, "en-GB"))
    tablet_es = place_tablet_photo(paint_tablet(tablet_src, "es-ES"))
    debug = OUT / "r12-debug"
    debug.mkdir(parents=True, exist_ok=True)
    cafe.save(debug / "cafe-board.jpg", quality=92)
    cafe_store.save(debug / "cafe-padded.jpg", quality=92)
    bus.save(debug / "bus-sign.jpg", quality=92)
    tablet_en.save(debug / "tablet-en.jpg", quality=92)
    tablet_es.save(debug / "tablet-es.jpg", quality=92)
    reader_screen("en-GB").save(debug / "reader-en.png")
    return {
        "cafe": cafe,
        "cafe-store": cafe_store,
        "bus": bus,
        "walk": walk,
        "train": train,
        "tablet-en": tablet_en,
        "tablet-es": tablet_es,
    }


def lifestyle(bg: Image.Image, lines, dest: Path, ink, card, focus=(0.5, 0.42), dark_shade=False) -> None:
    canvas = cover(bg, (W, H), focus)
    canvas = shade_top(canvas, dark_shade)
    if dark_shade:
        canvas = shade_train_window(canvas)
    draw_headline(canvas, lines, 86, ink, shadow=dark_shade)
    packed_card(canvas, *card)
    canvas.save(dest, "PNG")


def moment(bg: Image.Image, lines, dest: Path, ink, painter, focus=(0.5, 0.4), dark_shade=False) -> None:
    canvas = cover(bg, (W, H), focus)
    canvas = shade_top(canvas, dark_shade)
    draw_headline(canvas, lines, 86, ink)
    painter(canvas)
    canvas.save(dest, "PNG")


def feature(locale: str, line: str, accent: str, cafe: Image.Image) -> None:
    photo = cover(cafe, (640, 500), (0.84, 0.16))
    canvas = Image.new("RGB", (1024, 500), CREAM)
    canvas.paste(photo, (384, 0))
    draw = ImageDraw.Draw(canvas)
    draw.text((40, 168), "1% Better", font=font(DISPLAY, 58), fill=INK)
    draw.text((40, 250), line, font=font(SANS, 28), fill=MUTED)
    draw.text((40, 292), accent, font=font(DISPLAY_ITALIC, 34), fill=ACCENT)
    dest_dir = STORE / locale
    dest_dir.mkdir(parents=True, exist_ok=True)
    canvas.save(dest_dir / "feature-graphic.png", "PNG")
    canvas.save(OUT / f"{locale}-feature-graphic.png", "PNG")
    r12_dir = R12 / locale
    r12_dir.mkdir(parents=True, exist_ok=True)
    canvas.save(r12_dir / "feature-graphic.png", "PNG")
    if locale == "en-GB":
        canvas.save(OUT / "feature-graphic.png", "PNG")


def save_locale(locale: str, name: str, image_path: Path) -> None:
    image = Image.open(image_path)
    dest_dir = STORE / locale
    dest_dir.mkdir(parents=True, exist_ok=True)
    image.save(dest_dir / name, "PNG")
    image.save(OUT / f"{locale}-{name}", "PNG")
    r12_dir = R12 / locale
    r12_dir.mkdir(parents=True, exist_ok=True)
    image.save(r12_dir / name, "PNG")


def main() -> None:
    R12.mkdir(parents=True, exist_ok=True)
    backgrounds = prepare_backgrounds()

    shots = {
        "en-GB": [
            (
                "store-shot-1.png",
                backgrounds["cafe-store"],
                [[("Order like", "roman")], [("a ", "roman"), ("local", "accent")]],
                INK,
                ("Queria um galão, por favor.", "A milky coffee, please.", "Lesson 5  ·  At the café", "4 of 12"),
                (0.50, 0.00),
                False,
            ),
            (
                "store-shot-2.png",
                backgrounds["train"],
                [[("Portuguese", "roman")], [("on the ", "roman"), ("train", "accent")]],
                WHITE,
                ("Bom dia. Um bilhete, por favor.", "Good morning. One ticket, please.", "Lesson 4  ·  Tickets", "3 of 12"),
                (0.48, 0.28),
                True,
            ),
        ],
        "es-ES": [
            (
                "store-shot-1.png",
                backgrounds["cafe-store"],
                [[("Pide como", "roman")], [("un ", "roman"), ("local", "accent")]],
                INK,
                ("Queria um galão, por favor.", "Quería un café con leche, por favor.", "Lección 5  ·  En el café", "4 de 12"),
                (0.50, 0.00),
                False,
            ),
            (
                "store-shot-2.png",
                backgrounds["train"],
                [[("Portugués", "roman")], [("en el ", "roman"), ("tren", "accent")]],
                WHITE,
                ("Bom dia. Um bilhete, por favor.", "Buenos días. Un billete, por favor.", "Lección 4  ·  Billetes", "3 de 12"),
                (0.48, 0.28),
                True,
            ),
        ],
    }

    for locale, items in shots.items():
        for name, bg, lines, ink, card, focus, dark in items:
            dest = OUT / f"{locale}-{name}"
            lifestyle(bg, lines, dest, ink, card, focus, dark)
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
            listening="Listening…",
        )

    def speak_es(canvas):
        overlay_card(
            canvas,
            "HABLA Y COMPRUEBA",
            "Gosto de ir à paragem.",
            ["Me gusta ir a la parada.", "Escucha el modelo y dilo."],
            "Lección 12  ·  práctica oral",
            listening="Escuchando…",
        )

    def read_en(canvas):
        underlined_sentence(
            canvas,
            "O TESOURO  ·  PORTUGUESE",
            TESOURO_ACTIVE,
            TESOURO_EN,
            "New words stay underlined",
        )

    def read_es(canvas):
        underlined_sentence(
            canvas,
            "O TESOURO  ·  PORTUGUÊS",
            TESOURO_ACTIVE,
            TESOURO_ES,
            "Las palabras nuevas quedan subrayadas",
        )

    moments = [
        ("en-GB", "store-shot-3.png", backgrounds["bus"], [[("A short", "roman")], [("daily ", "roman"), ("lesson", "accent")]], INK, lesson_en, (0.52, 0.20), False),
        ("en-GB", "store-shot-4.png", backgrounds["walk"], [[("Speak the", "roman")], [("phrase ", "roman"), ("aloud", "accent")]], INK, speak_en, (0.50, 0.12), False),
        ("en-GB", "store-shot-5.png", backgrounds["tablet-en"], [[("See the", "roman")], [("new", "accent"), (" words", "roman")]], INK, read_en, (0.50, 0.00), False),
        ("es-ES", "store-shot-3.png", backgrounds["bus"], [[("Una lección", "roman")], [("breve ", "accent"), ("diaria", "roman")]], INK, lesson_es, (0.52, 0.20), False),
        ("es-ES", "store-shot-4.png", backgrounds["walk"], [[("Di la frase", "roman")], [("en voz ", "roman"), ("alta", "accent")]], INK, speak_es, (0.50, 0.12), False),
        ("es-ES", "store-shot-5.png", backgrounds["tablet-es"], [[("Mira las", "roman")], [("palabras ", "roman"), ("nuevas", "accent")]], INK, read_es, (0.50, 0.00), False),
    ]
    for locale, name, bg, lines, ink, painter, focus, dark in moments:
        dest = OUT / f"{locale}-{name}"
        moment(bg, lines, dest, ink, painter, focus, dark)
        save_locale(locale, name, dest)

    for index in range(1, 6):
        Image.open(OUT / f"en-GB-store-shot-{index}.png").save(OUT / f"store-shot-{index}.png", "PNG")

    feature("en-GB", "Speak 6 languages,", "1% a day", backgrounds["cafe"])
    feature("es-ES", "Habla 6 idiomas,", "1% al día", backgrounds["cafe"])
    print("store assets written")


if __name__ == "__main__":
    main()
