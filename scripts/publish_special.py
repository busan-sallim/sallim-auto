"""특별 영상 1회 발행 (예: 해달타로 홍보 릴스)
special/<이름>.json 의 영상을 인스타 릴스 + 스레드 영상으로 올리고,
인스타엔 풀이 댓글, 스레드엔 풀이 답글을 단다. 이미 올라간 곳은 건너뛴다(다시 실행해도 중복 없음).
고정(핀)은 API로 확인되지 않아 앱에서 따로 한다.
"""
import json, os, sys, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import publish as P
import publish_reel as R
from publish_threads import post_reply
from check import IDENTITY_WORDS

ROOT = Path(__file__).resolve().parent.parent
R.cover_ms = lambda: 1500  # 표지: 제목 + 카드 3장 뒷면이 다 보이는 순간 (numpy 없이)


def main(stem: str):
    f = ROOT / "special" / f"{stem}.json"
    d = json.loads(f.read_text(encoding="utf-8"))
    texts = d["caption"] + d["comment"] + d.get("threads_caption", "")
    bad = [w for w in IDENTITY_WORDS if w in texts]
    if bad:
        sys.exit(f"신원 단어가 있어 올리지 않아요 ({len(bad)}개)")
    owner, repo = os.environ["GITHUB_REPOSITORY"].split("/")
    url = f"https://{owner}.github.io/{repo}/{d['video'].removeprefix('docs/')}"
    R.wait_public(url)
    done = d.setdefault("posted", {})
    errors = []
    tok = os.environ["IG_TOKEN"]
    if not done.get("instagram"):
        try:
            done["instagram"] = R.post_ig_reel(url, d["caption"])
            print("인스타 릴스 발행 완료")
        except Exception as e:
            errors.append(f"인스타 릴스 실패: {e}")
    if done.get("instagram") and not done.get("ig_comment"):
        try:
            done["ig_comment"] = P.call("POST", f"{P.IG_API}/{done['instagram']}/comments",
                                        data={"message": d["comment"], "access_token": tok})["id"]
            print("인스타 풀이 댓글 완료")
        except Exception as e:
            errors.append(f"인스타 댓글 실패: {e}")
    th = os.environ["THREADS_TOKEN"]
    if not done.get("threads"):
        try:
            done["threads"] = R.post_threads_video(url, d.get("threads_caption") or d["caption"])
            print("스레드 영상 발행 완료")
        except Exception as e:
            errors.append(f"스레드 영상 실패: {e}")
    if done.get("threads") and not done.get("threads_reply"):
        try:
            time.sleep(5)
            done["threads_reply"] = post_reply(done["threads"], d["comment"], th)
            print("스레드 풀이 답글 완료")
        except Exception as e:
            errors.append(f"스레드 답글 실패: {e}")
    done["date"] = R.today()
    f.write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")
    if errors:
        print("\n".join(errors))
        sys.exit(1)


if __name__ == "__main__":
    main(sys.argv[1])
