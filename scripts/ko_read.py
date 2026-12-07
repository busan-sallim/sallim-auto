"""AI 목소리가 대사를 정확히 읽도록 글자를 '읽는 소리'대로 바꾼다 (2026-12-08 사용자 지시)

숫자(1분 → 일 분, 3개 → 세 개, 362종 → 삼백육십이 종), 기호(· ~ % ℃ 따옴표)를
한글로 풀어서 넘긴다. 합성기(Supertonic)가 아라비아 숫자를 '이번·입은'처럼 잘못 읽은 것 확인(12/8).
화면 자막(show)은 그대로 두고, 목소리(say)만 바꾼다.
"""
import re

DIGIT = "영일이삼사오육칠팔구"
NATIVE_1 = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"]
NATIVE_10 = ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"]
# 고유어 숫자로 읽는 단위 (한 개, 두 가지, 세 시간 …)
NATIVE_UNITS = ("개", "가지", "장", "시간", "살", "명", "마리", "번째", "잔", "벌", "켤레", "군데", "달", "송이", "알", "통", "봉지", "방울", "숟가락", "스푼", "컵", "배")


def sino(n: int) -> str:
    """한자어 숫자: 362 → 삼백육십이"""
    if n == 0:
        return "영"
    out = ""
    for big, name in ((10**8, "억"), (10**4, "만")):
        if n >= big:
            q, n = divmod(n, big)
            out += ("" if (q == 1 and name == "만") else sino(q)) + name
    for unit, name in ((1000, "천"), (100, "백"), (10, "십")):
        q, n = divmod(n, unit)
        if q:
            out += ("" if q == 1 else DIGIT[q]) + name
    if n:
        out += DIGIT[n]
    return out


def native(n: int) -> str:
    """고유어 숫자(1~99): 3 → 세, 20 → 스무, 25 → 스물다섯. 100 이상은 한자어"""
    if not 0 < n < 100:
        return sino(n)
    t, o = divmod(n, 10)
    if n == 20:
        return "스무"
    return NATIVE_10[t] + NATIVE_1[o]


UNIT_READ = {"ml": "밀리리터", "mL": "밀리리터", "L": "리터", "l": "리터", "kg": "킬로그램", "g": "그램",
             "cm": "센티미터", "mm": "밀리미터", "m": "미터", "W": "와트", "V": "볼트"}
NATIVE_PAIR = {(1, 2): "한두", (2, 3): "두세", (3, 4): "서너", (4, 5): "네다섯", (5, 6): "대여섯"}


def _range(m) -> str:
    a, b = int(m.group(1)), int(m.group(2))
    rest = m.string[m.end():]
    if a < 10 and b < 10:
        if any(rest.startswith(u) for u in NATIVE_UNITS):
            return NATIVE_PAIR.get((a, b), native(a) + native(b)) + " "
        return DIGIT[a] + DIGIT[b] + " "
    return f"{sino(a)}에서 {sino(b)} "


def _decimal(s: str) -> str:
    a, b = s.split(".")
    return sino(int(a)) + " 점 " + "".join(DIGIT[int(c)] for c in b)


def ko_say(text: str) -> str:
    t = text
    t = re.sub(r"[\"'“”‘’「」『』()\[\]]", "", t)
    t = t.replace("·", ", ").replace("ㆍ", ", ").replace("→", ", ").replace("&", " 그리고 ")
    t = re.sub(r"(\d+(?:\.\d+)?)\s*%", lambda m: m.group(1) + " 퍼센트", t)
    t = re.sub(r"(\d+(?:\.\d+)?)\s*(?:℃|°C|도씨)", lambda m: m.group(1) + " 도", t)
    t = re.sub(r"(\d+(?:\.\d+)?)\s*(ml|mL|L|l|kg|g|cm|mm|m|W|V)(?![A-Za-z])", lambda m: m.group(1) + " " + UNIT_READ[m.group(2)], t)
    t = re.sub(r"(\d+)\s*[~∼]\s*(\d+)\s*", _range, t)  # 1~2주 → 일이 주, 3~4개 → 서너 개
    # 목록 번호 '1번,' '2번!' 은 한자어(일 번)
    t = re.sub(r"(?:(?<=^)|(?<=[\s.!?,]))(\d+)번(?=\s*[,!.:)]|\s*$)", lambda m: sino(int(m.group(1))) + " 번", t)
    unit_re = "|".join(sorted(NATIVE_UNITS, key=len, reverse=True))
    t = re.sub(rf"(\d+)\s*({unit_re})", lambda m: native(int(m.group(1))) + " " + m.group(2), t)
    t = re.sub(r"(\d+)\s*번(?!째)", lambda m: native(int(m.group(1))) + " 번", t)  # 세 번 헹궈요
    t = re.sub(r"\d+\.\d+", lambda m: _decimal(m.group(0)), t)
    t = re.sub(r"\d{1,3}(?:,\d{3})+", lambda m: m.group(0).replace(",", ""), t)
    t = re.sub(r"\d+", lambda m: sino(int(m.group(0))) + " ", t)
    t = re.sub(r"[ ]{2,}", " ", t).replace(" ,", ",").replace(" !", "!").replace(" ?", "?").replace(" .", ".")
    return t.strip()


def letters(text: str) -> str:
    """비교용: 숫자는 모두 한자어로 읽고 한글만 남김 (띄어쓰기·문장부호·고유어/한자어 차이 무시)"""
    t = re.sub(r"\d+", lambda m: sino(int(m.group(0))), text)
    t = ko_say(t)
    for nat, d in (("한", "일"), ("두", "이"), ("세", "삼"), ("네", "사")):
        t = re.sub(rf"{nat}(?= ?(번|개|가지|시간))", d, t)
    return re.sub(r"[^가-힣]", "", t)


def char_error(target: str, heard: str) -> float:
    """글자 틀린 비율(0=완벽). 받아쓰기(Whisper) 결과와 대사를 비교"""
    a, b = letters(target), letters(heard)
    if not a:
        return 0.0
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1] / len(a)


if __name__ == "__main__":
    for s in ["2번, 흠뻑 적셔서 1분 소독!", "속은 세균 아파트, 362종이 나왔어요!", "3번 헹궈요", "1~2주마다 바꿔요", "물 1.5L에 베이킹소다 2숟가락", "20개 중 3개", "60℃ 물로 5분", "2,500원", "'수세미' 남겨 주세요", "4가지만 기억해요", "40%나 줄어요"]:
        print(s, "→", ko_say(s))
