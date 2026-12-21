"""1단계 릴스: 움직이는 영상 클립(픽사베이 무료) + 한국어 합성 목소리 + 말에 맞춰 바뀌는 큰 자막

  python scripts/reel_voice.py candidates <원고>                  장면별 영상 후보 확인표
  python scripts/reel_voice.py render <원고> <picks> <wav 폴더>    picks 예: 0=1,1=0,2=3 (장면=후보 번호)
미리보기 전용: docs/preview/ 에만 만들고 어디에도 발행하지 않는다.
"""
import io
import json
import os
import subprocess
import sys
import wave
from pathlib import Path

import requests
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
import media  # noqa: E402
import reel  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
W, H, FPS = 1080, 1920, 30
PER_SCENE = 6


def spec_of(stem: str) -> dict:
    return json.loads((ROOT / "voice" / f"{stem}.json").read_text(encoding="utf-8"))


def api(**params) -> list:
    r = requests.get("https://pixabay.com/api/videos/", headers=media.UA, timeout=30,
                     params={"key": os.environ["PIXABAY_KEY"].strip(), "safesearch": "true", **params})
    r.raise_for_status()
    return r.json().get("hits", [])


def thumb_image(url: str, w: int, h: int) -> Image.Image:
    """후보 확인표용 작은 사진. 두 번 받아 보고 안 되면 회색 칸 (12/19: 사진 1장이 깨져 작업 전체가 실패했음)"""
    for _ in range(2):
        try:
            return reel.cover(Image.open(io.BytesIO(requests.get(url, headers=media.UA, timeout=60).content)), w, h)
        except Exception as e:
            print(f"::warning::후보 사진을 못 받음: {e}")
    return Image.new("RGB", (w, h), (150, 150, 150))


def candidates(stem: str):
    spec = spec_of(stem)
    scenes = spec["scenes"]
    tw, th, lw = 300, 170, 300
    canvas = Image.new("RGB", (lw + PER_SCENE * tw, 2 * len(scenes) * (th + 10)), "white")
    d = ImageDraw.Draw(canvas)
    f, fn = reel.card_font("Medium", 20), reel.card_font("Black", 34)
    found = []
    for i, sc in enumerate(scenes):
        seen, picks, queues = set(), [], []
        for q in sc["videos"]:
            queues.append([h for h in api(q=q, per_page=30)
                           if not any(w.strip() in " " + h.get("tags", "").lower().replace(",", " ") + " " for w in media.PEOPLE)])
        while len(picks) < PER_SCENE and any(queues):  # 검색어를 돌아가며 한 개씩
            for qu in queues:
                while qu:
                    h = qu.pop(0)
                    if h["id"] not in seen:
                        seen.add(h["id"])
                        if len(picks) < PER_SCENE:
                            picks.append(h)
                        break
        y = 2 * i * (th + 10)
        for j, ln in enumerate(reel.wrap(d, f"[{i}] {sc['say']}", f, lw - 16)[:6]):
            d.text((8, y + 6 + j * 26), ln, font=f, fill=(20, 20, 20))
        for k, h in enumerate(picks):
            v = h["videos"]
            thumb = (v.get("small") or v.get("tiny")).get("thumbnail")
            x = lw + k * tw
            if thumb:
                im = thumb_image(thumb, tw - 6, th - 6)
                canvas.paste(im, (x + 3, y + 3))
            d.rectangle((x + 3, y + 3, x + 48, y + 46), fill=(232, 163, 61))
            d.text((x + 14, y + 2), str(k), font=fn, fill=(20, 20, 20))
        row = [{"id": h["id"], "tags": h.get("tags", ""), "sec": h.get("duration")} for h in picks]
        row += [None] * (PER_SCENE - len(row))
        # 둘째 줄: 사진 후보 (맞는 영상이 없는 장면은 사진에 움직임을 준다). 번호 6~11
        for k, c in enumerate(media.pixabay_candidates(sc["photo"], PER_SCENE, hook=(i == 0))):
            x, py = lw + k * tw, y + th + 10
            canvas.paste(thumb_image(c["thumb"], tw - 6, th - 6), (x + 3, py + 3))
            d.rectangle((x + 3, py + 3, x + 66, py + 46), fill=(90, 190, 255))
            d.text((x + 12, py + 2), str(k + PER_SCENE), font=fn, fill=(20, 20, 20))
            row.append({"id": c["id"], "tags": c["tags"], "photo": True})
        found.append(row)
        print(i, len(picks), len(row) - PER_SCENE)
    out = ROOT / "review" / "voice"
    out.mkdir(parents=True, exist_ok=True)
    canvas.save(out / f"{stem}_cands.jpg", quality=85)
    (out / f"{stem}_cands.json").write_text(json.dumps(found, ensure_ascii=False, indent=1), encoding="utf-8")


def seconds(wav: Path) -> float:
    with wave.open(str(wav), "rb") as w:
        return w.getnframes() / w.getframerate()


def caption_png(text: str, hot: bool, out: Path):
    """큰 흰 글씨 + 검은 테두리. 마지막 줄(hot)은 머스타드 바탕"""
    d = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    size = 112
    while size > 70 and d.textlength(text, font=reel.card_font("Black", size)) > W - 140:
        size -= 4
    f = reel.card_font("Black", size)
    tw = int(d.textlength(text, font=f))
    im = Image.new("RGBA", (W, size + 90), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    x = (W - tw) // 2
    if hot:
        dr.rounded_rectangle((x - 34, 14, x + tw + 34, size + 70), 24, fill=(232, 163, 61, 255))
        dr.text((x, 22), text, font=f, fill=(34, 34, 34))
    else:
        dr.text((x, 22), text, font=f, fill=(255, 255, 255), stroke_width=11, stroke_fill=(12, 12, 12))
    im.save(out)


def label_png(out: Path):
    f = reel.card_font("Bold", 34)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((48, 150, 48 + int(d.textlength("AI 음성", font=f)) + 36, 208), 14, fill=(0, 0, 0, 130))
    d.text((66, 157), "AI 음성", font=f, fill=(255, 255, 255))
    im.save(out)


def arrow_png(out: Path):
    """마지막 장면: 오른쪽 아래 인스타 댓글 버튼을 가리키는 머스타드 화살표 + '댓글' 말풍선 (2026-12-08 사용자 지시)"""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    y = ARROW_Y
    d.rounded_rectangle((500, y - 70, 845, y + 70), 36, fill=(232, 163, 61, 255), outline=(34, 34, 34, 255), width=6)
    d.polygon([(840, y - 95), (955, y), (840, y + 95)], fill=(232, 163, 61, 255), outline=(34, 34, 34, 255))
    f = reel.card_font("Black", 72)
    d.text((540, y - 44), "댓글 여기", font=f, fill=(34, 34, 34, 255))
    im.save(out)


ARROW_Y = 1440  # 인스타 릴스 오른쪽 세로 버튼 중 댓글(말풍선) 높이쯤 (1080x1920 기준)


AD_SECONDS = 3.6  # 쿠팡 링크 글: 처음 3.6초 광고 표시 (reel.py 카드 릴스와 같은 기준)


def post_of(stem: str) -> dict:
    for folder in ("reels_content", "content"):
        f = ROOT / folder / f"{stem}.json"
        if f.exists():
            return json.loads(f.read_text(encoding="utf-8"))
    return {}


def ad_png(post: dict, out: Path):
    """화면 위쪽 가운데 광고 띠 — 링크 글이면 첫 3.6초 동안 보인다 (공정위 추천·보증 지침)"""
    msg = ("광고 · 제가 직접 판매하는 상품이에요" if post.get("seller") == "own"
           else "유료 광고 포함 · 쿠팡 파트너스 수수료를 받아요")
    f = reel.card_font("Bold", 38)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    tw = int(d.textlength(msg, font=f))
    x = (W - tw) // 2
    d.rounded_rectangle((x - 28, 232, x + tw + 28, 302), 16, fill=(255, 255, 255, 235))
    d.text((x, 242), msg, font=f, fill=(34, 34, 34))
    im.save(out)


def render(stem: str, picks: str, wavdir: Path, final: bool = False):
    spec = spec_of(stem)
    post = post_of(stem)
    raw = {int(a): b for a, b in (p.split("=") for p in picks.replace(" ", "").split(",") if p)}
    # 번호 자리에 a = 직접 그린 그림(art/<원고>/<장면>.mp4, scripts/art_reel.py). 남의 영상·사진을 쓰지 않는다 (2026-12-21)
    drawn = {i for i, b in raw.items() if b == "a"}
    missing = [i for i in range(len(spec["scenes"])) if i not in raw
               or (i in drawn and not (ROOT / "art" / stem / f"{i}.mp4").exists())]
    if missing:
        raise SystemExit(f"::error::장면 {missing} 의 영상이 정해지지 않았어요 (pick 에 번호나 a 를 적어요. '-' 는 안 돼요)")
    chosen = {i: int(b.rstrip("f")) for i, b in raw.items() if i not in drawn}
    cands = json.loads((ROOT / "review" / "voice" / f"{stem}_cands.json").read_text(encoding="utf-8")) if chosen else []
    fitted = {i for i, b in raw.items() if b.endswith("f")}  # 번호 뒤 f = 자르지 않고 전체를 보여 줌(흐린 배경)
    work = ROOT / "out" / stem / "voice"
    work.mkdir(parents=True, exist_ok=True)
    label_png(work / "label.png")
    has_ad = bool(post.get("link"))
    if has_ad:
        ad_png(post, work / "ad.png")
    ff = reel.FFMPEG
    parts, clips = [], {}
    elapsed = 0.0  # 이 장면이 영상 전체에서 시작하는 시각
    for i, sc in enumerate(spec["scenes"]):
        if i in drawn:
            clips[f"art{i}"] = ROOT / "art" / stem / f"{i}.mp4"
        item = {"id": f"art{i}"} if i in drawn else cands[i][chosen[i]]
        vid, still = item["id"], bool(item.get("photo"))
        if vid not in clips and still:
            clips[vid] = work / f"photo_{vid}.jpg"
            clips[vid].write_bytes(requests.get(media.pixabay_by_id(vid), headers=media.UA, timeout=180).content)
        if vid not in clips:
            v = api(id=vid)[0]["videos"]
            url = next(v[k]["url"] for k in ("large", "medium", "small") if v.get(k, {}).get("url"))
            clips[vid] = work / f"clip_{vid}.mp4"
            clips[vid].write_bytes(requests.get(url, headers=media.UA, timeout=180).content)
        wav = wavdir / f"{i:02d}.wav"
        lead = 0.0 if i == 0 else 0.08
        dur = seconds(wav) + lead + 0.18
        lines = sc["show"]
        total = sum(len(x) for x in lines)
        src = ["-loop", "1", "-framerate", str(FPS)] if still else ["-stream_loop", "-1"]
        cmd = [ff, "-y", "-loglevel", "error", *src, "-i", str(clips[vid]), "-i", str(work / "label.png")]
        t, spans = 0.0, []
        for k, line in enumerate(lines):  # 글자 수에 비례해 말과 맞춰 한 줄씩 쌓는다
            png = work / f"cap_{i}_{k}.png"
            caption_png(line, k == len(lines) - 1, png)
            cmd += ["-i", str(png)]
            spans.append(t)
            t += dur * 0.85 * len(line) / total
        ad_left = AD_SECONDS - elapsed if has_ad else 0.0
        if ad_left > 0:
            cmd += ["-i", str(work / "ad.png")]
        arrow = bool(sc.get("cta_arrow"))
        if arrow:
            arrow_png(work / "arrow.png")
            cmd += ["-i", str(work / "arrow.png")]
        cmd += ["-i", str(wav)]
        audio_in = len(lines) + 2 + (1 if ad_left > 0 else 0) + (1 if arrow else 0)
        top = 1180 - 90 * len(lines)
        # 영상: 화면 꽉 채우고 천천히 다가가기 + 살짝 어둡게
        zoom = 0.16 if still else 0.03 if i in drawn else 0.07  # 사진은 더 크게 움직인다
        tone = "" if i in drawn else "eq=brightness=-0.03:saturation=1.08,"  # 그림은 색을 그대로
        base = f"[0:v]fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
        if i in fitted:
            base = (f"[0:v]fps={FPS},split[b0][f0];[b0]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
                    f"boxblur=28:4[b1];[f0]scale={W}:-2[f1];[b1][f1]overlay=0:180,")
        fc = (base + f"scale=w='{W}*(1+{zoom}*t/{dur:.2f})':h=-2:eval=frame,crop={W}:{H},{tone}setsar=1[v0];"
              f"[v0][1:v]overlay=0:0[v1]")
        last = "v1"
        for k in range(len(lines)):
            s = 0.0 if i == 0 else spans[k]  # 첫 화면은 질문 전체가 바로 보인다
            slide = "0" if i == 0 else f"70*pow(max(0\\,1-(t-{s:.2f})/0.22)\\,3)"
            fc += f";[{last}][{k + 2}:v]overlay=0:'{top + k * 190}+{slide}':enable='gte(t\\,{s:.2f})'[c{k}]"
            last = f"c{k}"
        if ad_left > 0:
            fc += f";[{last}][{len(lines) + 2}:v]overlay=0:0:enable='lt(t\\,{ad_left:.2f})'[ad]"
            last = "ad"
        if arrow:  # 화살표가 댓글 버튼 쪽으로 콕콕 움직인다
            fc += f";[{last}][{audio_in - 1}:v]overlay=x='22*sin(2*PI*2.2*t)':y=0[ar]"
            last = "ar"
        fc += f";[{audio_in}:a]adelay={int(lead * 1000)}:all=1,apad,aresample=44100[a]"
        part = work / f"part_{i}.mp4"
        cmd += ["-filter_complex", fc, "-map", f"[{last}]", "-map", "[a]", "-t", f"{dur:.2f}", "-r", str(FPS),
                "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-ar", "44100", "-ac", "2", str(part)]
        print(f"장면 {i}: {dur:.2f}초 만드는 중", flush=True)
        subprocess.run(cmd, check=True, timeout=420)
        parts.append(part)
        elapsed += dur
    lst = work / "list.txt"
    lst.write_text("".join(f"file '{p.name}'\n" for p in parts), encoding="utf-8")
    joined = work / "joined.mp4"
    subprocess.run([ff, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(joined)], check=True)
    out = ROOT / "docs" / "reels" / f"{stem}.mp4" if final else ROOT / "docs" / "preview" / f"voice_{stem}.mp4"
    out.parent.mkdir(parents=True, exist_ok=True)
    import publish_reel
    data = publish_reel.load()
    track = media.pick_track(data["music"].get("last"))
    if track:  # 음악은 목소리 아래에 작게
        subprocess.run([ff, "-y", "-loglevel", "error", "-i", str(joined), "-stream_loop", "-1", "-i", str(ROOT / "music" / track["file"]),
                        "-filter_complex", "[1:a]volume=0.14[m];[0:a][m]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
                        "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-ar", "44100", "-b:a", "160k",
                        "-movflags", "+faststart", "-shortest", str(out)], check=True)
    else:
        out.write_bytes(joined.read_bytes())
    # 확인표: 장면마다 처음·끝 화면
    shots = []
    start = 0.0
    for p in parts:
        probe = subprocess.run([ff, "-i", str(p)], capture_output=True, text=True).stderr
        h, m, s = probe.split("Duration: ")[1].split(",")[0].split(":")
        length = int(h) * 3600 + int(m) * 60 + float(s)
        for at in (start + 0.05, start + length - 0.15):
            raw = subprocess.run([ff, "-loglevel", "error", "-ss", f"{at:.2f}", "-i", str(out), "-frames:v", "1",
                                  "-f", "image2pipe", "-c:v", "png", "-"], capture_output=True, check=True).stdout
            shots.append(Image.open(io.BytesIO(raw)).convert("RGB").resize((270, 480)))
        start += length
    sheet = Image.new("RGB", (270 * len(parts), 960), "white")
    for n, im in enumerate(shots):
        sheet.paste(im, ((n // 2) * 270, (n % 2) * 480))
    sheet.save(ROOT / "review" / "voice" / f"{stem}_sheet.jpg", quality=85)
    if final:  # 발행 대기 목록에 올림. 승인(--approve) 전에는 발행되지 않는다
        data["prepared"][stem] = {"date": publish_reel.today(), "sha": publish_reel.sha(out), "voice": True,
                                  "music": track["file"] if track else "음악 없음", "photos": [], "queries": []}
        data["approved"].pop(stem, None)
        publish_reel.save(data)
    print(f"{out} ({start:.1f}초)")


if __name__ == "__main__":
    mode, stem = sys.argv[1], sys.argv[2]
    if mode == "candidates":
        candidates(stem)
    else:
        render(stem, sys.argv[3], Path(sys.argv[4]), final="final" in sys.argv[5:])
