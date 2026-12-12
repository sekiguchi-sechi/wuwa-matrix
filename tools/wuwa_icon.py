"""鳴潮編成板: キャラアイコンを取得して 192px 正方形 webp で保存する。

使い方: python tools/wuwa_icon.py <id> <画像URL>（リポジトリ直下で実行。PC でもクラウドでも同じ）
保存先: assets/img/c_<id>.webp
"""
import io
import os
import re
import sys
import urllib.request

from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "img")
ALLOWED_HOSTS = ("https://cdn.wikiwiki.jp/", "https://img.game8.jp/", "https://game8.jp/")


def main():
    if len(sys.argv) != 3:
        sys.exit("usage: wuwa_icon.py <id> <url>")
    cid, url = sys.argv[1], sys.argv[2]
    if not re.fullmatch(r"\d{3}", cid):
        sys.exit("id は3桁の数字")
    if not url.startswith(ALLOWED_HOSTS):
        sys.exit("出典サイト(wikiwiki/game8)以外のURLは不可")
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    data = urllib.request.urlopen(req, timeout=30).read()
    im = Image.open(io.BytesIO(data))
    im.load()
    im = im.convert("RGBA")
    w, h = im.size
    s = min(w, h)
    left = (w - s) // 2
    top = (h - s) // 2 if h <= w else 0  # 縦長は顔が上にあるので上寄せ
    im = im.crop((left, top, left + s, top + s)).resize((192, 192), Image.LANCZOS)
    path = os.path.join(OUT, f"c_{cid}.webp")
    im.save(path, "WEBP", quality=90)
    print(f"saved {path} (src {w}x{h})")


if __name__ == "__main__":
    main()
