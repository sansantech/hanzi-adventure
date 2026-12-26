"""Records every phrase in the game for each voice, as dist/voices/<voice>/<name>.mp3.

Needs node, ffmpeg and mlx-audio (Apple Silicon). Finished clips are skipped, so it is safe to rerun.
Usage: python tools/record_voices.py [voice ...]
"""
import json
import subprocess
import sys
import time
from pathlib import Path

import mlx.core as mx
import numpy as np
from mlx_audio.tts.utils import load_model

ROOT = Path(__file__).resolve().parent.parent
MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit"
VOICES = {
    "panda": "A cute, cheerful cartoon panda character for young children. Bright, playful, youthful voice, warm and friendly. Speaks slowly with very clear pronunciation.",
    "teacher": "A warm, gentle female kindergarten teacher in her late twenties. Soft, encouraging and smiling tone. Speaks slowly with very clear standard Mandarin pronunciation.",
    "storyteller": "A kind, cosy male storyteller, like a friendly big brother. Calm, warm, medium-low voice with gentle excitement. Speaks slowly and very clearly.",
}
# Tones of single characters; the generator sometimes slips, so each take's pitch is checked against these.
TONES = {1: "玻坡摸哥科喝基欺希知吃诗资疵思衣屋啊迂哀威凹欧优椰约安恩音温晕英猫花鸡猪车山三书灯妈一中喔",
         2: "佛德鹅儿昂牛球羊蛇鱼鞋门云糖龙麻人十", 3: "狗走草马水手小口火土",
         4: "特讷勒日蛋爱六饭骂二大月木上下"}
TONE_OF = {c: t for t, chars in TONES.items() for c in chars}
TAKES = 20


def trim(a, rate):
    loud = np.flatnonzero(np.abs(a) > .02 * np.abs(a).max())
    pad = int(rate * .05)
    return a[max(0, loud[0] - pad):loud[-1] + pad]


def pitch(a, rate):
    """Semitone contour over the voiced part, from autocorrelation."""
    size, hop, out = int(rate * .045), int(rate * .01), []
    lo, hi = int(rate / 600), int(rate / 70)
    for i in range(0, len(a) - size, hop):
        f = a[i:i + size] - a[i:i + size].mean()
        if np.sqrt((f ** 2).mean()) < .15 * np.sqrt((a ** 2).mean()):
            continue
        ac = np.fft.irfft(np.abs(np.fft.rfft(f, 2 * size)) ** 2)[:size]
        lag = lo + int(np.argmax(ac[lo:hi]))
        if ac[lag] > .45 * ac[0]:
            out.append(12 * np.log2(rate / lag))
    p = np.array(out)
    return p[np.abs(p - np.median(p)) < 9] if len(p) else p


def tone_ok(a, rate, tone):
    p = pitch(a, rate)
    if len(p) < 8:
        return False
    n = max(2, len(p) // 5)
    start, end, low = np.median(p[:n]), np.median(p[-n:]), np.min(np.convolve(p, np.ones(3) / 3, "valid"))
    return {1: abs(end - start) < 2.5, 2: end - low > 2, 3: start - low > 1.5, 4: start - end > 3}[tone]


def good(a, rate, phrase):
    seconds, text = len(a) / rate, phrase["text"]
    if np.abs(a).max() < .03:
        return False
    if phrase["lang"] == "zh-CN":
        if not .2 < seconds < .6 + .7 * len(text):
            return False
        return len(text) > 1 or text not in TONE_OF or tone_ok(a, rate, TONE_OF[text])
    return .2 < seconds < 1.2 + .13 * len(text)


def main():
    phrases = json.loads(subprocess.check_output(["node", str(ROOT / "tools/phrases.mjs")]))
    model = load_model(MODEL)
    rate, began, weak = model.sample_rate, time.time(), []
    for voice in sys.argv[1:] or VOICES:
        folder = ROOT / "dist/voices" / voice
        folder.mkdir(parents=True, exist_ok=True)
        for phrase in phrases:
            target = folder / f"{phrase['name']}.mp3"
            if target.exists():
                continue
            zh = phrase["lang"] == "zh-CN"
            text = phrase["text"] + ("。" if zh else "" if phrase["text"][-1] in ".!?" else ".")
            for take in range(TAKES):
                mx.random.seed(7 + take)
                chunks = model.generate_voice_design(text=text, instruct=VOICES[voice], language="chinese" if zh else "english", max_tokens=100)
                audio = trim(np.concatenate([np.array(c.audio) for c in chunks]), rate)
                if good(audio, rate, phrase):
                    break
            else:
                # No clip is better than a wrong tone: the game then uses the device voice.
                weak.append(f"{voice} {phrase['text']}")
                continue
            # Same loudness everywhere, without clipping.
            audio = audio * min(.11 / np.sqrt((audio ** 2).mean()), .95 / np.abs(audio).max())
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-", "-b:a", "48k", str(target)],
                           input=audio.astype("<f4").tobytes(), check=True)
        print(f"{voice}: {len(list(folder.glob('*.mp3')))} clips, {time.time() - began:.0f}s", flush=True)
    print("Left out, because no take passed the check:", *weak, sep="\n  ")


if __name__ == "__main__":
    main()
