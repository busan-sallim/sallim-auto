"""목소리 고르기용 샘플: tts <폴더> (읽기 전용 작업) → video <폴더> (번호를 보여 주는 영상). 발행 안 함"""
import subprocess
import sys
from pathlib import Path

TEXT = "잠깐! 감자랑 양파, 같이 두셨어요? 그럼 둘 다 빨리 상할 수 있어요!"
# (화면 설명, 목소리, 높이 배수)  배수 1.0 = 그대로, 클수록 아기처럼
# 2차: 참고 영상의 높이(중간값 약 330Hz)에 맞춘 캐릭터풍. 번호는 6번부터
VOICES = [("강아지 느낌 A", "F2", 1.40), ("강아지 느낌 B", "F4", 1.36), ("강아지 느낌 C (더 높게)", "F2", 1.55)]
FIRST = 6


def tts(out: Path):
    import numpy as np
    from supertonic import TTS
    out.mkdir(parents=True, exist_ok=True)
    engine = TTS(auto_download=True)
    for i, (_, name, f) in enumerate(VOICES, 1):
        # 느리게 만든 뒤 f 배로 빨리 감으면 말 속도는 그대로, 높이만 올라간다
        wav, _ = engine.synthesize(TEXT, voice_style=engine.get_voice_style(voice_name=name), lang="ko", speed=max(0.7, 1.25 / f))
        x = wav[0]
        if f != 1.0:
            x = np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x).astype(wav.dtype)
        engine.save_audio(x[None, :], str(out / f"{i}.wav"))


def video(src: Path):
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from PIL import Image, ImageDraw
    import reel
    root = Path(__file__).resolve().parent.parent
    parts = []
    for i, (label, _, _) in enumerate(VOICES, 1):
        im = Image.new("RGB", (1080, 1920), (246, 241, 231))
        d = ImageDraw.Draw(im)
        for text, size, y, color in ((f"{i + FIRST - 1}번", 300, 560, (232, 163, 61)), (label, 80, 980, (34, 34, 34)), ("AI 음성", 40, 1200, (90, 90, 90))):
            f = reel.card_font("Black", size)
            d.text(((1080 - d.textlength(text, font=f)) / 2, y), text, font=f, fill=color)
        png, part = src / f"{i}.png", src / f"{i}.mp4"
        im.save(png)
        subprocess.run([reel.FFMPEG, "-y", "-loglevel", "error", "-loop", "1", "-framerate", "30", "-i", str(png), "-i", str(src / f"{i}.wav"),
                        "-af", "adelay=300:all=1,loudnorm=I=-14:TP=-1.5,apad=pad_dur=0.5", "-shortest", "-c:v", "libx264", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-ar", "44100", "-ac", "2", str(part)], check=True)
        parts.append(part)
    lst = src / "list.txt"
    lst.write_text("".join(f"file '{p.resolve()}'\n" for p in parts), encoding="utf-8")
    out = root / "docs" / "preview" / "voice_samples2.mp4"
    subprocess.run([reel.FFMPEG, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy",
                    "-movflags", "+faststart", str(out)], check=True)


if __name__ == "__main__":
    (tts if sys.argv[1] == "tts" else video)(Path(sys.argv[2]))
