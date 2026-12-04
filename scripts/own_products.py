"""내 쿠팡 상품 → 인스타·스레드 원고 대기열

products/own_products.csv 에 쿠팡 자동등록 상품을 한 줄씩 쌓아 두면
클로드가 '대기' 상품 중 살림·생활템만 골라 카드뉴스·스레드·릴스 원고를 쓴다.

칸: 등록일, 상품명, 쿠팡주소, 사진주소, 분류, 상태(대기/완료/제외), 메모
  - 쿠팡주소: 내 상품 페이지(https://www.coupang.com/vp/products/…) 또는 파트너스 링크
  - 상태: 새 상품은 '대기'. 원고를 만들면 '완료', 살림 계정과 안 맞으면 '제외'(메모에 이유)

원고 규칙 (CLAUDE.md '내 쿠팡 상품' 참고)
  - 원고에 "seller": "own" 을 꼭 넣는다 → 광고 문구가 '직접 판매 상품'으로 바뀐다
  - 써 본 것처럼 쓰지 않는다(직접 써 보지 않았다면), 효능 과장 금지

사용:
  python scripts/own_products.py            대기 상품 보기
  python scripts/own_products.py --add "상품명" "쿠팡주소" ["사진주소"] ["분류"]
  python scripts/own_products.py --done 줄번호 "메모"
  python scripts/own_products.py --skip 줄번호 "제외 이유"
"""
import csv
import datetime as dt
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CSV = ROOT / "products" / "own_products.csv"
FIELDS = ["등록일", "상품명", "쿠팡주소", "사진주소", "분류", "상태", "메모"]


def load() -> list[dict]:
    with CSV.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def save(rows: list[dict]) -> None:
    with CSV.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS)
        w.writeheader()
        w.writerows(rows)


def main(argv: list[str]) -> None:
    rows = load()
    if not argv:
        waiting = [(i, r) for i, r in enumerate(rows, 1) if r["상태"].strip() in ("", "대기")]
        if not waiting:
            print("대기 중인 내 상품이 없어요.")
        for i, r in waiting:
            print(f"{i}. [{r['등록일']}] {r['상품명']} ({r['분류'] or '분류 없음'})\n   {r['쿠팡주소']}  사진: {r['사진주소'] or '없음'}")
        return
    cmd = argv[0]
    if cmd == "--add":
        name, link = argv[1], argv[2]
        if not link.startswith("https://") or "coupang.com" not in link:
            sys.exit("쿠팡 주소가 아니에요: " + link)
        if any(r["쿠팡주소"] == link for r in rows):
            sys.exit("이미 들어 있는 상품이에요.")
        rows.append({"등록일": dt.date.today().isoformat(), "상품명": name, "쿠팡주소": link,
                     "사진주소": argv[3] if len(argv) > 3 else "", "분류": argv[4] if len(argv) > 4 else "",
                     "상태": "대기", "메모": ""})
    elif cmd in ("--done", "--skip"):
        r = rows[int(argv[1]) - 1]
        r["상태"] = "완료" if cmd == "--done" else "제외"
        r["메모"] = argv[2] if len(argv) > 2 else r["메모"]
    else:
        sys.exit(__doc__)
    save(rows)
    print("저장했어요.")


if __name__ == "__main__":
    main(sys.argv[1:])
