"""링크 모음 페이지의 제품 번호 (2026-12-07)

잘 되는 살림 계정들이 '프로필 링크 ○번'처럼 번호로 안내하는 방식을 따라 함.
번호 = content/ → reels_content/ 파일 이름 순서로 쿠팡 링크가 처음 나온 순서 (1부터).
2026-12-08: 예전 원고(앞 번호 파일)에 링크를 새로 넣으면 뒤 번호가 밀려
이미 올라간 캡션의 '○번'이 틀어지는 문제 → 한 번 붙은 번호는 docs/link_numbers.json 에 고정하고,
새 링크만 그 뒤 번호를 받는다. (발행 때 파일을 갱신해 커밋)
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


SAVED = ROOT / "docs" / "link_numbers.json"


def table(save: bool = False) -> dict:
    nums = {}
    if SAVED.exists():
        nums = {k: int(v) for k, v in json.loads(SAVED.read_text(encoding="utf-8")).items()}
    nxt = max(nums.values(), default=0) + 1
    for folder in ("content", "reels_content"):
        for f in sorted((ROOT / folder).glob("*.json")):
            try:
                link = json.loads(f.read_text(encoding="utf-8")).get("link")
            except Exception:
                continue
            if link and link not in nums:
                nums[link] = nxt
                nxt += 1
    if save:
        SAVED.write_text(json.dumps(nums, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return nums


def number(link: str):
    return table().get(link)
