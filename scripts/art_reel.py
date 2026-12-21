"""그림 릴스: 장면을 코드로 직접 그려 움직이는 영상으로 만든다 (남의 영상·사진 0개 — 2026-12-21)

왜: 릴스 도달의 98%가 팔로워 아닌 사람인데 10명 중 8~9명이 3초 안에 넘긴다(12/21 공식 통계).
무료 영상은 대사와 안 맞는 장면이 많았다(150번 '칼끝으로 따기'에 초록 배경 가위). 그림은 대사와 똑같이 그릴 수 있다.

쓰는 법
  python scripts/art_reel.py 152_boilover_list --sheet     # 장면별 0.05·0.5·1.6초 확인표만 → out/<원고>/art_sheet.jpg
  python scripts/art_reel.py 152_boilover_list             # art/<원고>/0.mp4 … 만들기 (각 4초)
그다음 voice_preview.txt 에 pick=0=a,1=a,… (a = 그림) 를 적어 올리면 목소리와 합쳐진다.
그림 도구는 art/lib.js, 장면은 art/<원고>.js 의 SCENES[i](t초) → SVG 문자열.
"""
import argparse
import base64
import io
import subprocess
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
FPS, SEC = 30, 4


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("stem")
    ap.add_argument("--sheet", action="store_true")
    ap.add_argument("--only", type=int)
    a = ap.parse_args()
    font = base64.b64encode((ROOT / "fonts" / "Pretendard-Black.otf").read_bytes()).decode()
    html = (f"<style>@font-face{{font-family:Pretendard;font-weight:900;src:url(data:font/otf;base64,{font})}}"
            "*{margin:0}svg{display:block}</style><div id=r></div><script>"
            + (ROOT / "art" / "lib.js").read_text(encoding="utf-8") + (ROOT / "art" / f"{a.stem}.js").read_text(encoding="utf-8")
            + "\nfunction draw(i,t){r.innerHTML=`<svg xmlns='http://www.w3.org/2000/svg' width='1080' height='1920' viewBox='0 0 1080 1920'>${SCENES[i](t)}</svg>`}</script>")
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1920})
        pg.on("pageerror", lambda e: print("그림 오류:", e))
        pg.set_content(html)
        pg.evaluate("document.fonts.load('900 80px Pretendard','가')")
        n = pg.evaluate("SCENES.length")
        ids = [a.only] if a.only is not None else range(n)

        def shot(i, t):
            pg.evaluate(f"draw({i},{t})")
            return pg.screenshot(type="jpeg", quality=92)
        if a.sheet:
            sheet = Image.new("RGB", (216 * n, 384 * 3))
            for i in ids:
                for k, t in enumerate((0.05, 0.5, 1.6)):
                    sheet.paste(Image.open(io.BytesIO(shot(i, t))).resize((216, 384)), (216 * i, 384 * k))
            out = ROOT / "out" / a.stem / "art_sheet.jpg"
            out.parent.mkdir(parents=True, exist_ok=True)
            sheet.save(out, quality=88)
            print(out)
            return
        d = ROOT / "art" / a.stem
        d.mkdir(exist_ok=True)
        for i in ids:
            ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", str(FPS), "-i", "-",
                                   "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", str(d / f"{i}.mp4")], stdin=subprocess.PIPE)
            for f in range(FPS * SEC):
                ff.stdin.write(shot(i, f / FPS))
            ff.stdin.close()
            if ff.wait():
                raise SystemExit(f"장면 {i} 영상 만들기 실패")
            print(f"장면 {i} 완료", flush=True)


if __name__ == "__main__":
    main()
