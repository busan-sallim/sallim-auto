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


def replace_comments(stem: str):
    """풀이 댓글 교체: 예전 댓글을 지우고 comment_v2 / threads_replies_v2 로 새로 단다 (다시 실행해도 중복 없음)"""
    f = ROOT / "special" / f"{stem}.json"
    d = json.loads(f.read_text(encoding="utf-8"))
    done = d["posted"]
    bad = [w for w in IDENTITY_WORDS if w in d["comment_v2"] + "".join(d["threads_replies_v2"])]
    if bad:
        sys.exit(f"신원 단어가 있어 올리지 않아요 ({len(bad)}개)")
    tok, th = os.environ["IG_TOKEN"], os.environ["THREADS_TOKEN"]
    errors = []
    # 인스타: 새 댓글 먼저 달고 예전 것 삭제
    if not done.get("ig_comment_v2"):
        try:
            done["ig_comment_v2"] = P.call("POST", f"{P.IG_API}/{done['instagram']}/comments",
                                           data={"message": d["comment_v2"], "access_token": tok})["id"]
            print("인스타 새 풀이 댓글 완료")
        except Exception as e:
            errors.append(f"인스타 새 댓글 실패: {e}")
    if done.get("ig_comment_v2") and done.get("ig_comment") and not done.get("ig_comment_deleted"):
        try:
            P.call("DELETE", f"{P.IG_API}/{done['ig_comment']}", params={"access_token": tok})
            done["ig_comment_deleted"] = True
            print("인스타 예전 댓글 삭제 완료")
        except Exception as e:
            errors.append(f"인스타 예전 댓글 삭제 실패: {e}")
    # 스레드: 카드별 답글을 이어서 달기
    reps = done.setdefault("threads_replies_v2", [])
    parent = reps[-1] if reps else done["threads"]
    for text in d["threads_replies_v2"][len(reps):]:
        try:
            time.sleep(3)
            parent = post_reply(parent, text, th)
            reps.append(parent)
            print(f"스레드 새 답글 {len(reps)} 완료")
        except Exception as e:
            errors.append(f"스레드 새 답글 실패: {e}")
            break
    if len(reps) == len(d["threads_replies_v2"]) and done.get("threads_reply") and not done.get("threads_reply_removed"):
        try:
            P.call("DELETE", f"{P.TH_API}/{done['threads_reply']}", params={"access_token": th})
            done["threads_reply_removed"] = "deleted"
            print("스레드 예전 답글 삭제 완료")
        except Exception as e:
            print(f"스레드 삭제 권한 없음 → 숨기기로 대신: {e}")
            try:
                P.call("POST", f"{P.TH_API}/{done['threads_reply']}/manage_reply",
                       data={"hide": "true", "access_token": th})
                done["threads_reply_removed"] = "hidden"
                print("스레드 예전 답글 숨김 완료")
            except Exception as e2:
                errors.append(f"스레드 예전 답글 정리 실패: {e2}")
    f.write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")
    if errors:
        print("\n".join(errors))
        sys.exit(1)


if __name__ == "__main__" and (len(sys.argv) < 3 or sys.argv[2] != "replace_ig"):
    if len(sys.argv) > 2 and sys.argv[2] == "replace":
        replace_comments(sys.argv[1])
    else:
        main(sys.argv[1])


def replace_ig(stem: str, new_key: str, old_id_key: str):
    """인스타 풀이 댓글만 교체: 새 댓글(d[new_key]) 달고 예전 댓글(posted[old_id_key]) 삭제. 다시 실행해도 중복 없음"""
    f = ROOT / "special" / f"{stem}.json"
    d = json.loads(f.read_text(encoding="utf-8"))
    done, tok = d["posted"], os.environ["IG_TOKEN"]
    if [w for w in IDENTITY_WORDS if w in d[new_key]]:
        sys.exit("신원 단어가 있어 올리지 않아요")
    id_key = f"ig_{new_key}"
    if not done.get(id_key):
        done[id_key] = P.call("POST", f"{P.IG_API}/{done['instagram']}/comments",
                              data={"message": d[new_key], "access_token": tok})["id"]
        print("인스타 새 풀이 댓글 완료")
        f.write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")
    del_key = f"{old_id_key}_deleted"
    if done.get(old_id_key) and not done.get(del_key):
        P.call("DELETE", f"{P.IG_API}/{done[old_id_key]}", params={"access_token": tok})
        done[del_key] = True
        print("인스타 예전 댓글 삭제 완료")
    f.write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__" and len(sys.argv) > 2 and sys.argv[2] == "replace_ig":
    replace_ig(sys.argv[1], sys.argv[3], sys.argv[4])
