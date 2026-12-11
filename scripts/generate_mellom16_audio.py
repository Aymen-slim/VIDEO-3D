"""
Norwegian Bokmål Audio Mastering, Existing-VO Slicing, Word-Boundary Alignment,
Editorial BGM (100 BPM) & SFX Pipeline for VurderBoligen.no:
  "Mellomfinansiering forklart — 55 dager & 4,5 % rente (Mellomfinansiering36s / VID-16)"

Sourced directly from:
  make themvideo/01_Voiceover_ElevenLabs/VID-16_mellomfinansiering__VO.mp3

Generates:
  - public/audio/mellom16/vo/scene-1.wav ... scene-8.wav (48kHz stereo)
  - public/audio/mellom16/bgm-editorial.wav              (100 BPM Scandinavian editorial beat)
  - public/audio/mellom16/sfx/*.wav                      (9 tactile architectural SFX)
  - src/mellom16/mellom16-timeline.json                  (frame-accurate 60fps timeline & word boundaries)
"""

from __future__ import annotations

import json
import math
import random
import struct
import subprocess
import wave
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
SOURCE_VO = (
    ROOT
    / "make themvideo"
    / "01_Voiceover_ElevenLabs"
    / "VID-16_mellomfinansiering__VO.mp3"
)
M16_AUDIO = ROOT / "public" / "audio" / "mellom16"
VO_DIR = M16_AUDIO / "vo"
SFX_DIR = M16_AUDIO / "sfx"
TIMELINE_OUT = ROOT / "src" / "mellom16" / "mellom16-timeline.json"

FPS = 60
SAMPLE_RATE = 48000

# Verified scenes sliced at natural silence midpoints in VID-16_mellomfinansiering__VO.mp3 (34.064s)
SCENES_SPEC: list[dict[str, Any]] = [
    {
        "id": "m16-1-hook",
        "title": "Hook — Kjøpe ny bolig før du har solgt den gamle?",
        "sliceStart": 0.000,
        "sliceEnd": 3.650,
        "durationFrames": 219,
        "text": "Vurderer du å kjøpe ny bolig før du har solgt den gamle?",
        "words": [
            ("Vurderer", 0.00, 0.44),
            ("du", 0.44, 0.60),
            ("å", 0.60, 0.78),
            ("kjøpe", 0.78, 1.18),
            ("ny", 1.18, 1.42),
            ("bolig", 1.42, 1.86),
            ("før", 1.86, 2.26),
            ("du", 2.26, 2.40),
            ("har", 2.40, 2.52),
            ("solgt", 2.52, 2.84),
            ("den", 2.84, 2.96),
            ("gamle?", 2.96, 3.26),
        ],
    },
    {
        "id": "m16-2-warning",
        "title": "Regn nøye — Mellomfinansiering først",
        "sliceStart": 3.650,
        "sliceEnd": 7.050,
        "durationFrames": 204,
        "text": "Da må du regne nøye på mellomfinansiering først.",
        "words": [
            ("Da", 3.88, 4.10),
            ("må", 4.10, 4.20),
            ("du", 4.20, 4.30),
            ("regne", 4.30, 4.56),
            ("nøye", 4.56, 5.10),
            ("på", 5.10, 5.28),
            ("mellomfinansiering", 5.28, 6.30),
            ("først.", 6.30, 6.78),
        ],
    },
    {
        "id": "m16-3-salgstid",
        "title": "Omsetningstid — 55 dager i snitt i Norge",
        "sliceStart": 7.050,
        "sliceEnd": 10.820,
        "durationFrames": 226,
        "text": "I dag tar det i snitt 55 dager å selge bolig i Norge,",
        "words": [
            ("I", 7.30, 7.42),
            ("dag", 7.42, 7.58),
            ("tar", 7.58, 7.84),
            ("det", 7.84, 7.94),
            ("i", 7.94, 8.02),
            ("snitt", 8.02, 8.30),
            ("55 dager", 8.30, 9.40),
            ("å", 9.40, 9.62),
            ("selge", 9.62, 9.88),
            ("bolig", 9.88, 10.20),
            ("i", 10.20, 10.32),
            ("Norge,", 10.32, 10.56),
        ],
    },
    {
        "id": "m16-4-two-loans",
        "title": "To lån samtidig — 4,5 % styringsrente",
        "sliceStart": 10.820,
        "sliceEnd": 16.560,
        "durationFrames": 344,
        "text": "og med en styringsrente på 4,5 %, er det dyrt å sitte på to lån samtidig.",
        "words": [
            ("og", 10.98, 11.08),
            ("med", 11.08, 11.18),
            ("en", 11.18, 11.28),
            ("styringsrente", 11.28, 11.96),
            ("på", 11.96, 12.22),
            ("4,5 %,", 12.22, 13.56),
            ("er", 13.56, 14.02),
            ("det", 14.02, 14.10),
            ("dyrt", 14.10, 14.68),
            ("å", 14.68, 14.78),
            ("sitte", 14.78, 15.00),
            ("på", 15.00, 15.18),
            ("to lån", 15.18, 15.74),
            ("samtidig.", 15.74, 16.26),
        ],
    },
    {
        "id": "m16-5-stress-test",
        "title": "Stresstest — Doble boligkostnader i 3–6 måneder",
        "sliceStart": 16.560,
        "sliceEnd": 24.100,
        "durationFrames": 452,
        "text": "Spørsmålet er enkelt. Tåler økonomien din doble boligkostnader i 3 til 6 måneder hvis salget drar ut?",
        "words": [
            ("Spørsmålet", 16.82, 17.36),
            ("er", 17.36, 17.66),
            ("enkelt.", 17.66, 18.15),
            ("Tåler", 18.66, 19.12),
            ("økonomien", 19.12, 19.66),
            ("din", 19.66, 19.82),
            ("doble", 19.82, 20.38),
            ("boligkostnader", 20.38, 21.18),
            ("i", 21.18, 21.48),
            ("3–6 måneder", 21.48, 22.72),
            ("hvis", 22.72, 22.96),
            ("salget", 22.96, 23.34),
            ("drar", 23.34, 23.54),
            ("ut?", 23.54, 23.78),
        ],
    },
    {
        "id": "m16-6-plan-smart",
        "title": "Planlegg smart — Overtakelsesdato & boligverdi først",
        "sliceStart": 24.100,
        "sliceEnd": 29.640,
        "durationFrames": 332,
        "text": "Planlegg overtakelsesdatoen smart, og skaff oversikt over boligens verdi først.",
        "words": [
            ("Planlegg", 24.34, 24.74),
            ("overtakelsesdatoen", 24.74, 25.94),
            ("smart,", 25.94, 26.44),
            ("og", 26.44, 26.90),
            ("skaff", 26.90, 27.16),
            ("oversikt", 27.16, 27.78),
            ("over", 27.78, 27.98),
            ("boligens", 27.98, 28.52),
            ("verdi", 28.52, 28.84),
            ("først.", 28.84, 29.40),
        ],
    },
    {
        "id": "m16-7-calculator",
        "title": "Kalkulator — Test boligkalkulatorene gratis på vurderboligen.no",
        "sliceStart": 29.640,
        "sliceEnd": 34.064,
        "durationFrames": 298,  # 4.424s VO + 0.543s tail pad for tap & Step 5 view
        "text": "Test boligkalkulatorene våre gratis på vurderboligen.no.",
        "words": [
            ("Test", 29.82, 30.08),
            ("boligkalkulatorene", 30.08, 31.12),
            ("våre", 31.12, 31.36),
            ("gratis", 31.36, 32.02),
            ("på", 32.02, 32.26),
            ("vurderboligen.no.", 32.26, 33.88),
        ],
    },
    {
        "id": "m16-8-endcard",
        "title": "CTA — VurderBoligen.no Editorial End Card",
        "sliceStart": None,
        "sliceEnd": None,
        "durationFrames": 120,  # 2.000s hold
        "text": "",
        "words": [],
    },
]


def run_cmd(cmd: list[str]) -> str:
    proc = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return proc.stdout.strip()


def ffprobe_duration(path: Path) -> float:
    out = run_cmd(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ]
    )
    return float(out)


def write_stereo_wav(path: Path, left: list[float], right: list[float]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    n = min(len(left), len(right))
    raw = bytearray(n * 4)
    for i in range(n):
        lv = max(-1.0, min(1.0, left[i]))
        rv = max(-1.0, min(1.0, right[i]))
        struct.pack_into("<hh", raw, i * 4, int(lv * 32767.0), int(rv * 32767.0))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(bytes(raw))


def master_full_vo(src_mp3: Path, master_wav: Path) -> float:
    """Broadcast-master the provided VO at exact 1.00x tempo."""
    af = (
        "highpass=f=80,"
        "equalizer=f=220:t=q:w=1.2:g=1.6,"
        "equalizer=f=3400:t=q:w=1.3:g=2.4,"
        "equalizer=f=8800:t=q:w=0.9:g=1.6,"
        "acompressor=threshold=-17dB:ratio=3.4:attack=6:release=95:makeup=2,"
        "loudnorm=I=-15:TP=-1.5:LRA=6"
    )
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            str(src_mp3),
            "-af",
            af,
            "-ar",
            str(SAMPLE_RATE),
            "-ac",
            "2",
            "-c:a",
            "pcm_s16le",
            str(master_wav),
        ]
    )
    return ffprobe_duration(master_wav)


def slice_vo_segment(
    master_wav: Path,
    out_wav: Path,
    start_sec: float,
    end_sec: float,
    fade_in: bool,
    fade_out: bool,
) -> float:
    dur = max(0.05, end_sec - start_sec)
    filters = []
    if fade_in:
        filters.append("afade=t=in:st=0:d=0.012")
    if fade_out:
        filters.append(f"afade=t=out:st={max(0.0, dur - 0.012):.4f}:d=0.012")
    cmd = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-ss",
        f"{start_sec:.4f}",
        "-t",
        f"{dur:.4f}",
        "-i",
        str(master_wav),
    ]
    if filters:
        cmd.extend(["-af", ",".join(filters)])
    cmd.extend(["-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le", str(out_wav)])
    run_cmd(cmd)
    return ffprobe_duration(out_wav)


def generate_sfx() -> None:
    """Synthesize tactile architectural Scandinavian editorial SFX."""
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    rng = random.Random(2028)

    # 1. impact-thud.wav (0.42s)
    dur = 0.42
    n = int(dur * SAMPLE_RATE)
    l_buf = [0.0] * n
    r_buf = [0.0] * n
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        freq = 148.0 * math.exp(-t * 16.0) + 46.0
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        sub = math.sin(phase) * math.exp(-t * 9.5) * 0.72
        knock = math.sin(2.0 * math.pi * 420.0 * t) * math.exp(-t * 48.0) * 0.35
        snap = rng.uniform(-1.0, 1.0) * math.exp(-t * 140.0) * 0.28
        v = (sub + knock + snap) * 0.88
        l_buf[i] = v
        r_buf[i] = v
    write_stereo_wav(SFX_DIR / "impact-thud.wav", l_buf, r_buf)

    # 2. brass-stamp.wav (0.46s)
    dur = 0.46
    n = int(dur * SAMPLE_RATE)
    l_buf = [0.0] * n
    r_buf = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        thump = math.sin(2.0 * math.pi * (115.0 * math.exp(-t * 18.0) + 52.0) * t) * math.exp(-t * 13.0) * 0.65
        brass_ring = (
            0.34 * math.sin(2.0 * math.pi * 1180.0 * t)
            + 0.20 * math.sin(2.0 * math.pi * 2365.0 * t)
        ) * math.exp(-t * 9.5)
        paper_press = rng.uniform(-1.0, 1.0) * math.exp(-t * 55.0) * 0.25
        v = (thump + brass_ring + paper_press) * 0.86
        l_buf[i] = v
        r_buf[i] = v
    write_stereo_wav(SFX_DIR / "brass-stamp.wav", l_buf, r_buf)

    # 3. slice.wav (0.55s)
    dur = 0.55
    n = int(dur * SAMPLE_RATE)
    l_buf = [0.0] * n
    r_buf = [0.0] * n
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        u = t / dur
        env = min(1.0, t / 0.015) * math.exp(-t * 6.5)
        f = 1650.0 * (0.28 ** u)
        tone = 0.35 * math.sin(2.0 * math.pi * f * t) + 0.18 * math.sin(2.0 * math.pi * f * 1.5 * t)
        nz = rng.uniform(-1.0, 1.0)
        lp += 0.25 * (nz - lp)
        air = (nz - lp) * 0.42 * math.exp(-t * 11.0)
        v = (tone + air) * env * 0.82
        l_buf[i] = v * (1.1 - 0.2 * u)
        r_buf[i] = v * (0.9 + 0.2 * u)
    write_stereo_wav(SFX_DIR / "slice.wav", l_buf, r_buf)

    # 4. pop.wav (0.14s)
    dur = 0.14
    n = int(dur * SAMPLE_RATE)
    buf = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.004) * math.exp(-t * 34.0)
        buf[i] = (
            0.65 * math.sin(2.0 * math.pi * 660.0 * t)
            + 0.25 * math.sin(2.0 * math.pi * 1320.0 * t) * math.exp(-t * 50.0)
        ) * env * 0.78
    write_stereo_wav(SFX_DIR / "pop.wav", buf, buf)

    # 5. alert-buzz.wav (0.48s)
    dur = 0.48
    n = int(dur * SAMPLE_RATE)
    buf = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        env1 = min(1.0, t / 0.008) * math.exp(-t * 14.0)
        n1 = math.sin(2.0 * math.pi * 523.25 * t) * env1 * 0.48
        t2 = max(0.0, t - 0.105)
        env2 = (min(1.0, t2 / 0.008) * math.exp(-t2 * 9.0)) if t >= 0.105 else 0.0
        n2 = (math.sin(2.0 * math.pi * 415.30 * t2) + 0.35 * math.sin(2.0 * math.pi * 207.65 * t2)) * env2 * 0.48
        buf[i] = (n1 + n2) * 0.82
    write_stereo_wav(SFX_DIR / "alert-buzz.wav", buf, buf)

    # 6. whoosh-fast.wav (0.36s)
    dur = 0.36
    n = int(dur * SAMPLE_RATE)
    l_buf = [0.0] * n
    r_buf = [0.0] * n
    lp_l = lp_r = 0.0
    p = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        u = t / dur
        env = math.sin(math.pi * u) ** 1.4
        cutoff = 280.0 + 2600.0 * (math.sin(math.pi * u) ** 2.0)
        alpha = min(0.95, 2.0 * math.pi * cutoff / SAMPLE_RATE)
        lp_l += alpha * (rng.uniform(-1.0, 1.0) - lp_l)
        lp_r += alpha * (rng.uniform(-1.0, 1.0) - lp_r)
        p += 2.0 * math.pi * (160.0 * (0.35 ** u)) / SAMPLE_RATE
        sub = math.sin(p) * math.exp(-u * 4.5) * 0.32
        l_buf[i] = (lp_l * 0.52 * env + sub) * 0.85
        r_buf[i] = (lp_r * 0.52 * env + sub) * 0.85
    write_stereo_wav(SFX_DIR / "whoosh-fast.wav", l_buf, r_buf)

    # 7. tick.wav (0.042s)
    dur = 0.042
    n = int(dur * SAMPLE_RATE)
    buf = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 160.0)
        buf[i] = (
            0.55 * math.sin(2.0 * math.pi * 1780.0 * t)
            + 0.30 * math.sin(2.0 * math.pi * 3650.0 * t)
            + 0.22 * rng.uniform(-1.0, 1.0) * math.exp(-t * 320.0)
        ) * env * 0.68
    write_stereo_wav(SFX_DIR / "tick.wav", buf, buf)

    # 8. ui-tap.wav (0.28s)
    dur = 0.28
    n = int(dur * SAMPLE_RATE)
    buf = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        tap = math.sin(2.0 * math.pi * 1240.0 * t) * math.exp(-t * 130.0) * 0.52
        c1 = math.sin(2.0 * math.pi * 783.99 * t) * math.exp(-t * 15.0) * 0.36
        t2 = max(0.0, t - 0.055)
        c2 = math.sin(2.0 * math.pi * 1174.66 * t2) * math.exp(-t2 * 13.0) * 0.40 if t >= 0.055 else 0.0
        buf[i] = (tap + c1 + c2) * 0.85
    write_stereo_wav(SFX_DIR / "ui-tap.wav", buf, buf)

    # 9. riser-clean.wav (1.25s)
    dur = 1.25
    n = int(dur * SAMPLE_RATE)
    l_buf = [0.0] * n
    r_buf = [0.0] * n
    lp_l = lp_r = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        u = t / dur
        env = (u ** 1.9) * min(1.0, (dur - t) / 0.07)
        cutoff = 350.0 + 4200.0 * (u ** 2.1)
        alpha = min(0.95, 2.0 * math.pi * cutoff / SAMPLE_RATE)
        lp_l += alpha * (rng.uniform(-1.0, 1.0) - lp_l)
        lp_r += alpha * (rng.uniform(-1.0, 1.0) - lp_r)
        chord = (
            0.22 * math.sin(2.0 * math.pi * 392.00 * t)
            + 0.18 * math.sin(2.0 * math.pi * 493.88 * t)
            + 0.14 * math.sin(2.0 * math.pi * 587.33 * t)
        ) * (u ** 1.6) * min(1.0, (dur - t) / 0.1)
        l_buf[i] = (lp_l * 0.28 * env + chord) * 0.82
        r_buf[i] = (lp_r * 0.28 * env + chord) * 0.82
    write_stereo_wav(SFX_DIR / "riser-clean.wav", l_buf, r_buf)


def generate_editorial_bgm(duration_sec: float) -> None:
    """
    Generate 100 BPM Scandinavian editorial instrumental bed
    (Gmaj7 -> Em9 -> Cmaj7 -> D6/9) with warm upright bass, felt piano/marimba plucks, and soft pulse.
    """
    raw_wav = M16_AUDIO / "bgm-editorial-raw.wav"
    final_wav = M16_AUDIO / "bgm-editorial.wav"

    bpm = 100.0
    beat_sec = 60.0 / bpm
    bar_sec = beat_sec * 4.0
    total_dur = max(42.0, duration_sec + 3.0)
    n = int(total_dur * SAMPLE_RATE)

    chords = [
        {"bass": 98.00, "arp": [293.66, 392.00, 493.88, 587.33, 739.99, 587.33, 493.88, 392.00], "pad": [196.00, 246.94, 369.99]},
        {"bass": 82.41, "arp": [329.63, 392.00, 493.88, 587.33, 739.99, 587.33, 493.88, 392.00], "pad": [164.81, 246.94, 329.63]},
        {"bass": 65.41, "arp": [261.63, 329.63, 392.00, 493.88, 659.25, 493.88, 392.00, 329.63], "pad": [130.81, 246.94, 329.63]},
        {"bass": 73.42, "arp": [293.66, 369.99, 440.00, 587.33, 659.25, 587.33, 440.00, 369.99], "pad": [146.83, 220.00, 329.63]},
    ]

    import numpy as np  # type: ignore

    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)
    total_bars = int(math.ceil(total_dur / bar_sec))
    rng = np.random.default_rng(2028)

    for bar_idx in range(total_bars):
        ch = chords[bar_idx % len(chords)]
        bar_start = bar_idx * bar_sec
        s0 = int(bar_start * SAMPLE_RATE)
        s1 = min(n, int((bar_start + bar_sec) * SAMPLE_RATE))
        if s0 >= n:
            break
        bt = np.arange(s1 - s0, dtype=np.float64) / SAMPLE_RATE

        for b_off, b_gain in ((0.0, 0.24), (2.5, 0.16)):
            bs0 = int((bar_start + b_off * beat_sec) * SAMPLE_RATE)
            bs1 = min(n, int((bar_start + (b_off + 1.45) * beat_sec) * SAMPLE_RATE))
            if bs0 < n:
                b_t = np.arange(bs1 - bs0, dtype=np.float64) / SAMPLE_RATE
                bf = ch["bass"]
                env = np.minimum(1.0, b_t / 0.015) * np.exp(-b_t * 2.1)
                sig = (0.84 * np.sin(2.0 * np.pi * bf * b_t) + 0.20 * np.sin(4.0 * np.pi * bf * b_t)) * env * b_gain
                left[bs0:bs1] += sig
                right[bs0:bs1] += sig

        p_env = np.minimum(1.0, bt / 0.35) * np.minimum(1.0, (bar_sec - bt) / 0.35)
        for pi, pf in enumerate(ch["pad"]):
            psig = np.sin(2.0 * np.pi * pf * bt) * p_env * 0.050
            pan = (pi - 1) * 0.24
            left[s0:s1] += psig * (1.0 - pan)
            right[s0:s1] += psig * (1.0 + pan)

        for step in range(8):
            ps0 = int((bar_start + step * 0.5 * beat_sec) * SAMPLE_RATE)
            ps1 = min(n, ps0 + int(0.35 * SAMPLE_RATE))
            if ps0 < n:
                pt = np.arange(ps1 - ps0, dtype=np.float64) / SAMPLE_RATE
                f_note = ch["arp"][step]
                env = np.minimum(1.0, pt / 0.005) * np.exp(-pt * 11.5)
                pluck = (
                    0.76 * np.sin(2.0 * np.pi * f_note * pt)
                    + 0.16 * np.sin(2.0 * np.pi * f_note * 2.0 * pt) * np.exp(-pt * 22.0)
                ) * env * (0.090 if step % 2 == 0 else 0.065)
                pan = -0.32 + (step % 4) * 0.21
                left[ps0:ps1] += pluck * (1.0 - pan)
                right[ps0:ps1] += pluck * (1.0 + pan)

        for kb, kg in ((0.0, 0.25), (1.5, 0.14), (2.0, 0.22), (3.5, 0.12)):
            ks0 = int((bar_start + kb * beat_sec) * SAMPLE_RATE)
            ks1 = min(n, ks0 + int(0.18 * SAMPLE_RATE))
            if ks0 < n:
                kt = np.arange(ks1 - ks0, dtype=np.float64) / SAMPLE_RATE
                kf = 48.0 + 84.0 * np.exp(-kt * 36.0)
                kp = 2.0 * np.pi * np.cumsum(kf) / SAMPLE_RATE
                kick = np.sin(kp) * np.exp(-kt * 16.0) * kg
                left[ks0:ks1] += kick
                right[ks0:ks1] += kick

        for sb in (1.0, 3.0):
            ss0 = int((bar_start + sb * beat_sec) * SAMPLE_RATE)
            ss1 = min(n, ss0 + int(0.09 * SAMPLE_RATE))
            if ss0 < n:
                st = np.arange(ss1 - ss0, dtype=np.float64) / SAMPLE_RATE
                nz = rng.uniform(-1.0, 1.0, size=ss1 - ss0)
                snap = (
                    0.42 * np.sin(2.0 * np.pi * 880.0 * st) * np.exp(-st * 65.0)
                    + 0.38 * nz * np.exp(-st * 44.0)
                ) * 0.12
                left[ss0:ss1] += snap * 0.94
                right[ss0:ss1] += snap * 1.06

        for sh in range(16):
            hs0 = int((bar_start + sh * 0.25 * beat_sec) * SAMPLE_RATE)
            hs1 = min(n, hs0 + int(0.032 * SAMPLE_RATE))
            if hs0 < n:
                ht = np.arange(hs1 - hs0, dtype=np.float64) / SAMPLE_RATE
                nz = rng.uniform(-1.0, 1.0, size=hs1 - hs0)
                hp = np.diff(nz, prepend=0.0)
                acc = 0.032 if sh % 4 == 2 else 0.015
                shaker = hp * np.exp(-ht * 95.0) * acc
                left[hs0:hs1] += shaker * 1.12
                right[hs0:hs1] += shaker * 0.88

    fade = np.minimum(1.0, t / 0.4) * np.minimum(1.0, (total_dur - t) / 1.4)
    left = np.tanh(left * fade * 1.35) * 0.85
    right = np.tanh(right * fade * 1.35) * 0.85

    interleaved = np.empty(n * 2, dtype=np.int16)
    interleaved[0::2] = np.clip(left * 32767.0, -32767, 32767).astype(np.int16)
    interleaved[1::2] = np.clip(right * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(str(raw_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(interleaved.tobytes())

    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            str(raw_wav),
            "-af",
            "lowpass=f=10500,highpass=f=36,aecho=0.8:0.65:34:0.14,acompressor=threshold=-14dB:ratio=2.4:attack=12:release=140,loudnorm=I=-16:TP=-1.5:LRA=7",
            "-ar",
            str(SAMPLE_RATE),
            "-ac",
            "2",
            "-c:a",
            "pcm_s16le",
            str(final_wav),
        ]
    )
    if raw_wav.exists():
        raw_wav.unlink()


def main() -> None:
    if not SOURCE_VO.exists():
        raise FileNotFoundError(f"Source VO MP3 not found: {SOURCE_VO}")

    VO_DIR.mkdir(parents=True, exist_ok=True)
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    TIMELINE_OUT.parent.mkdir(parents=True, exist_ok=True)

    master_wav = VO_DIR / "_master_full.wav"
    print(f"[m16-audio] Mastering existing Norwegian VO from {SOURCE_VO.name} at 1.00x tempo...")
    full_dur = master_full_vo(SOURCE_VO, master_wav)
    print(f"[m16-audio] Mastered full VO duration: {full_dur:.3f}s")

    scenes_out: list[dict[str, Any]] = []
    sfx_cues: list[dict[str, Any]] = []
    cursor_frame = 0

    for idx, sc in enumerate(SCENES_SPEC):
        scene_num = idx + 1
        out_wav = VO_DIR / f"scene-{scene_num}.wav"
        scene_dur_frames = int(sc["durationFrames"])

        if sc["sliceStart"] is None:
            # Scene 8: digital silence wav + voDurationFrames=0 so AudioTrack un-ducks BGM
            sil_n = int(0.10 * SAMPLE_RATE)
            write_stereo_wav(out_wav, [0.0] * sil_n, [0.0] * sil_n)
            vo_dur_sec = 0.0
            vo_frames = 0
            words_with_frames: list[dict[str, Any]] = []
        else:
            s_start = float(sc["sliceStart"])
            s_end = float(sc["sliceEnd"])
            vo_dur_sec = slice_vo_segment(
                master_wav,
                out_wav,
                s_start,
                s_end,
                fade_in=(scene_num > 1),
                fade_out=(scene_num < 7),
            )
            vo_frames = int(round(vo_dur_sec * FPS))
            words_with_frames = []
            for word_text, abs_s, abs_e in sc["words"]:
                rel_start_ms = round(max(0.0, (abs_s - s_start) * 1000.0), 1)
                rel_end_ms = round(max(rel_start_ms + 40.0, (abs_e - s_start) * 1000.0), 1)
                local_start = int(round((rel_start_ms / 1000.0) * FPS))
                local_end = max(local_start + 4, int(round((rel_end_ms / 1000.0) * FPS)))
                words_with_frames.append(
                    {
                        "word": word_text,
                        "spoken": word_text,
                        "startMs": rel_start_ms,
                        "endMs": rel_end_ms,
                        "localStartFrame": local_start,
                        "localEndFrame": local_end,
                        "startFrame": cursor_frame + local_start,
                        "endFrame": cursor_frame + local_end,
                    }
                )

        scenes_out.append(
            {
                "id": sc["id"],
                "index": idx,
                "sceneNumber": scene_num,
                "title": sc["title"],
                "startFrame": cursor_frame,
                "durationFrames": scene_dur_frames,
                "endFrame": cursor_frame + scene_dur_frames,
                "voFile": f"audio/mellom16/vo/scene-{scene_num}.wav",
                "voLeadInFrames": 0,
                "voStartFrame": cursor_frame,
                "voDurationSec": round(vo_dur_sec, 3),
                "voDurationFrames": vo_frames,
                "text": sc["text"],
                "words": words_with_frames,
            }
        )
        print(
            f"  Scene {scene_num}: vo={vo_dur_sec:.3f}s | scene={scene_dur_frames / FPS:.3f}s "
            f"({cursor_frame}..{cursor_frame + scene_dur_frames}) | words={len(words_with_frames)}"
        )

        # Frame-synced tactile SFX choreography
        if scene_num == 1:
            sfx_cues.append({"file": "audio/mellom16/sfx/pop.wav", "frame": cursor_frame + 56, "volume": 0.40, "label": "New home reveal"})
            sfx_cues.append({"file": "audio/mellom16/sfx/impact-thud.wav", "frame": cursor_frame + 132, "volume": 0.52, "label": "Brass bridge lock"})
        elif scene_num == 2:
            sfx_cues.append({"file": "audio/mellom16/sfx/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Cut to bridge loan dossier"})
            sfx_cues.append({"file": "audio/mellom16/sfx/brass-stamp.wav", "frame": cursor_frame + 104, "volume": 0.62, "label": "Brass stamp on mellomfinansiering"})
        elif scene_num == 3:
            sfx_cues.append({"file": "audio/mellom16/sfx/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Cut to 55-day calendar bars"})
            for t_off in (52, 68, 84, 100, 116):
                sfx_cues.append({"file": "audio/mellom16/sfx/tick.wav", "frame": cursor_frame + t_off, "volume": 0.24, "label": "Day counter tick"})
            sfx_cues.append({"file": "audio/mellom16/sfx/impact-thud.wav", "frame": cursor_frame + 132, "volume": 0.48, "label": "55 dager bar crest lock"})
        elif scene_num == 4:
            sfx_cues.append({"file": "audio/mellom16/sfx/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Zoom to 4.5% two-loans tower"})
            sfx_cues.append({"file": "audio/mellom16/sfx/pop.wav", "frame": cursor_frame + 92, "volume": 0.38, "label": "4.5% policy rate highlight"})
            sfx_cues.append({"file": "audio/mellom16/sfx/slice.wav", "frame": cursor_frame + 242, "volume": 0.50, "label": "Two loans yoke clamp"})
            sfx_cues.append({"file": "audio/mellom16/sfx/alert-buzz.wav", "frame": cursor_frame + 276, "volume": 0.42, "label": "Dual loan warning ping"})
        elif scene_num == 5:
            sfx_cues.append({"file": "audio/mellom16/sfx/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Cut to 3-6 month stress test"})
            sfx_cues.append({"file": "audio/mellom16/sfx/pop.wav", "frame": cursor_frame + 118, "volume": 0.36, "label": "Stress test reveal"})
            for m_idx in range(6):
                sfx_cues.append({"file": "audio/mellom16/sfx/tick.wav", "frame": cursor_frame + 206 + m_idx * 24, "volume": 0.28, "label": f"Month {m_idx + 1} double cost stack"})
            sfx_cues.append({"file": "audio/mellom16/sfx/impact-thud.wav", "frame": cursor_frame + 346, "volume": 0.52, "label": "6-month double load lock"})
        elif scene_num == 6:
            sfx_cues.append({"file": "audio/mellom16/sfx/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Cut to smart takeover plan"})
            sfx_cues.append({"file": "audio/mellom16/sfx/ui-tap.wav", "frame": cursor_frame + 82, "volume": 0.46, "label": "Takeover date aligned"})
            sfx_cues.append({"file": "audio/mellom16/sfx/ui-tap.wav", "frame": cursor_frame + 196, "volume": 0.50, "label": "Property valuation verified"})
        elif scene_num == 7:
            sfx_cues.append({"file": "audio/mellom16/sfx/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.48, "label": "Dive to 3D calculator smartphone"})
            sfx_cues.append({"file": "audio/mellom16/sfx/ui-tap.wav", "frame": cursor_frame + 195, "volume": 0.54, "label": "Tap calculator CTA"})
            sfx_cues.append({"file": "audio/mellom16/sfx/riser-clean.wav", "frame": cursor_frame + 218, "volume": 0.42, "label": "End card riser"})
        elif scene_num == 8:
            sfx_cues.append({"file": "audio/mellom16/sfx/ui-tap.wav", "frame": cursor_frame + 28, "volume": 0.44, "label": "End card resolve chime"})

        cursor_frame += scene_dur_frames

    if master_wav.exists():
        master_wav.unlink()

    total_frames = cursor_frame
    total_sec = round(total_frames / FPS, 3)
    sfx_cues = [c for c in sfx_cues if 0 <= c["frame"] < total_frames - 2]

    print("[m16-audio] Generating tactile architectural SFX WAVs...")
    generate_sfx()
    print(f"[m16-audio] Generating 100 BPM Scandinavian editorial bed ({total_sec:.2f}s)...")
    generate_editorial_bgm(total_sec)

    timeline = {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalFrames": total_frames,
        "totalDurationSec": total_sec,
        "voice": "elevenlabs:VID-16_mellomfinansiering__VO.mp3:1.00x",
        "bgmFile": "audio/mellom16/bgm-editorial.wav",
        "scenes": scenes_out,
        "sfxCues": sfx_cues,
    }

    TIMELINE_OUT.write_text(json.dumps(timeline, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"[m16-audio] Done! Total duration: {total_sec:.3f}s ({total_frames} frames @ {FPS}fps), sfxCues={len(sfx_cues)}")
    print(f"[m16-audio] Wrote {TIMELINE_OUT}")


if __name__ == "__main__":
    main()
