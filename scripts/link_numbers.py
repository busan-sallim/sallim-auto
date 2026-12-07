"""링크 모음 페이지의 제품 번호 (2026-12-07)

잘 되는 살림 계정들이 '프로필 링크 ○번'처럼 번호로 안내하는 방식을 따라 함.
번호 = content/ → reels_content/ 파일 이름 순서로 쿠팡 링크가 처음 나온 순서 (1부터).
새 원고는 늘 더 큰 번호 파일이라 이미 붙은 번호는 바뀌지 않는다.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def table() -> dict:
    nums = {}
    for folder in ("content", "reels_content"):
        for f in sorted((ROOT / folder).glob("*.json")):
            try:
                link = json.loads(f.read_text(encoding="utf-8")).get("link")
            except Exception:
                continue
            if link and link not in nums:
                nums[link] = len(nums) + 1
    return nums


def number(link: str):
    return table().get(link)
