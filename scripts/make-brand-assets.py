#!/usr/bin/env python3
"""生成品牌位图资源：favicon / apple-touch-icon / OG 分享图。

图形与 BrandLogo 一致：Lucide Compass（外圆 + 菱形指针），釉蓝 #2B5B84。
只用拉丁字母，避免 OG 图在缺少 CJK 字体的抓取端出现方框。
运行：/Users/jasminehuang/.workbuddy/binaries/python/envs/default/bin/python scripts/make-brand-assets.py
"""
import io
from PIL import Image, ImageDraw, ImageFont
import os
import re

# 规模数字从 data/cities.js 直接数，避免加城后忘改这张静态图
_CITIES_JS = os.path.join(os.path.dirname(__file__), "..", "data", "cities.js")
def city_count() -> int:
    try:
        with io.open(_CITIES_JS, encoding="utf-8") as f:
            return len(re.findall(r"\{\s*cityId\s*:", f.read()))
    except OSError:
        return 110

GLAZE = (43, 91, 132)        # #2B5B84
GLAZE_DEEP = (26, 62, 94)    # 渐变深端
WHITE = (255, 255, 255)

SERIF = "/System/Library/Fonts/Supplemental/Georgia Bold.ttf"
SANS = "/System/Library/Fonts/Supplemental/Arial.ttf"

OUT = os.path.join(os.path.dirname(__file__), "..", "public")


def compass(draw, cx, cy, r, stroke, color=WHITE):
    """Lucide Compass：外圆 + 指针（按 24×24 视图等比缩放）。"""
    k = r / 10.0  # 视图里外圆半径是 10
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=color, width=stroke)
    pts = [(16.24, 7.76), (14.44, 13.17), (13.17, 14.44), (7.76, 16.24), (9.56, 10.83), (10.83, 9.56)]
    poly = [(cx + (x - 12) * k, cy + (y - 12) * k) for x, y in pts]
    draw.polygon(poly, fill=color)


def rounded_icon(size, radius_ratio=0.22, ss=4):
    """釉蓝圆角方块 + 白色罗盘。超采样后缩放，边缘才不毛糙。"""
    W = size * ss
    img = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, W - 1, W - 1], radius=int(W * radius_ratio), fill=GLAZE)
    compass(d, W / 2, W / 2, W * 0.30, max(2, int(W * 0.038)))
    return img.resize((size, size), Image.LANCZOS)


def gradient(w, h, top, bottom):
    img = Image.new("RGB", (1, h))
    px = img.load()
    for y in range(h):
        t = y / max(1, h - 1)
        px[0, y] = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
    return img.resize((w, h), Image.BILINEAR)


def tracking_text(draw, xy, text, font, fill, tracking=0):
    """PIL 没有字间距，逐字符推进。"""
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        x += draw.textlength(ch, font=font) + tracking
    return x


def make_og():
    W, H = 1200, 630
    img = gradient(W, H, GLAZE, GLAZE_DEEP).convert("RGBA")

    # 右侧一枚极淡的罗盘外圈，压住画面重心（不画指针，避免抢主标识）
    wm = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(wm).ellipse([W - 430, H - 330, W + 110, H + 210], outline=(255, 255, 255, 30), width=2)
    img = Image.alpha_composite(img, wm)

    d = ImageDraw.Draw(img)
    pad = 96

    # 罗盘标识（84px）
    mark = Image.new("RGBA", (300, 300), (0, 0, 0, 0))
    compass(ImageDraw.Draw(mark), 150, 150, 96, 11)
    img.alpha_composite(mark.crop((150 - 108, 150 - 108, 150 + 108, 150 + 108)).resize((84, 84), Image.LANCZOS), (pad, 76))

    # 品牌名（衬线 + 字间距）
    f_brand = ImageFont.truetype(SERIF, 64)
    tracking_text(d, (pad, 196), "CHINA QUEST", f_brand, WHITE, tracking=9)

    # 分隔细线
    d.rectangle([pad, 306, pad + 120, 308], fill=(255, 255, 255, 150))

    # 标语（英文，保证任何抓取端都能渲染）
    f_tag = ImageFont.truetype(SANS, 34)
    d.text((pad, 346), "Record your footprints and light up your China map.", font=f_tag, fill=(255, 255, 255, 233))

    # 底部：域名 + 规模
    f_small = ImageFont.truetype(SANS, 26)
    d.text((pad, H - 88), "joinchinaquest.com", font=f_small, fill=(255, 255, 255, 190))
    stat = f"{city_count()} routes  ·  17 languages"
    d.text((W - pad - d.textlength(stat, font=f_small), H - 88), stat, font=f_small, fill=(255, 255, 255, 150))

    img.convert("RGB").save(os.path.join(OUT, "og.png"), optimize=True)


def main():
    os.makedirs(OUT, exist_ok=True)
    rounded_icon(512).save(os.path.join(OUT, "icon.png"), optimize=True)
    rounded_icon(180, radius_ratio=0.0).save(os.path.join(OUT, "apple-icon.png"), optimize=True)
    # 多尺寸 ICO，32/16 是浏览器标签页实际用到的
    rounded_icon(64).save(os.path.join(OUT, "favicon.ico"), sizes=[(64, 64), (32, 32), (16, 16)])
    make_og()
    for f in ("icon.png", "apple-icon.png", "favicon.ico", "og.png"):
        p = os.path.join(OUT, f)
        print(f, f"{os.path.getsize(p) / 1024:.1f} KB")


if __name__ == "__main__":
    import sys

    # 只重建分享图：python scripts/make-brand-assets.py og
    if len(sys.argv) > 1 and sys.argv[1] == "og":
        os.makedirs(OUT, exist_ok=True)
        make_og()
        print("og.png", f"{os.path.getsize(os.path.join(OUT, 'og.png')) / 1024:.1f} KB")
    else:
        main()
