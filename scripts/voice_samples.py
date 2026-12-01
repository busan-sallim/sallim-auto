"""목소리 고르기용 샘플: tts <폴더> (읽기 전용 작업) → video <폴더> (번호를 보여 주는 영상). 발행 안 함"""
import subprocess
import sys
from pathlib import Path

TEXT = "잠깐! 감자랑 양파, 같이 두셨어요? 그럼 둘 다 빨리 상할 수 있어요!"
# (화면 설명, 목소리, 높이 배수)  배수 1.0 = 그대로, 클수록 아기처럼
# 2차: 참고 영상의 높이(중간값 약 330Hz)에 맞춘 캐릭터풍. 번호는 6번부터
# 3차: 4번(F2, 1.22) 바탕. 음질 단계 8→32, 천천히, 핵심 구절은 더 느리고 크게. 번호는 9번부터
VOICES = [("다정하게 (높이 낮춤)", "F2", 1.14), ("4번 높이 + 또박또박", "F2", 1.22), ("다른 목소리 + 또박또박", "F4", 1.16)]
FIRST = 9
# (구절, 말 빠르기, 크기, 뒤에 쉬는 초)
PHRASES = [("잠깐만요!", 1.05, 1.0, 0.22), ("감자랑 양파,", 0.95, 1.15, 0.16), ("같이 두셨어요?", 1.05, 1.0, 0.36),
           ("그러면요,", 1.05, 0.95, 0.12), ("둘 다!", 0.9, 1.2, 0.16), ("빨리 상할 수 있어요.", 1.02, 1.05, 0.30),
           ("따로따로 두면,", 0.98, 1.05, 0.14), ("훨씬 좋아요!", 1.05, 1.1, 0.0)]


def resample(x, f):
    """f 배로 빨리 감기(높이 올림). 잡음이 안 생기게 주파수 영역에서 자른다"""
    import numpy as np
    n = int(len(x) / f)
    return np.fft.irfft(np.fft.rfft(x)[: n // 2 + 1], n) * (n / len(x))


def tts(out: Path):
    import numpy as np
    from supertonic import TTS
    out.mkdir(parents=True, exist_ok=True)
    engine = TTS(auto_download=True)
    for i, (_, name, f) in enumerate(VOICES, 1):
        style = engine.get_voice_style(voice_name=name)
        parts = []
        for text, speed, gain, pause in PHRASES:
            wav, dur = engine.synthesize(text, voice_style=style, lang="ko", total_steps=32, speed=max(0.7, speed / f))
            x = wav[0][: int(float(np.ravel(dur)[0]) * engine.sample_rate)].astype(np.float64)
            x *= gain * 0.09 / max(1e-4, np.sqrt((x ** 2).mean()))  # 구절마다 크기를 고르게 한 뒤 강조
            y = resample(x, f)
            fade = min(len(y) // 2, int(0.012 * engine.sample_rate))
            y[:fade] *= np.linspace(0, 1, fade)
            y[-fade:] *= np.linspace(1, 0, fade)
            parts += [y, np.zeros(int(pause * engine.sample_rate))]
        y = np.concatenate(parts)
        y = np.clip(y, -0.97, 0.97).astype(np.float32)
        engine.save_audio(y[None, :], str(out / f"{i}.wav"))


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
    out = root / "docs" / "preview" / "voice_samples3.mp4"
    subprocess.run([reel.FFMPEG, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy",
                    "-movflags", "+faststart", str(out)], check=True)


if __name__ == "__main__":
    (tts if sys.argv[1] == "tts" else video)(Path(sys.argv[2]))
