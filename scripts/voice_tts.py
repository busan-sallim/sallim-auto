"""한국어 합성 목소리 만들기 (Supertonic, 내 컴퓨터/깃허브 안에서만 계산 — 유료 API 없음)

발행 열쇠가 없는 읽기 전용 작업에서만 돌린다. 모델 라이선스(OpenRAIL-M)상 '합성 음성' 표시 필수.
  python scripts/voice_tts.py voice/<원고>.json <출력 폴더>
"""
import json
import sys
from pathlib import Path

import numpy as np
from supertonic import TTS

spec = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
tts = TTS(auto_download=True)
style = tts.get_voice_style(voice_name=spec.get("voice", "F1"))
for i, sc in enumerate(spec["scenes"]):
    # pitch > 1 = 높은 목소리: 느리게 만든 뒤 그만큼 빨리 감아 말 속도는 유지 (2026-12-01 사용자가 고른 4번)
    f = float(spec.get("pitch", 1.0))
    wav, dur = tts.synthesize(sc["say"], voice_style=style, lang="ko", total_steps=32, speed=max(0.7, float(spec.get("speed", 1.1)) / f))
    wav = wav[:, : int(float(np.ravel(dur)[0]) * tts.sample_rate)]  # 샘플과 같게 뒤 여백 자르기
    if f != 1.0:
        x = wav[0]
        wav = np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x).astype(x.dtype)[None, :]
    tts.save_audio(wav, str(out / f"{i:02d}.wav"))
    print(i, f"{wav.shape[1] / tts.sample_rate:.2f}초", sc["say"], flush=True)
