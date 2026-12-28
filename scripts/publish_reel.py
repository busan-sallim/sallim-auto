"""릴스 (화 오전 10:30 · 목 낮 12:30 · 일 밤 21:30 무렵, 주 3회)

고정 규칙
  - 영상의 사진은 그 장의 글 내용과 맞아야 한다 → 발행 전날 밤 클로드가 영상을 직접 보고 승인한 것만 발행
  - 음악은 music/tracks.json 의 use=true 곡(1번·2번)을 번갈아 쓴다

흐름
  1) 준비(--prepare): 발행 전날 밤 클로드가 reel_prepare.txt 에 원고 이름을 적어 올리면,
     깃허브가 사진(픽사베이)·음악을 넣어 docs/reels/<원고>.mp4 를 만든다 (아직 발행 안 함)
  2) 확인(--sheet → 눈으로 확인 → --approve): 클로드가 장면별 사진+글을 한 장으로 모은 그림을 열어 보고,
     사진과 글이 맞으면 승인 도장. 영상 파일 지문(sha)과 묶여서, 다시 만들면 다시 승인해야 한다
  3) 발행(--publish): 저녁 예약 실행이 승인된 영상만 인스타 릴스·스레드에 올린다 (하루 한 번)

고르는 기준(--pick): ① 릴스 전용 원고(reels_content/, 신기한 살림템 등 카드뉴스와 다른 소재)를 번호 순서대로
                     ② 없으면 카드뉴스로 나간 지 3일 이상 + 아직 릴스로 안 만든 원고 중 저장·공유 점수 높은 것
토큰은 깃허브 비밀 보관함에서만: IG_TOKEN, THREADS_TOKEN, PIXABAY_KEY
"""
import argparse
import datetime
import hashlib
import json
import os
import sys
import time
from pathlib import Path
from zoneinfo import ZoneInfo

import requests

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check import problems  # noqa: E402
import media  # noqa: E402
import publish as P  # noqa: E402  (인스타·스레드 공통 함수)

ROOT = Path(__file__).resolve().parent.parent
REELS_LOG = ROOT / "reels.json"
REEL_DIR = ROOT / "reels_content"   # 릴스 전용 원고 (카드뉴스로는 안 나감)


def post_file(stem: str) -> Path:
    f = REEL_DIR / f"{stem}.json"
    return f if f.exists() else ROOT / "content" / f"{stem}.json"


def reel_only(stem: str) -> bool:
    return (REEL_DIR / f"{stem}.json").exists()


def today() -> str:
    return datetime.datetime.now(ZoneInfo("Asia/Seoul")).strftime("%Y-%m-%d")


def load() -> dict:
    d = json.loads(REELS_LOG.read_text(encoding="utf-8")) if REELS_LOG.exists() else {}
    for k in ("posts", "music", "prepared", "approved"):
        d.setdefault(k, {})
    return d


def save(d: dict):
    REELS_LOG.write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")


# 2026-11-30 클로드 운영 결정(사용자 위임): 릴스 하루 1개 → 2개. 두 번째는 첫 번째보다 5시간 뒤부터.
#   근거: 릴스 도달 글당 약 110명 = 카드(약 9명)의 12배, 6주째 글당 도달은 그대로라 '올리는 수'가 팔로워 유입을 정함
# 2026-12-21 클로드 운영 결정: 하루 2개 → 1개. 공식 통계로 7일 도달 1,088명 중 1,073명이 팔로워 아닌 사람인데
#   프로필 방문 1번·팔로우 0, 3초 안에 넘김 약 82% → 막힌 곳은 '올리는 수'가 아니라 첫 3초. 준비 시간을 직접 그린 그림 릴스에 쓴다
# 2026-12-28 클로드 운영 결정: 다시 하루 2개. 그림 릴스로 3초 이탈 82→71%, 평균 시청 3.0→4.4초로 올랐는데
#   글당 도달은 9주째 90~110명 천장 → 품질이 오른 지금은 '올리는 수'가 비팔로워 도달·프로필 방문을 늘리는 길.
#   단, 두 번째는 승인 영상이 2개 이상 남아 있을 때만(다음 날 몫 1개는 꼭 남김 → 대기 0개로 실패 메일 안 남)
PER_DAY, GAP_HOURS = 2, 5


def ready_count() -> int:
    d = load()
    return sum(1 for k in d["approved"] if not d["posts"].get(k, {}).get("instagram"))


def made_today() -> bool:
    """True = 지금은 올리지 않음 (오늘 몫을 다 올렸거나, 직전 릴스와 간격이 짧음)"""
    todays = [r for r in load()["posts"].values() if r.get("date") == today() and (r.get("instagram") or r.get("threads"))]
    if len(todays) >= PER_DAY:
        return True
    if not todays:
        return False
    if ready_count() < 2:  # 두 번째를 올리면 내일 몫이 없음 → 오늘은 1개로 끝
        return True
    last = max((r.get("at") or 0) for r in todays)
    if not last:  # 시각 기록이 없던 예전 기록: 저녁 6시 이후에만 두 번째를 올림
        return datetime.datetime.now(ZoneInfo("Asia/Seoul")).hour < 18
    return time.time() - last < GAP_HOURS * 3600


def score(stem: str) -> float:
    f = ROOT / "stats" / "posts.json"
    if not f.exists():
        return 0.0
    p = json.loads(f.read_text(encoding="utf-8")).get(stem, {})
    ig = p.get("instagram", {})
    reach = ig.get("reach") or 0
    good = (ig.get("saved") or 0) + (ig.get("shares") or 0)
    th = p.get("threads", {})
    # 인스타 점수 + 스레드 반응(조회 대비 좋아요·공유)을 조금 섞는다
    s = good / reach if reach else 0
    tv = th.get("views") or 0
    s += 0.3 * (((th.get("likes") or 0) + (th.get("shares") or 0) + (th.get("reposts") or 0)) / tv if tv else 0)
    return s


def pick() -> str:
    log = P.load_log()
    done = load()["posts"]
    # ① 릴스 전용 원고: 1차 검수 통과 + 아직 안 올린 것, 번호 순서
    for f in sorted(REEL_DIR.glob("*.json")) if REEL_DIR.exists() else []:
        if done.get(f.stem, {}).get("instagram") or f.stem in load()["approved"]:
            continue
        if (ROOT / "voice" / f"{f.stem}.json").exists():  # 음성 릴스는 voice_preview.txt 흐름으로 만든다
            continue
        if not problems(json.loads(f.read_text(encoding="utf-8")), need_final=False):
            return f.stem
    cut = (datetime.datetime.now(ZoneInfo("Asia/Seoul")) - datetime.timedelta(days=3)).strftime("%Y-%m-%d")
    cands = []
    for stem, rec in log.items():
        if not (rec.get("instagram") and rec.get("date", "9999") <= cut):
            continue
        if done.get(stem, {}).get("instagram") or stem in load()["approved"]:
            continue
        f = post_file(stem)
        if not f.exists() or problems(json.loads(f.read_text(encoding="utf-8"))):
            continue
        cands.append((-score(stem), rec["date"], stem))
    return sorted(cands)[0][2] if cands else ""


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:16]


def render(stem: str, preview: bool = False) -> Path:
    import reel
    post = json.loads((post_file(stem)).read_text(encoding="utf-8"))
    n = len(post["slides"]) + 1
    picks = os.environ.get("REEL_PICKS", "").strip()
    if picks:
        pics = media.photos_by_pick(stem, parse_picks(stem, picks, n))
    else:
        pics = media.photos(post, stem, n)
    d = load()
    track = media.pick_track(d["music"].get("last"))
    want = os.environ.get("REEL_TRACK", "").strip()  # 미리보기에서 곡 번호를 고를 때
    if want:
        for t in json.loads((ROOT / "music" / "tracks.json").read_text(encoding="utf-8")):
            if str(t.get("no")) == want and (ROOT / "music" / t["file"]).exists():
                track = t
    out = ROOT / "docs" / ("preview" if preview else "reels") / f"{stem}.mp4"
    tpath = ROOT / "music" / track["file"] if track else None
    reel.render(post_file(stem), out, fps=60, photos=pics,
                track=tpath, track_start=float(track.get("start", 0)) if track else 0.0)
    info = {"date": today(), "sha": sha(out), "music": track["file"] if track else "직접 만든 배경음",
            "photos": [str(x.relative_to(ROOT)) if x else None for x in pics], "queries": post.get("photos", [])}
    if not preview:
        d["prepared"][stem] = info
        d["approved"].pop(stem, None)  # 다시 만들었으면 다시 승인 받아야 함
        save(d)
    print(f"영상 완성: {out} / 사진 {len(pics)}장 / 음악 {info['music']}")
    return out


def parse_picks(stem: str, text: str, n: int) -> list:
    """'0=3,1=0,2=-,3=p' (장면=확인표 후보 번호, - 는 사진 없이, p 는 제품 사진) → 장면별 픽사베이 사진 번호"""
    cf = ROOT / "review" / f"{stem}_cands.json"
    cands = json.loads(cf.read_text(encoding="utf-8")) if cf.exists() else []
    picks = [None] * n
    for part in text.replace(" ", "").split(","):
        if "=" not in part:
            continue
        sc, k = part.split("=")
        sc = int(sc)
        if k in ("p", "P") and sc < n:  # 제품 사진 (product_photos/<원고>.jpg, 사용자가 올린 쿠팡 제품 사진)
            picks[sc] = f"product:{stem}"
        elif k[:1] in ("p", "P") and k[1:].isdigit() and sc < n:  # 제품 사진 여러 장: p1 → product_photos/<원고>_1.jpg
            picks[sc] = f"product:{stem}_{k[1:]}"
        elif k[:1] in ("v", "V") and sc < n:  # 업체 제공 제품 영상: v@시작초 → product_videos/<원고>.mp4
            picks[sc] = f"video:{stem}@{k.split('@')[1] if '@' in k else '0'}"
        elif k not in ("-", "") and sc < n:
            picks[sc] = cands[sc][int(k)]["id"]
    return picks


def candidates(stem: str) -> Path:
    """장면마다 후보 사진 8장을 모은 확인표 (클로드가 보고 글에 맞는 사진 번호를 고른다)"""
    import reel
    from PIL import Image, ImageDraw
    post = json.loads((post_file(stem)).read_text(encoding="utf-8"))
    queries = post.get("photos") or []
    labels = ["[훅] " + (post.get("hook") or post["title"])] + [f"[{k + 1}] {sl['head']} — {sl['body']}" for k, sl in enumerate(post["slides"])]
    n = len(labels)
    tw, th, lw = 230, 230, 340
    canvas = Image.new("RGB", (lw + 8 * tw, n * (th + 10)), "white")
    d = ImageDraw.Draw(canvas)
    f = reel.card_font("Medium", 19)
    fn = reel.card_font("Black", 34)
    allc = []
    for i in range(n):
        q = queries[i] if i < len(queries) else ""
        y = i * (th + 10)
        for j, ln in enumerate(reel.wrap(d, f"{labels[i]}  (검색: {q or '없음'})", f, lw - 16)[:9]):
            d.text((8, y + 6 + j * 25), ln, font=f, fill=(20, 20, 20))
        cs = media.pixabay_candidates(q, 8, hook=(i == 0)) if q else []
        allc.append([{"id": c["id"], "tags": c["tags"]} for c in cs])
        for k, c in enumerate(cs):
            try:
                im = Image.open(__import__("io").BytesIO(requests.get(c["thumb"], timeout=60).content)).convert("RGB")
                im = reel.cover(im, tw - 6, th - 6)
                x = lw + k * tw
                canvas.paste(im, (x + 3, y + 3))
                d.rectangle((x + 3, y + 3, x + 50, y + 48), fill=(232, 163, 61))
                d.text((x + 14, y + 3), str(k), font=fn, fill=(20, 20, 20))
            except Exception as e:
                print("후보 받기 실패:", type(e).__name__)
    (ROOT / "review").mkdir(exist_ok=True)
    (ROOT / "review" / f"{stem}_cands.json").write_text(json.dumps(allc, ensure_ascii=False, indent=1), encoding="utf-8")
    out = ROOT / "review" / f"{stem}_cands.jpg"
    canvas.save(out, quality=85)
    print(out)
    return out


def sheet(stem: str, out: Path | None = None) -> Path:
    """장면마다 화면 한 컷 + 그 장의 글을 한 장으로 모은 확인용 그림 (클로드가 눈으로 확인)"""
    import subprocess
    import reel
    from PIL import Image, ImageDraw
    post = json.loads((post_file(stem)).read_text(encoding="utf-8"))
    video = ROOT / "docs" / "reels" / f"{stem}.mp4"
    beat = reel.BEAT
    times = [reel.HOOK_BEATS * beat * 0.8]
    for k in range(len(post["slides"])):
        times.append(reel.HOOK_BEATS * beat + k * reel.SLIDE_BEATS * beat + reel.SLIDE_BEATS * beat * 0.7)
    labels = ["[훅] " + (post.get("hook") or post["title"])] + [f"[{k + 1}] {s['head']} — {s['body']}" for k, s in enumerate(post["slides"])]
    tw, th = 360, 640
    cols = 3
    rows = (len(times) + cols - 1) // cols
    canvas = Image.new("RGB", (cols * tw, rows * (th + 120)), "white")
    d = ImageDraw.Draw(canvas)
    f = reel.card_font("Medium", 18)
    tmp = ROOT / "out" / stem
    tmp.mkdir(parents=True, exist_ok=True)
    for i, t in enumerate(times):
        png = tmp / f"sheet_{i}.png"
        subprocess.run([reel.FFMPEG, "-y", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", str(video),
                        "-frames:v", "1", "-vf", f"scale={tw}:{th}", str(png)], check=True)
        x, y = (i % cols) * tw, (i // cols) * (th + 120)
        canvas.paste(Image.open(png), (x, y))
        lines = reel.wrap(d, labels[i], f, tw - 12)[:4]
        for j, ln in enumerate(lines):
            d.text((x + 6, y + th + 6 + j * 26), ln, font=f, fill=(20, 20, 20))
    out = out or (tmp / "reel_sheet.jpg")
    canvas.save(out, quality=88)
    print(out)
    return out


def approve(stem: str, memo: str):
    d = load()
    video = ROOT / "docs" / "reels" / f"{stem}.mp4"
    prep = d["prepared"].get(stem)
    if not prep or not video.exists() or prep["sha"] != sha(video):
        sys.exit("준비된 영상이 없거나 바뀌었어요. 다시 준비(--prepare)부터 해 주세요.")
    d["approved"][stem] = {"date": today(), "sha": prep["sha"], "by": "claude", "memo": memo}
    save(d)
    print("릴스 승인 도장 완료:", stem)


def next_approved() -> str:
    d = load()
    ready = [(v["date"], k) for k, v in d["approved"].items() if not d["posts"].get(k, {}).get("instagram")]
    # 2026-12-14: 검수에 걸리는 영상(예: 12/13 '링크 필수' 규칙 전에 승인된 링크 없는 릴스)이 맨 앞에 있으면
    # 매시간 그 영상만 골라 실패하고 뒤의 멀쩡한 영상까지 막혔음 → 검수를 통과하는 것 중 가장 오래된 것
    for _, k in sorted(ready):
        f = post_file(k)
        if f.exists() and not problems(json.loads(f.read_text(encoding="utf-8"))):
            return k
    return ""


def video_url(stem: str) -> str:
    owner, repo = os.environ["GITHUB_REPOSITORY"].split("/")
    return f"https://{owner}.github.io/{repo}/reels/{stem}.mp4"


def wait_public(url: str):
    for _ in range(60):  # 깃허브 페이지에 반영될 때까지 최대 10분
        r = requests.head(url, timeout=20, allow_redirects=True)
        if r.status_code == 200 and "video" in r.headers.get("content-type", ""):
            return
        time.sleep(10)
    raise RuntimeError(f"영상 주소가 아직 열리지 않아요: {url}")


def caption(post: dict, threads: bool, only_reel: bool = False, voice: bool = False) -> str:
    tail = "저장해 두고 살림할 때 꺼내 보세요 🧺" if only_reel else "카드뉴스 전체는 프로필에서 저장해 두세요 🧺"
    if voice:  # 합성 음성 표시 (음성 모델 사용 조건)
        tail += "\n🔊 AI 합성 음성을 사용했어요"
    base = P.build_text({**post, "caption": post["caption"].strip() + "\n\n" + tail}, threads)
    src = media.photo_source()
    credit = f"\n\n사진: {src}" if src else ""
    limit = 500 if threads else 2200
    return (base + credit)[:limit]


def cover_ms() -> int:
    """릴스 표지 = 훅 장면(사진 + 큰 문구)이 다 나타난 순간. 클로드가 확인표(--sheet)에서 본 첫 컷과 같은 시점"""
    import reel
    return int(reel.HOOK_BEATS * reel.BEAT * 0.8 * 1000)


def post_ig_reel(url: str, text: str) -> str:
    tok = os.environ["IG_TOKEN"]
    me = P.call("GET", f"{P.IG_API}/me", params={"fields": "user_id", "access_token": tok})
    c = P.call("POST", f"{P.IG_API}/{me['user_id']}/media", data={
        "media_type": "REELS", "video_url": url, "caption": text, "share_to_feed": "true",
        "thumb_offset": str(cover_ms()),  # 표지를 첫 화면(단색)이 아니라 훅 장면으로
        "access_token": tok})
    for _ in range(60):  # 영상 처리 최대 10분
        st = P.call("GET", f"{P.IG_API}/{c['id']}", params={"fields": "status_code,status", "access_token": tok})
        if st.get("status_code") == "FINISHED":
            break
        if st.get("status_code") in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"인스타 영상 처리 실패: {st}")
        time.sleep(10)
    else:
        raise RuntimeError("인스타 영상 처리가 너무 오래 걸려요")
    return P.call("POST", f"{P.IG_API}/{me['user_id']}/media_publish",
                  data={"creation_id": c["id"], "access_token": tok})["id"]


def post_threads_video(url: str, text: str) -> str:
    tok = os.environ["THREADS_TOKEN"]
    c = P.call("POST", f"{P.TH_API}/me/threads", data={
        "media_type": "VIDEO", "video_url": url, "text": text, "access_token": tok})
    for _ in range(60):
        st = P.call("GET", f"{P.TH_API}/{c['id']}", params={"fields": "status,error_message", "access_token": tok})
        if st.get("status") == "FINISHED":
            break
        if st.get("status") in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"스레드 영상 처리 실패: {st}")
        time.sleep(10)
    else:
        raise RuntimeError("스레드 영상 처리가 너무 오래 걸려요")
    return P.call("POST", f"{P.TH_API}/me/threads_publish",
                  data={"creation_id": c["id"], "access_token": tok})["id"]


def publish(stem: str):
    post = json.loads((post_file(stem)).read_text(encoding="utf-8"))
    probs = problems(post)
    if probs:
        sys.exit(f"검수에 걸려 릴스를 올리지 않아요: {probs}")
    d = load()
    video = ROOT / "docs" / "reels" / f"{stem}.mp4"
    ok = d["approved"].get(stem)
    if not ok or not video.exists() or ok["sha"] != sha(video):
        sys.exit(f"클로드 승인(사진·글 일치 확인)이 없는 영상이라 올리지 않아요: {stem}")
    url = video_url(stem)
    wait_public(url)
    rec = d["posts"].setdefault(stem, {})
    voice = bool(d["prepared"].get(stem, {}).get("voice"))
    errors = []
    if not rec.get("instagram"):
        try:
            rec["instagram"] = post_ig_reel(url, caption(post, False, reel_only(stem), voice))
            print("인스타 릴스 발행 완료")
        except Exception as e:
            errors.append(f"인스타 릴스 실패: {e}")
    if not rec.get("threads"):
        try:
            rec["threads"] = post_threads_video(url, caption(post, True, reel_only(stem), voice))
            print("스레드 영상 발행 완료")
        except Exception as e:
            errors.append(f"스레드 영상 실패: {e}")
    rec["date"] = today()
    rec["at"] = int(time.time())
    rec["music"] = d["prepared"].get(stem, {}).get("music")
    if rec.get("instagram") or rec.get("threads"):
        d["music"]["last"] = rec["music"]
    save(d)
    if errors:
        print("\n".join(errors))
        sys.exit(1)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--pick", action="store_true", help="다음에 준비할 원고")
    ap.add_argument("--next-approved", action="store_true", help="발행할 (승인된) 원고")
    ap.add_argument("--made-today", action="store_true")
    ap.add_argument("--prepare", help="영상 만들기 (docs/reels)")
    ap.add_argument("--render", help="미리보기 영상 만들기 (--preview 와 함께)")
    ap.add_argument("--preview", action="store_true")
    ap.add_argument("--sheet", help="확인용 장면 모음 그림 만들기")
    ap.add_argument("--candidates", help="장면별 후보 사진 확인표 만들기 (review/)")
    ap.add_argument("--approve", nargs=2, metavar=("원고", "메모"))
    ap.add_argument("--publish")
    a = ap.parse_args()
    if a.made_today:
        sys.exit(0 if made_today() else 1)
    if a.pick:
        print(pick())
    elif a.next_approved:
        print(next_approved())
    elif a.prepare:
        render(a.prepare, preview=False)
    elif a.render:
        render(a.render, preview=a.preview)
    elif a.sheet:
        sheet(a.sheet)
    elif a.candidates:
        candidates(a.candidates)
    elif a.approve:
        approve(*a.approve)
    elif a.publish:
        publish(a.publish)
