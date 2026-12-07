"""인스타에 카드뉴스 올리기 (2026-11-06부터 스레드는 따로: scripts/publish_threads.py)

순서: 아직 안 올린 원고 1개 고르기 → (이미지는 워크플로가 미리 만들어 깃허브에 올려 둠)
      → 인스타 캐러셀 발행 → published.json 에 기록
      → 같은 카드의 스레드 글은 밤 9시 무렵 publish_threads.py 가 스레드용 글로 따로 올린다

토큰은 깃허브 '비밀 보관함(Secrets)'에서 환경변수로만 받는다. 코드·파일에 절대 적지 않는다.
  IG_TOKEN       인스타 토큰
  THREADS_TOKEN  스레드 토큰
"""
import argparse
import datetime
from zoneinfo import ZoneInfo
import json
import os
import sys
import time
from pathlib import Path

import requests

from check import problems

ROOT = Path(__file__).resolve().parent.parent
LOG = ROOT / "published.json"
IG_API = "https://graph.instagram.com/v23.0"
TH_API = "https://graph.threads.net/v1.0"
DISCLOSURE = "이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다."
OWN_DISCLOSURE = "이 게시물은 게시자가 직접 판매하는 상품을 소개하는 광고입니다."


# ---------- 기록 ----------

def disclosure(post: dict) -> str:
    """내 쿠팡 상품(seller=own)이면 '직접 판매' 광고 문구, 아니면 쿠팡 파트너스 수수료 문구"""
    return OWN_DISCLOSURE if post.get("seller") == "own" else DISCLOSURE

def load_log() -> dict:
    if LOG.exists():
        return json.loads(LOG.read_text(encoding="utf-8"))
    return {}


def save_log(log: dict):
    LOG.write_text(json.dumps(log, ensure_ascii=False, indent=2), encoding="utf-8")


SKIPPED = ROOT / "skipped.txt"  # 검수에 걸려 건너뛴 원고 (워크플로가 보고 실패 메일을 보냄)


def today_kst() -> str:
    """발행 '몫' 날짜 (한국 시간). 새벽 0~5시는 전날 저녁 몫으로 친다
    (깃허브 예약이 몇 시간 늦어 자정을 넘겨도 다음 날 저녁 발행이 빠지지 않게)"""
    now = datetime.datetime.now(ZoneInfo("Asia/Seoul")) - datetime.timedelta(hours=5)
    return now.strftime("%Y-%m-%d")


def in_window() -> bool:
    """예약(대비용) 실행이 발행해도 되는 시간 (한국 시간).
    - 기본: 저녁 6시~자정
    - 어제 몫을 못 올렸으면(깃허브 예약이 몇 시간씩 늦어 빠진 날) 아침 7시부터 바로 올린다 (2026-11-10, 3일 연속 누락 사고)
    - 새벽 0~7시는 절대 안 올림 (2026-10-31 새벽 2시 발행 사고)"""
    now = datetime.datetime.now(ZoneInfo("Asia/Seoul"))
    if now.hour < 7:
        return False
    if now.hour >= 18:
        return True
    yday = (now - datetime.timedelta(days=1)).strftime("%Y-%m-%d")
    return not any(r.get("date") == yday and r.get("instagram") for r in load_log().values())


def published_today() -> bool:
    """오늘(한국 날짜) 인스타에 이미 올린 카드뉴스가 있는지"""
    return any(r.get("date") == today_kst() and r.get("instagram")
               for r in load_log().values())


def next_post() -> Path | None:
    """content 폴더에서 파일 이름 순서대로, 인스타에 안 올라갔고 검수를 통과한 첫 원고.
    검수에 걸린 원고는 건너뛰고 skipped.txt 에 이유를 적는다."""
    log = load_log()
    skipped = []
    found = None
    for p in sorted((ROOT / "content").glob("*.json")):
        rec = log.get(p.stem, {})
        if rec.get("instagram"):
            continue
        probs = problems(json.loads(p.read_text(encoding="utf-8")))
        if probs:
            skipped.append(f"{p.stem}: " + " / ".join(probs))
            continue
        found = p
        break
    if skipped:
        SKIPPED.write_text("\n".join(skipped) + "\n", encoding="utf-8")
        for s in skipped:
            print(f"::warning::검수에 걸려 건너뜀 — {s}", file=sys.stderr)
    return found


# ---------- 공통 ----------
def call(method, url, **kw):
    r = requests.request(method, url, timeout=60, **kw)
    try:
        data = r.json()
    except ValueError:
        data = {"raw": r.text[:300]}
    if r.status_code >= 400 or "error" in data:
        # 토큰이 로그에 찍히지 않도록 오류 내용만 보여 준다
        raise RuntimeError(f"{r.status_code} {json.dumps(data.get('error', data), ensure_ascii=False)}")
    return data


def image_urls(stem: str, count: int) -> list[str]:
    repo = os.environ["GITHUB_REPOSITORY"]  # 예: 아이디/sallim-auto (깃허브가 자동으로 넣어 줌)
    branch = os.environ.get("GITHUB_REF_NAME", "main")
    return [f"https://raw.githubusercontent.com/{repo}/{branch}/out/{stem}/{i}.jpg" for i in range(1, count + 1)]


def wait_public(urls: list[str]):
    """방금 올린 이미지가 인터넷에서 열리는지 확인 (최대 3분)"""
    for u in urls:
        for _ in range(36):
            r = requests.head(u, timeout=20)
            if r.status_code == 200:
                break
            time.sleep(5)
        else:
            raise RuntimeError(f"이미지가 아직 공개되지 않았어요: {u}")


def build_text(post: dict, for_threads: bool) -> str:
    parts = []
    if post.get("link"):
        # 공정위 지침: 수수료 문구는 '더보기' 전에 보이는 첫 줄에
        parts.append("[광고] " + disclosure(post))
    cap = post["caption"].strip()
    if not for_threads and not cap.startswith("["):
        # 2026-12-07: 잘 되는 살림 계정들은 캡션 첫 줄을 '[저장] …'으로 시작해 저장할 이유를 먼저 보여 줌
        cap = "[저장] " + cap
    parts.append(cap)
    if post.get("link"):
        # 스레드는 게시물 안 링크가 눌림 → 바로 넣기 / 인스타 캡션 링크는 안 눌림 → 스레드로 안내
        name = post.get("product") or "글에 나온 제품"
        if for_threads:
            parts.append(f"👉 {name} 보러 가기\n{post['link']}")
        else:
            # 2026-12-07: 프로필 링크(링크 모음 페이지)에 번호로 안내 — 잘 되는 살림 계정들의 '프로필 링크 ○번' 방식
            try:
                from link_numbers import number
                n = number(post["link"])
            except Exception:
                n = None
            where = f"프로필 링크 모음 {n}번" if n else "프로필 링크 모음"
            parts.append(f"👉 {name} 링크는 {where}에 있어요 (스레드 @busan_sallim 첫 댓글에도)")
    # 인스타 공식: '보내기(공유)'가 팔로워 아닌 사람에게 닿는 가장 강한 신호 → 보내기 안내 한 줄 (문장 돌려쓰기)
    sends = ["📤 이 살림 팁이 필요한 가족·친구에게 보내 주세요", "📤 같이 사는 사람에게 슬쩍 보내 두세요",
             "📤 살림 같이 하는 친구한테 공유해 주세요", "📤 필요한 분께 보내 주면 저장보다 오래 남아요"]
    parts.append(sends[sum(map(ord, post.get("title", ""))) % len(sends)])
    hashtags = [t.lstrip("#") for t in post.get("hashtags", [])]
    if post.get("link"):
        hashtags = ["광고"] + [t for t in hashtags if t != "광고"]  # #광고는 맨 앞
    post = {**post, "hashtags": hashtags}
    tags = " ".join("#" + t for t in hashtags)
    if tags and not for_threads:
        parts.append(tags)  # 인스타는 해시태그 여러 개 가능
    if for_threads and post.get("hashtags"):
        parts.append("#" + post["hashtags"][0].lstrip("#"))  # 스레드는 주제 태그 1개만 쓰임
    text = "\n\n".join(parts)
    return text[:500] if for_threads else text[:2200]  # 글자 수 제한


def wait_ready(check_url: str, token: str, field: str = "status_code"):
    for _ in range(30):
        d = call("GET", check_url, params={"fields": field, "access_token": token})
        st = d.get(field) or d.get("status")
        if st in ("FINISHED", "PUBLISHED"):
            return
        if st in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"미디어 처리 실패: {d}")
        time.sleep(5)
    raise RuntimeError("미디어 처리가 너무 오래 걸려요")


# ---------- 인스타 ----------
def post_instagram(urls: list[str], caption: str) -> str:
    tok = os.environ["IG_TOKEN"]
    me = call("GET", f"{IG_API}/me", params={"fields": "user_id,username", "access_token": tok})
    uid = me["user_id"]
    children = []
    for u in urls:
        c = call("POST", f"{IG_API}/{uid}/media",
                 data={"image_url": u, "is_carousel_item": "true", "access_token": tok})
        children.append(c["id"])
    for cid in children:
        wait_ready(f"{IG_API}/{cid}", tok)
    car = call("POST", f"{IG_API}/{uid}/media", data={
        "media_type": "CAROUSEL", "children": ",".join(children),
        "caption": caption, "access_token": tok})
    wait_ready(f"{IG_API}/{car['id']}", tok)
    pub = call("POST", f"{IG_API}/{uid}/media_publish",
               data={"creation_id": car["id"], "access_token": tok})
    return pub["id"]


# ---------- 스레드 ----------
def post_threads(urls: list[str], text: str) -> str:
    tok = os.environ["THREADS_TOKEN"]
    children = []
    for u in urls:
        c = call("POST", f"{TH_API}/me/threads", data={
            "media_type": "IMAGE", "image_url": u, "is_carousel_item": "true", "access_token": tok})
        children.append(c["id"])
    time.sleep(30)  # 스레드 공식 문서 권장: 만든 뒤 잠깐 기다렸다 올리기
    car = call("POST", f"{TH_API}/me/threads", data={
        "media_type": "CAROUSEL", "children": ",".join(children), "text": text, "access_token": tok})
    time.sleep(30)
    pub = call("POST", f"{TH_API}/me/threads_publish",
               data={"creation_id": car["id"], "access_token": tok})
    return pub["id"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true", help="실제로 올리지 않고 무엇을 올릴지만 보여 주기")
    ap.add_argument("--pick", action="store_true", help="다음에 올릴 원고 이름만 출력")
    ap.add_argument("--published-today", action="store_true", help="오늘 이미 발행했으면 0, 아니면 1로 끝내기")
    ap.add_argument("--in-window", action="store_true", help="저녁 발행 시간대(20~24시)면 0, 아니면 1")
    args = ap.parse_args()
    if args.in_window:
        sys.exit(0 if in_window() else 1)
    if args.published_today:
        sys.exit(0 if published_today() else 1)

    p = next_post()
    if args.pick:
        print(p.stem if p else "")
        return
    if not p:
        print("올릴 원고가 없어요. content 폴더에 새 원고를 넣어 주세요.")
        sys.exit(0)

    post = json.loads(p.read_text(encoding="utf-8"))
    count = len(post["slides"]) + 2
    ig_text = build_text(post, for_threads=False)
    th_text = build_text(post, for_threads=True)

    if args.dry_run:
        print(f"[미리보기] {p.stem} / 카드 {count}장")
        print("---- 인스타 글 ----\n" + ig_text)
        print("---- 스레드 글 ----\n" + th_text)
        return

    from check import warnings
    warns = warnings(post, p.stem, load_log())
    if warns:
        (ROOT / "warnings.txt").write_text(f"{p.stem}\n" + "\n".join(warns) + "\n", encoding="utf-8")

    urls = image_urls(p.stem, count)
    wait_public(urls)

    log = load_log()
    rec = log.setdefault(p.stem, {})
    errors = []
    if not rec.get("instagram"):
        try:
            rec["instagram"] = post_instagram(urls, ig_text)
            print("인스타 발행 완료")
        except Exception as e:  # 한쪽이 실패해도 다른 쪽은 올린다
            errors.append(f"인스타 실패: {e}")
    # 스레드는 따로 발행 (publish_threads.py, 밤 슬롯) — 여기서는 올리지 않는다
    if rec.get("instagram") and not rec.get("date"):
        rec["date"] = today_kst()
    save_log(log)
    if errors:
        print("\n".join(errors))
        sys.exit(1)  # 깃허브가 실패 알림 메일을 보내도록


if __name__ == "__main__":
    main()
