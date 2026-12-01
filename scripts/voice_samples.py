"""목소리 고르기용 샘플: tts <폴더> (읽기 전용 작업) → video <폴더> (번호를 보여 주는 영상). 발행 안 함"""
import subprocess
import sys
from pathlib import Path

TEXT = "잠깐! 감자랑 양파, 같이 두셨어요? 그럼 둘 다 빨리 상할 수 있어요!"
# (화면 설명, 목소리, 말 빠르기, 높이 배수). 5차(2026-12-01): 남자 목소리 15개 = 기본 남자 5명 x 말투 3가지
STYLES = [("보통", 1.05, 1.0), ("밝고 빠르게", 1.22, 1.0), ("살짝 높게", 1.12, 1.08)]
VOICES = [(f"남자 {k} · {label}", f"M{k}", speed, f) for k in range(1, 6) for label, speed, f in STYLES]
FIRST = 1


def tts(out: Path):
    import numpy as np
    from supertonic import TTS
    out.mkdir(parents=True, exist_ok=True)
    engine = TTS(auto_download=True)
    for i, (_, name, speed, f) in enumerate(VOICES, 1):
        wav, dur = engine.synthesize(TEXT, voice_style=engine.get_voice_style(voice_name=name), lang="ko",
                                     total_steps=32, speed=max(0.7, speed / f))
        x = wav[0][: int(float(np.ravel(dur)[0]) * engine.sample_rate)]
        if f != 1.0:  # 잡음이 덜 생기게 주파수 영역에서 줄인다
            n = int(len(x) / f)
            x = np.fft.irfft(np.fft.rfft(x)[: n // 2 + 1], n) * (n / len(x))
        engine.save_audio(x.astype(np.float32)[None, :], str(out / f"{i}.wav"))


def video(src: Path):
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from PIL import Image, ImageDraw
    import reel
    root = Path(__file__).resolve().parent.parent
    parts = []
    for i, (label, *_) in enumerate(VOICES, 1):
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
    out = root / "docs" / "preview" / "voice_samples5.mp4"
    subprocess.run([reel.FFMPEG, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy",
                    "-movflags", "+faststart", str(out)], check=True)


if __name__ == "__main__":
    (tts if sys.argv[1] == "tts" else video)(Path(sys.argv[2]))
