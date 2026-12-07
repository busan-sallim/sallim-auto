"""한국어 합성 목소리 만들기 (Supertonic, 내 컴퓨터/깃허브 안에서만 계산 — 유료 API 없음)

발행 열쇠가 없는 읽기 전용 작업에서만 돌린다. 모델 라이선스(OpenRAIL-M)상 '합성 음성' 표시 필수.
  python scripts/voice_tts.py voice/<원고>.json <출력 폴더>

정확하게 읽기 (2026-12-08 사용자 지시 — AI 목소리가 글자를 잘못 읽음):
  1) 대사를 읽는 소리대로 바꿔서 넘긴다 (1분 → 일 분, 362종 → 삼백육십이 종, 기호 제거) — ko_read.py
  2) 품질 단계 64, 말 속도는 최대 1.25 (1.35 에서 끝 글자 뭉개짐 확인)
  3) 장면마다 여러 번 만들어 받아쓰기(Whisper)로 들어 보고, 대사와 가장 똑같이 들리는 것을 고른다
  4) 결과를 <출력 폴더>/read.txt 에 적는다 (대사 / 들린 말 / 틀린 비율). 틀린 비율 10% 넘으면 ⚠
"""
import json
import sys
from pathlib import Path

import numpy as np
from supertonic import TTS

sys.path.insert(0, str(Path(__file__).parent))
from ko_read import char_error, ko_say  # noqa: E402

TRIES = 6        # 장면당 최대 몇 번 만들어 볼지
GOOD = 0.0       # 받아쓰기와 글자가 똑같아야 바로 채택
WARN = 0.05      # 이보다 많이 틀리면 ⚠ (승인 전에 대사를 바꿔야 함)
MAX_SPEED = 1.25

spec = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
tts = TTS(auto_download=True)
style = tts.get_voice_style(voice_name=spec.get("voice", "F1"))

try:
    from faster_whisper import WhisperModel
    asr = WhisperModel("small", device="cpu", compute_type="int8")
except Exception as e:  # 받아쓰기를 못 쓰면 한 번만 만들고 표시
    print("::warning::받아쓰기(Whisper) 준비 실패 — 읽기 확인 없이 만듦:", e)
    asr = None


def heard(wav) -> str:
    x = wav[0].astype(np.float32)
    x = np.interp(np.arange(0, len(x), tts.sample_rate / 16000), np.arange(len(x)), x).astype(np.float32)
    segs, _ = asr.transcribe(x, language="ko", beam_size=5)
    return "".join(s.text for s in segs).strip()


f = float(spec.get("pitch", 1.0))
speed = min(MAX_SPEED, float(spec.get("speed", 1.1)))
report = []
for i, sc in enumerate(spec["scenes"]):
    text = ko_say(sc["say"])
    best = None
    # 그래도 틀리면 조금 천천히 다시 (12/8: 훅 '지금 당장'이 '지금장'으로 뭉개짐)
    plan = [speed] * (TRIES if asr else 1) + ([speed - 0.1] * 4 if asr else [])
    for k, sp in enumerate(plan):
        if k == TRIES and best[0] <= GOOD:
            break
        # pitch > 1 = 높은 목소리: 느리게 만든 뒤 그만큼 빨리 감아 말 속도는 유지 (2026-12-01 사용자가 고른 4번)
        wav, dur = tts.synthesize(text, voice_style=style, lang="ko", total_steps=64, speed=max(0.7, sp / f))
        wav = wav[:, : int(float(np.ravel(dur)[0]) * tts.sample_rate) + int(0.06 * tts.sample_rate)]  # 끝 글자 안 잘리게 여유
        if f != 1.0:
            x = wav[0]
            wav = np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x).astype(x.dtype)[None, :]
        h = heard(wav) if asr else ""
        err = char_error(sc["say"], h) if asr else 0.0
        if best is None or err < best[0]:
            best = (err, wav, h, k + 1)
        if err <= GOOD:
            break
    err, wav, h, k = best
    tts.save_audio(wav, str(out / f"{i:02d}.wav"))
    mark = "⚠" if err > WARN else "OK"
    report.append(f"[{i}] {mark} 틀림 {err:.0%} (시도 {k})\n  대사: {sc['say']}\n  읽힌 글자: {text}\n  들린 말: {h}")
    print(i, f"{wav.shape[1] / tts.sample_rate:.2f}초", mark, f"{err:.0%}", sc["say"], "→", h, flush=True)

(out / "read.txt").write_text("목소리 읽기 확인 (받아쓰기 Whisper small 기준 — 받아쓰기 자체 오차도 조금 있음)\n\n" + "\n".join(report) + "\n", encoding="utf-8")
