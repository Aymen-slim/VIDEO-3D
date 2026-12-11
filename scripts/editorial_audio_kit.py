"""
Shared Norwegian Bokmål Audio Mastering, Existing-VO Slicing, Editorial 100 BPM BGM
& Tactile SFX Kit for VurderBoligen.no 3D Editorial Reels.

Shared assets live in:
  - public/audio/kit/bgm-editorial.wav
  - public/audio/kit/sfx/{impact-thud,brass-stamp,slice,pop,alert-buzz,whoosh-fast,tick,ui-tap,riser-clean}.wav
"""

from __future__ import annotations

import json
import math
import random
import struct
import subprocess
import wave
from pathlib import Path
from typing import Any, Callable

FPS = 60
SAMPLE_RATE = 48000

SHARED_SFX_NAMES = (
    "impact-thud.wav",
    "brass-stamp.wav",
    "slice.wav",
    "pop.wav",
    "alert-buzz.wav",
    "whoosh-fast.wav",
    "tick.wav",
    "ui-tap.wav",
    "riser-clean.wav",
)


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


def write_silence_wav(path: Path, duration_sec: float = 0.10) -> None:
    n = max(1, int(round(duration_sec * SAMPLE_RATE)))
    zeros = [0.0] * n
    write_stereo_wav(path, zeros, zeros)


def master_vo_wav(src_path: Path, out_wav: Path, tempo: float = 1.0) -> float:
    """Broadcast-master VO (highpass 80Hz, presence EQ, compressor, loudnorm -15 LUFS)."""
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    filters = []
    if abs(tempo - 1.0) >= 1e-4:
        filters.append(f"atempo={tempo:.3f}")
    filters.extend(
        [
            "highpass=f=80",
            "equalizer=f=220:t=q:w=1.2:g=1.6",
            "equalizer=f=3400:t=q:w=1.3:g=2.4",
            "equalizer=f=8800:t=q:w=0.9:g=1.6",
            "acompressor=threshold=-17dB:ratio=3.4:attack=6:release=95:makeup=2",
            "loudnorm=I=-15:TP=-1.5:LRA=6",
        ]
    )
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            str(src_path),
            "-af",
            ",".join(filters),
            "-ar",
            str(SAMPLE_RATE),
            "-ac",
            "2",
            "-c:a",
            "pcm_s16le",
            str(out_wav),
        ]
    )
    return ffprobe_duration(out_wav)


def slice_vo_segment(
    master_wav: Path,
    out_wav: Path,
    start_sec: float,
    end_sec: float,
    fade_in: bool = True,
    fade_out: bool = True,
    fade_sec: float = 0.012,
) -> float:
    """Slice a mastered WAV cleanly at silence midpoints with optional short edge fades."""
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    dur = max(0.05, end_sec - start_sec)
    filters = []
    if fade_in:
        filters.append(f"afade=t=in:st=0:d={fade_sec:.4f}")
    if fade_out:
        filters.append(f"afade=t=out:st={max(0.0, dur - fade_sec):.4f}:d={fade_sec:.4f}")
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


def generate_sfx_pack(sfx_dir: Path, seed: int = 2027) -> None:
    """Synthesize all 9 tactile architectural Scandinavian editorial SFX WAVs."""
    sfx_dir.mkdir(parents=True, exist_ok=True)
    rng = random.Random(seed)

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
    write_stereo_wav(sfx_dir / "impact-thud.wav", l_buf, r_buf)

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
    write_stereo_wav(sfx_dir / "brass-stamp.wav", l_buf, r_buf)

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
    write_stereo_wav(sfx_dir / "slice.wav", l_buf, r_buf)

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
    write_stereo_wav(sfx_dir / "pop.wav", buf, buf)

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
    write_stereo_wav(sfx_dir / "alert-buzz.wav", buf, buf)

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
    write_stereo_wav(sfx_dir / "whoosh-fast.wav", l_buf, r_buf)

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
    write_stereo_wav(sfx_dir / "tick.wav", buf, buf)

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
    write_stereo_wav(sfx_dir / "ui-tap.wav", buf, buf)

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
    write_stereo_wav(sfx_dir / "riser-clean.wav", l_buf, r_buf)


def generate_editorial_bgm(
    out_wav: Path, duration_sec: float = 62.0, seed: int = 2027
) -> None:
    """
    Generate the 100 BPM Scandinavian editorial instrumental bed
    (Gmaj7 -> Em9 -> Cmaj7 -> D6/9) with warm upright bass, felt piano/marimba plucks, and soft pulse.
    """
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    raw_wav = out_wav.with_name(out_wav.stem + "-raw.wav")

    bpm = 100.0
    beat_sec = 60.0 / bpm
    bar_sec = beat_sec * 4.0
    total_dur = max(44.0, duration_sec + 3.0)
    n = int(total_dur * SAMPLE_RATE)

    chords = [
        {"bass": 98.00, "arp": [293.66, 392.00, 493.88, 587.33, 739.99, 587.33, 493.88, 392.00], "pad": [196.00, 246.94, 369.99]},
        {"bass": 82.41, "arp": [329.63, 392.00, 493.88, 587.33, 739.99, 587.33, 493.88, 392.00], "pad": [164.81, 246.94, 329.63]},
        {"bass": 65.41, "arp": [261.63, 329.63, 392.00, 493.88, 659.25, 493.88, 392.00, 329.63], "pad": [130.81, 246.94, 329.63]},
        {"bass": 73.42, "arp": [293.66, 369.99, 440.00, 587.33, 659.25, 587.33, 440.00, 369.99], "pad": [146.83, 220.00, 329.63]},
    ]

    try:
        import numpy as np  # type: ignore

        t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
        left = np.zeros(n, dtype=np.float64)
        right = np.zeros(n, dtype=np.float64)
        total_bars = int(math.ceil(total_dur / bar_sec))
        rng = np.random.default_rng(seed)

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
    except ImportError:
        l_p = [0.0] * n
        r_p = [0.0] * n
        for i in range(n):
            tv = i / SAMPLE_RATE
            bar_idx = int(tv / bar_sec)
            bt = tv - bar_idx * bar_sec
            ch = chords[bar_idx % len(chords)]
            step = int((bt / (0.5 * beat_sec)) % 8)
            st = bt % (0.5 * beat_sec)
            pluck = math.sin(2.0 * math.pi * ch["arp"][step] * st) * math.exp(-st * 12.0) * 0.09
            bass = math.sin(2.0 * math.pi * ch["bass"] * bt) * math.exp(-bt * 1.8) * 0.22
            fade = min(1.0, tv / 0.4) * min(1.0, (total_dur - tv) / 1.4)
            v = math.tanh((pluck + bass) * fade * 1.2) * 0.85
            l_p[i] = v
            r_p[i] = v
        write_stereo_wav(raw_wav, l_p, r_p)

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
            str(out_wav),
        ]
    )
    if raw_wav.exists():
        raw_wav.unlink()


def ensure_shared_audio_kit(
    root: Path, duration_sec: float = 62.0, seed: int = 2027
) -> None:
    """Ensure `public/audio/kit/bgm-editorial.wav` and all 9 `public/audio/kit/sfx/*.wav` exist."""
    kit_dir = root / "public" / "audio" / "kit"
    bgm_wav = kit_dir / "bgm-editorial.wav"
    sfx_dir = kit_dir / "sfx"

    if not all((sfx_dir / name).exists() for name in SHARED_SFX_NAMES):
        generate_sfx_pack(sfx_dir, seed=seed)

    if not bgm_wav.exists():
        generate_editorial_bgm(bgm_wav, duration_sec=duration_sec, seed=seed)


def build_timeline_from_existing_vo(
    source_vo: Path,
    scenes_spec: list[dict[str, Any]],
    sfx_cues_builder: Callable[[int, int, int, str], list[dict[str, Any]]],
    vo_dir: Path,
    vo_rel_dir: str,
    timeline_out: Path,
    voice_label: str,
    bgm_rel_path: str = "audio/kit/bgm-editorial.wav",
    sfx_rel_dir: str = "audio/kit/sfx",
    kit_root: Path | None = None,
) -> dict[str, Any]:
    """
    Master & slice an existing VO file into per-scene WAVs, map word boundaries to 60fps,
    ensure shared BGM/SFX exist in `public/audio/kit/`, and write `<slug>-timeline.json`.
    """
    if not source_vo.exists():
        raise FileNotFoundError(f"Source VO not found: {source_vo}")

    vo_dir.mkdir(parents=True, exist_ok=True)
    timeline_out.parent.mkdir(parents=True, exist_ok=True)

    master_wav = vo_dir / "_master_full.wav"
    master_vo_wav(source_vo, master_wav, tempo=1.0)

    scenes_out: list[dict[str, Any]] = []
    sfx_cues: list[dict[str, Any]] = []
    cursor_frame = 0

    for idx, sc in enumerate(scenes_spec):
        scene_num = idx + 1
        out_wav = vo_dir / f"scene-{scene_num}.wav"
        scene_dur_frames = int(sc["durationFrames"])

        if sc.get("sliceStart") is None:
            write_silence_wav(out_wav, 0.10)
            vo_dur_sec = 0.0
            vo_frames = 0
            words_with_frames: list[dict[str, Any]] = []
        else:
            s_start = float(sc["sliceStart"])
            s_end = float(sc["sliceEnd"])
            has_next_vo = (
                idx + 1 < len(scenes_spec) and scenes_spec[idx + 1].get("sliceStart") is not None
            )
            vo_dur_sec = slice_vo_segment(
                master_wav,
                out_wav,
                s_start,
                s_end,
                fade_in=(scene_num > 1),
                fade_out=has_next_vo,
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
                "voFile": f"{vo_rel_dir}/scene-{scene_num}.wav",
                "voLeadInFrames": 0,
                "voStartFrame": cursor_frame,
                "voDurationSec": round(vo_dur_sec, 3),
                "voDurationFrames": vo_frames,
                "text": sc["text"],
                "words": words_with_frames,
            }
        )

        sfx_cues.extend(sfx_cues_builder(scene_num, cursor_frame, scene_dur_frames, sfx_rel_dir))
        cursor_frame += scene_dur_frames

    if master_wav.exists():
        master_wav.unlink()

    total_frames = cursor_frame
    total_sec = round(total_frames / FPS, 3)
    sfx_cues = [c for c in sfx_cues if 0 <= c["frame"] < total_frames - 2]

    if kit_root is not None:
        ensure_shared_audio_kit(kit_root, duration_sec=max(62.0, total_sec + 3.0))

    timeline = {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalFrames": total_frames,
        "totalDurationSec": total_sec,
        "voice": voice_label,
        "bgmFile": bgm_rel_path,
        "scenes": scenes_out,
        "sfxCues": sfx_cues,
    }
    timeline_out.write_text(json.dumps(timeline, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return timeline
