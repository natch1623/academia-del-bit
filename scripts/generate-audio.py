"""Render the arcade's original electronic cues as mono PCM WAV files."""

from array import array
from math import exp, pi, sin
from pathlib import Path
import sys
import wave


RATE = 22050
CUES = {
    "prueba": ([523, 659, 880], 0.19, 0.14, 0.28),
    "victoria": ([523, 659, 784, 1047], 0.22, 0.13, 0.24),
    "error": ([330, 247], 0.16, 0.105, 0.22),
    "avance": ([659, 880], 0.13, 0.09, 0.21),
    "pulso": ([587], 0.10, 0, 0.19),
    "control": ([494], 0.085, 0, 0.16),
}


def render(notes, duration, spacing, volume):
    start = 0.015
    last = start + (len(notes) - 1) * spacing + duration + 0.025
    frames = array("h")
    for frame in range(round(RATE * last)):
        value = 0.0
        for index, pitch in enumerate(notes):
            age = frame / RATE - start - index * spacing
            if 0 <= age < duration:
                envelope = min(age / 0.012, (duration - age) / 0.026, 1) * exp(-2 * age / duration)
                angle = 2 * pi * pitch * age
                value += volume * envelope * (sin(angle) + 0.16 * sin(3 * angle))
        frames.append(round(32767 * max(-1, min(1, value))))
    if sys.byteorder != "little":
        frames.byteswap()
    return frames.tobytes()


folder = Path(__file__).resolve().parents[1] / "dist" / "audio"
folder.mkdir(exist_ok=True)
for name, cue in CUES.items():
    with wave.open(str(folder / f"{name}.wav"), "wb") as output:
        output.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        output.writeframes(render(*cue))
