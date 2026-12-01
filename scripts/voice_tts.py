"""한국어 합성 목소리 만들기 (Supertonic, 내 컴퓨터/깃허브 안에서만 계산 — 유료 API 없음)

발행 열쇠가 없는 읽기 전용 작업에서만 돌린다. 모델 라이선스(OpenRAIL-M)상 '합성 음성' 표시 필수.
  python scripts/voice_tts.py voice/<원고>.json <출력 폴더>
"""
import json
import sys
from pathlib import Path

from supertonic import TTS

spec = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
tts = TTS(auto_download=True)
style = tts.get_voice_style(voice_name=spec.get("voice", "F1"))
for i, sc in enumerate(spec["scenes"]):
    wav, _ = tts.synthesize(sc["say"], voice_style=style, lang="ko", speed=float(spec.get("speed", 1.1)))
    tts.save_audio(wav, str(out / f"{i:02d}.wav"))
    print(i, sc["say"])
