"""
Studio Audio, Word-Boundary Alignment, Procedural BGM & SFX Pipeline
for VurderBoligen.no 3D Motion-Design Promo (Norwegian Bokmål, 60fps).

Generates:
  - public/audio/vo/scene-1.wav ... scene-6.wav  (48kHz stereo mastered Norwegian VO)
  - public/audio/bgm-bed.wav                     (96 BPM moody Nordic documentary hip-hop/ambient bed)
  - public/audio/sfx/*.wav                       (whoosh, laser-hum, tick, stamp, radar-ping, ui-tap, riser)
  - src/timeline.json                            (frame-accurate 60fps scene, word, and SFX cue sheet)
"""

from __future__ import annotations

import asyncio
import inspect
import json
import math
import os
import random
import re
import struct
import subprocess
import sys
import wave
from pathlib import Path
from typing import Any

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_AUDIO = ROOT / "public" / "audio"
VO_DIR = PUBLIC_AUDIO / "vo"
SFX_DIR = PUBLIC_AUDIO / "sfx"
TIMELINE_OUT = ROOT / "src" / "timeline.json"

FPS = 60
SAMPLE_RATE = 48000
VOICE = "nb-NO-FinnNeural"
TEMPO = 1.04  # Confident documentary commercial pace (applied cleanly in FFmpeg + timestamp scale)

SCENES: list[dict[str, Any]] = [
    {
        "id": "scene-1-hook",
        "title": "Hook — Enebolig & Laser Boundary",
        "voText": "Mange norske boligeiere tror de må pusse opp før de selger boligen sin.",
        "leadInSec": 0.25,
        "tailPadSec": 0.15,
    },
    {
        "id": "scene-2-renovation",
        "title": "The Renovation Trap — 400 000+ kr",
        "voText": "Men å bruke over fire hundre tusen kroner på håndverkere gir sjelden pengene tilbake.",
        "leadInSec": 0.20,
        "tailPadSec": 0.15,
    },
    {
        "id": "scene-3-plot-value",
        "title": "Hidden Plot Value — +38 % Tomteverdi",
        "voText": "Eldre familieboliger og store tomter har ofte trettiåtte prosent høyere verdi enn eieren tror.",
        "leadInSec": 0.20,
        "tailPadSec": 0.15,
    },
    {
        "id": "scene-4-norway-growth",
        "title": "Norway Map & 10-Year Growth",
        "voText": "Med fem komma fem prosent årlig prisvekst kan seks komma fem millioner bli over elleve millioner om ti år.",
        "leadInSec": 0.22,
        "tailPadSec": 0.25,
    },
    {
        "id": "scene-5-phone-ui",
        "title": "3D Smartphone UI — VurderBoligen.no",
        "voText": "På vurderboligen punktum no sjekker du boligverdien på sekunder, og finner riktig megler for ditt område.",
        "leadInSec": 0.22,
        "tailPadSec": 0.20,
    },
    {
        "id": "scene-6-endcard",
        "title": "End Card CTA — VurderBoligen.no",
        "voText": "Få gratis og uforpliktende verdivurdering i dag på vurderboligen punktum no.",
        "leadInSec": 0.25,
        "tailPadSec": 1.25,
    },
]

# Spoken-phrase -> crisp agency caption display mapping (preserves exact merged startMs..endMs)
DISPLAY_PHRASE_REPLACEMENTS: list[tuple[list[str], str]] = [
    (["fire", "hundre", "tusen", "kroner"], "400 000+ kr"),
    (["trettiåtte", "prosent"], "38 %"),
    (["tretti", "åtte", "prosent"], "38 %"),
    (["fem", "komma", "fem", "prosent"], "5,5 %"),
    (["seks", "komma", "fem", "millioner"], "6,5 mill."),
    (["elleve", "millioner"], "11 mill."),
    (["ti", "år"], "10 år"),
    (["vurderboligen", "punktum", "no"], "vurderboligen.no"),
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


def normalize_token(word: str) -> str:
    return re.sub(r"[^\wæøåÆØÅ]+", "", word).lower()


def merge_display_words(raw_words: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Merge multi-word spoken numbers/URLs into crisp display captions with exact timestamps."""
    out: list[dict[str, Any]] = []
    i = 0
    n = len(raw_words)
    while i < n:
        matched = False
        for seq, replacement in DISPLAY_PHRASE_REPLACEMENTS:
            m = len(seq)
            if i + m <= n:
                window = [normalize_token(raw_words[i + k]["word"]) for k in range(m)]
                if window == seq:
                    # Preserve trailing punctuation from the last token if any
                    last_raw = raw_words[i + m - 1]["word"]
                    trailing = ""
                    match_p = re.search(r"([.,!?]+)$", last_raw)
                    if match_p:
                        trailing = match_p.group(1)
                    out.append(
                        {
                            "word": replacement + trailing,
                            "spoken": " ".join(raw_words[i + k]["word"] for k in range(m)),
                            "startMs": raw_words[i]["startMs"],
                            "endMs": raw_words[i + m - 1]["endMs"],
                        }
                    )
                    i += m
                    matched = True
                    break
        if not matched:
            w = raw_words[i]
            out.append(
                {
                    "word": w["word"],
                    "spoken": w["word"],
                    "startMs": w["startMs"],
                    "endMs": w["endMs"],
                }
            )
            i += 1
    return out


async def synthesize_scene_edge_tts(text: str, raw_mp3: Path) -> list[dict[str, Any]]:
    sig = inspect.signature(edge_tts.Communicate.__init__)
    last_err: Exception | None = None

    for attempt in range(1, 8):
        try:
            kwargs: dict[str, Any] = {
                "text": text,
                "voice": VOICE,
            }
            if "boundary" in sig.parameters:
                kwargs["boundary"] = "WordBoundary"

            comm = edge_tts.Communicate(**kwargs)
            words: list[dict[str, Any]] = []
            audio_chunks = bytearray()

            async for chunk in comm.stream():
                ctype = chunk.get("type")
                if ctype == "audio":
                    audio_chunks.extend(chunk["data"])
                elif ctype == "WordBoundary":
                    # Edge TTS offset/duration are in 100-nanosecond ticks (1 ms = 10,000 ticks)
                    offset_ms = (chunk["offset"] / 10000.0) / TEMPO
                    dur_ms = (chunk["duration"] / 10000.0) / TEMPO
                    words.append(
                        {
                            "word": chunk["text"],
                            "startMs": round(offset_ms, 1),
                            "endMs": round(offset_ms + dur_ms, 1),
                        }
                    )

            if len(audio_chunks) > 512:
                raw_mp3.write_bytes(bytes(audio_chunks))
                return words
            raise RuntimeError("Empty audio received")
        except Exception as exc:
            last_err = exc
            wait_s = 1.2 * attempt
            print(f"    [retry {attempt}/7] Edge TTS transient error ({type(exc).__name__}), waiting {wait_s:.1f}s...")
            await asyncio.sleep(wait_s)

    raise RuntimeError(f"Edge TTS failed after retries: {last_err}")


def fallback_word_timings(text: str, duration_sec: float) -> list[dict[str, Any]]:
    """Fallback proportional word timings if a TTS engine omits WordBoundary events."""
    tokens = text.split()
    weights = [max(2, len(re.sub(r"[^\wæøåÆØÅ]", "", t))) for t in tokens]
    total_w = sum(weights)
    usable_ms = max(200.0, (duration_sec - 0.12) * 1000.0)
    cursor = 40.0
    words = []
    for tok, w in zip(tokens, weights):
        dur = usable_ms * (w / total_w)
        words.append(
            {
                "word": tok,
                "startMs": round(cursor, 1),
                "endMs": round(cursor + dur * 0.92, 1),
            }
        )
        cursor += dur
    return words


def master_vo_wav(raw_mp3: Path, out_wav: Path) -> float:
    """Apply crisp commercial VO tempo, EQ, gentle compression, loudness normalization, 48kHz stereo WAV."""
    af = (
        f"atempo={TEMPO:.3f},"
        "highpass=f=75,"
        "equalizer=f=210:t=q:w=1.2:g=1.8,"
        "equalizer=f=3200:t=q:w=1.4:g=2.2,"
        "equalizer=f=8500:t=q:w=0.9:g=1.5,"
        "acompressor=threshold=-18dB:ratio=3.2:attack=8:release=110:makeup=2,"
        "loudnorm=I=-15:TP=-1.5:LRA=6"
    )
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            str(raw_mp3),
            "-af",
            af,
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


def write_mono_wav(path: Path, samples: list[float]) -> None:
    write_stereo_wav(path, samples, samples)


def generate_sfx() -> None:
    """Synthesize clean, modern agency motion-design SFX WAVs."""
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    rng = random.Random(42)

    # 1. Soft dark whoosh (0.52s) — filtered noise sweep + subtle sub pitch drop
    dur = 0.52
    n = int(dur * SAMPLE_RATE)
    left = [0.0] * n
    right = [0.0] * n
    lp_l = 0.0
    lp_r = 0.0
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        u = t / dur
        env = math.sin(math.pi * u) ** 1.65
        # Band-swept air texture
        cutoff = 180.0 + 1800.0 * math.sin(math.pi * u) ** 2.2
        alpha = min(0.95, 2.0 * math.pi * cutoff / SAMPLE_RATE)
        nl = rng.uniform(-1.0, 1.0)
        nr = rng.uniform(-1.0, 1.0)
        lp_l += alpha * (nl - lp_l)
        lp_r += alpha * (nr - lp_r)
        # Sub-drop body (135Hz -> 42Hz)
        freq = 135.0 * (0.31 ** u)
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        sub = math.sin(phase) * math.exp(-u * 3.8) * 0.42
        left[i] = (lp_l * 0.55 * env + sub) * 0.85
        right[i] = (lp_r * 0.55 * env + sub) * 0.85
    write_stereo_wav(SFX_DIR / "whoosh.wav", left, right)

    # 2. Emerald laser hum (2.4s) — crystalline synth beam + gentle harmonic sweep
    dur = 2.4
    n = int(dur * SAMPLE_RATE)
    left = [0.0] * n
    right = [0.0] * n
    p1 = p2 = p3 = 0.0
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        u = t / dur
        attack = min(1.0, t / 0.14)
        release = min(1.0, (dur - t) / 0.35)
        env = attack * release
        f_base = 110.0 + 38.0 * math.sin(u * math.pi)
        p1 += 2.0 * math.pi * f_base / SAMPLE_RATE
        p2 += 2.0 * math.pi * (f_base * 2.998) / SAMPLE_RATE
        p3 += 2.0 * math.pi * (880.0 + 260.0 * u) / SAMPLE_RATE
        hum = 0.32 * math.sin(p1) + 0.16 * math.sin(p2) + 0.09 * math.sin(p3)
        crackle = rng.uniform(-1.0, 1.0)
        lp += 0.08 * (crackle - lp)
        sparkle = (crackle - lp) * 0.08 * (0.5 + 0.5 * math.sin(2.0 * math.pi * 19.0 * t))
        pan = 0.25 * math.sin(2.0 * math.pi * 0.6 * t)
        val = (hum + sparkle) * env * 0.72
        left[i] = val * (1.0 - pan)
        right[i] = val * (1.0 + pan)
    write_stereo_wav(SFX_DIR / "laser-hum.wav", left, right)

    # 3. Mechanical odometer tick (0.045s) — crisp luxury watch / counter click
    dur = 0.045
    n = int(dur * SAMPLE_RATE)
    samples = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 155.0)
        click = (
            0.55 * math.sin(2.0 * math.pi * 1650.0 * t)
            + 0.35 * math.sin(2.0 * math.pi * 3400.0 * t)
            + 0.25 * rng.uniform(-1.0, 1.0) * math.exp(-t * 320.0)
        )
        samples[i] = click * env * 0.7
    write_mono_wav(SFX_DIR / "tick.wav", samples)

    # 4. Invoice checkmark pop / stamp (0.20s) — refined muted wood/amber knock
    dur = 0.20
    n = int(dur * SAMPLE_RATE)
    samples = [0.0] * n
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        freq = 540.0 * math.exp(-t * 18.0) + 165.0
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        env = math.exp(-t * 28.0) * min(1.0, t / 0.004)
        tone = math.sin(phase) * 0.6 + math.sin(phase * 2.0) * 0.2
        samples[i] = tone * env * 0.78
    write_mono_wav(SFX_DIR / "stamp.wav", samples)

    # 5. Radar / map beacon ping (1.15s) — lush emerald harmonic pulse
    dur = 1.15
    n = int(dur * SAMPLE_RATE)
    left = [0.0] * n
    right = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.012) * math.exp(-t * 3.4)
        # D5 + A5 fifth chord shimmer
        s1 = math.sin(2.0 * math.pi * 587.33 * t)
        s2 = math.sin(2.0 * math.pi * 880.00 * t) * math.exp(-t * 1.4)
        s3 = math.sin(2.0 * math.pi * 1174.66 * t) * math.exp(-t * 2.8)
        sub = math.sin(2.0 * math.pi * 146.83 * t) * math.exp(-t * 4.2)
        val = (0.42 * s1 + 0.25 * s2 + 0.14 * s3 + 0.28 * sub) * env * 0.75
        left[i] = val * (1.0 + 0.15 * math.sin(2.0 * math.pi * 2.5 * t))
        right[i] = val * (1.0 - 0.15 * math.sin(2.0 * math.pi * 2.5 * t))
    write_stereo_wav(SFX_DIR / "radar-ping.wav", left, right)

    # 6. iPhone UI tap + soft confirmation chime (0.26s)
    dur = 0.26
    n = int(dur * SAMPLE_RATE)
    samples = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        # Tactile glass tap at t=0
        tap = math.sin(2.0 * math.pi * 1180.0 * t) * math.exp(-t * 120.0) * 0.55
        # Soft two-note Nordic chime (A5 -> D6)
        chime1 = math.sin(2.0 * math.pi * 880.0 * t) * math.exp(-t * 16.0) * 0.35
        t2 = max(0.0, t - 0.055)
        chime2 = (
            math.sin(2.0 * math.pi * 1174.66 * t2) * math.exp(-t2 * 14.0) * 0.38
            if t >= 0.055
            else 0.0
        )
        samples[i] = (tap + chime1 + chime2) * 0.85
    write_mono_wav(SFX_DIR / "ui-tap.wav", samples)

    # 7. End-card riser swell (1.65s) — deep sub rise + shimmer bloom into resolve chord
    dur = 1.65
    n = int(dur * SAMPLE_RATE)
    left = [0.0] * n
    right = [0.0] * n
    p_sub = 0.0
    lp_l = lp_r = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        u = t / dur
        rise_env = (u ** 2.2) * min(1.0, (dur - t) / 0.08)
        f_sub = 55.0 + 91.83 * (u ** 1.6)
        p_sub += 2.0 * math.pi * f_sub / SAMPLE_RATE
        sub = math.sin(p_sub) * 0.45 * rise_env
        # Filtered air shimmer
        cutoff = 250.0 + 3600.0 * (u ** 2.4)
        alpha = min(0.95, 2.0 * math.pi * cutoff / SAMPLE_RATE)
        lp_l += alpha * (rng.uniform(-1.0, 1.0) - lp_l)
        lp_r += alpha * (rng.uniform(-1.0, 1.0) - lp_r)
        # Warm harmonic pad fifth
        pad = (
            0.22 * math.sin(2.0 * math.pi * 293.66 * t)
            + 0.16 * math.sin(2.0 * math.pi * 440.00 * t)
            + 0.10 * math.sin(2.0 * math.pi * 587.33 * t)
        ) * (u ** 1.7) * min(1.0, (dur - t) / 0.12)
        left[i] = (sub + lp_l * 0.32 * rise_env + pad) * 0.82
        right[i] = (sub + lp_r * 0.32 * rise_env + pad) * 0.82
    write_stereo_wav(SFX_DIR / "riser.wav", left, right)


def generate_bgm_bed(duration_sec: float) -> None:
    """
    Generate a moody, understated 96 BPM Nordic documentary hip-hop / ambient bed
    in D minor (Dm9 -> Bbmaj7 -> Gm9 -> A7sus4), mastered cleanly with FFmpeg.
    """
    raw_wav = PUBLIC_AUDIO / "bgm-bed-raw.wav"
    final_wav = PUBLIC_AUDIO / "bgm-bed.wav"

    bpm = 96.0
    beat_sec = 60.0 / bpm  # 0.625s per beat, 2.5s per bar
    bar_sec = beat_sec * 4.0
    total_dur = max(42.0, duration_sec + 3.0)
    n = int(total_dur * SAMPLE_RATE)

    # Chord progression (4-bar loop): Dm9, Bbmaj7, Gm9, A7sus4
    chords = [
        {"bass": 73.42, "notes": [146.83, 174.61, 220.00, 261.63, 329.63]},  # Dm9
        {"bass": 58.27, "notes": [116.54, 174.61, 220.00, 293.66, 349.23]},  # Bbmaj7
        {"bass": 49.00, "notes": [146.83, 196.00, 233.08, 293.66, 349.23]},  # Gm9
        {"bass": 55.00, "notes": [146.83, 164.81, 220.00, 293.66, 329.63]},  # A7sus4
    ]

    try:
        import numpy as np  # type: ignore

        t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
        left = np.zeros(n, dtype=np.float64)
        right = np.zeros(n, dtype=np.float64)

        total_bars = int(math.ceil(total_dur / bar_sec))
        rng = np.random.default_rng(1337)

        for bar_idx in range(total_bars):
            chord = chords[bar_idx % len(chords)]
            bar_start = bar_idx * bar_sec
            s0 = int(bar_start * SAMPLE_RATE)
            s1 = min(n, int((bar_start + bar_sec) * SAMPLE_RATE))
            if s0 >= n:
                break
            bt = (np.arange(s1 - s0, dtype=np.float64)) / SAMPLE_RATE

            # Warm felt-Rhodes chord sustain with subtle analog drift & slow LFO
            chord_env = np.minimum(1.0, bt / 0.045) * np.exp(-bt * 0.55)
            pad_env = np.minimum(1.0, bt / 0.45) * np.minimum(1.0, (bar_sec - bt) / 0.45)

            rhodes_l = np.zeros_like(bt)
            rhodes_r = np.zeros_like(bt)
            for idx, freq in enumerate(chord["notes"]):
                detune = 1.0 + (idx - 2) * 0.0008
                lfo = 1.0 + 0.0012 * np.sin(2.0 * np.pi * 0.85 * bt + idx)
                phase = 2.0 * np.pi * freq * detune * bt
                # Warm Rhodes bell + mellow fundamental
                voice = (
                    0.72 * np.sin(phase * lfo)
                    + 0.18 * np.sin(phase * 2.0) * np.exp(-bt * 2.4)
                    + 0.07 * np.sin(phase * 3.0) * np.exp(-bt * 4.5)
                )
                pan = -0.32 + 0.16 * idx
                rhodes_l += voice * (1.0 - pan)
                rhodes_r += voice * (1.0 + pan)

            left[s0:s1] += rhodes_l * chord_env * 0.085
            right[s0:s1] += rhodes_r * chord_env * 0.085

            # Deep moody Nordic sub-bass (clean sine + soft 2nd harmonic warmth)
            bass_env = np.minimum(1.0, bt / 0.03) * np.exp(-bt * 0.38)
            bf = chord["bass"]
            bass = (
                0.85 * np.sin(2.0 * np.pi * bf * bt)
                + 0.18 * np.sin(2.0 * np.pi * (bf * 2.0) * bt)
            ) * bass_env * 0.22
            left[s0:s1] += bass
            right[s0:s1] += bass

            # Ethereal twilight pad (octave up, very soft)
            pad_f = chord["notes"][2] * 2.0
            pad_sig = (
                0.5 * np.sin(2.0 * np.pi * pad_f * bt)
                + 0.35 * np.sin(2.0 * np.pi * (pad_f * 1.003) * bt + 0.9)
            ) * pad_env * 0.042
            left[s0:s1] += pad_sig * 0.95
            right[s0:s1] += pad_sig * 1.05

            # Minimalist 96 BPM documentary boom-bap percussion (starts gently at bar 0)
            # Kick beats at 0.0, 1.75, 2.5 (subtle syncopated groove)
            for kb in (0.0, 1.75, 2.5):
                k_start = int((bar_start + kb * beat_sec) * SAMPLE_RATE)
                k_len = int(0.24 * SAMPLE_RATE)
                k_end = min(n, k_start + k_len)
                if k_start < n:
                    kt = np.arange(k_end - k_start, dtype=np.float64) / SAMPLE_RATE
                    k_freq = 44.0 + 96.0 * np.exp(-kt * 32.0)
                    k_phase = 2.0 * np.pi * np.cumsum(k_freq) / SAMPLE_RATE
                    kick = np.sin(k_phase) * np.exp(-kt * 13.0) * 0.34
                    left[k_start:k_end] += kick
                    right[k_start:k_end] += kick

            # Tight understated rim/snare on beats 1.0 and 3.0
            for sb in (1.0, 3.0):
                sn_start = int((bar_start + sb * beat_sec) * SAMPLE_RATE)
                sn_len = int(0.14 * SAMPLE_RATE)
                sn_end = min(n, sn_start + sn_len)
                if sn_start < n:
                    st = np.arange(sn_end - sn_start, dtype=np.float64) / SAMPLE_RATE
                    noise = rng.uniform(-1.0, 1.0, size=sn_end - sn_start)
                    rim = (
                        0.45 * np.sin(2.0 * np.pi * 240.0 * st) * np.exp(-st * 38.0)
                        + 0.38 * noise * np.exp(-st * 28.0)
                    ) * 0.16
                    left[sn_start:sn_end] += rim * 0.92
                    right[sn_start:sn_end] += rim * 1.08

            # Soft brushed 8th-note hi-hats with micro-swing
            for h_idx in range(8):
                swing = 0.025 if h_idx % 2 == 1 else 0.0
                h_start = int((bar_start + (h_idx * 0.5 + swing) * beat_sec) * SAMPLE_RATE)
                h_len = int(0.055 * SAMPLE_RATE)
                h_end = min(n, h_start + h_len)
                if h_start < n:
                    ht = np.arange(h_end - h_start, dtype=np.float64) / SAMPLE_RATE
                    noise = rng.uniform(-1.0, 1.0, size=h_end - h_start)
                    # Simple high-pass difference for crisp airy hat
                    hp = np.diff(noise, prepend=0.0)
                    accent = 1.0 if h_idx % 2 == 0 else 0.55
                    hat = hp * np.exp(-ht * 68.0) * 0.045 * accent
                    left[h_start:h_end] += hat * 1.15
                    right[h_start:h_end] += hat * 0.85

        # Gentle fade-in and fade-out
        fade_in = np.minimum(1.0, t / 0.8)
        fade_out = np.minimum(1.0, (total_dur - t) / 1.8)
        env = fade_in * fade_out
        left = np.tanh(left * env * 1.35) * 0.85
        right = np.tanh(right * env * 1.35) * 0.85

        interleaved = np.empty(n * 2, dtype=np.int16)
        interleaved[0::2] = np.clip(left * 32767.0, -32767, 32767).astype(np.int16)
        interleaved[1::2] = np.clip(right * 32767.0, -32767, 32767).astype(np.int16)
        with wave.open(str(raw_wav), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(SAMPLE_RATE)
            wf.writeframes(interleaved.tobytes())

    except ImportError:
        # Pure-Python fallback if numpy is not installed
        left_p = [0.0] * n
        right_p = [0.0] * n
        rng_p = random.Random(1337)
        for i in range(n):
            t_val = i / SAMPLE_RATE
            bar_idx = int(t_val / bar_sec)
            bt = t_val - bar_idx * bar_sec
            chord = chords[bar_idx % len(chords)]
            c_env = min(1.0, bt / 0.05) * math.exp(-bt * 0.55)
            val_l = 0.0
            val_r = 0.0
            for idx, freq in enumerate(chord["notes"]):
                s = math.sin(2.0 * math.pi * freq * bt) * c_env * 0.075
                val_l += s * (1.0 - (idx - 2) * 0.08)
                val_r += s * (1.0 + (idx - 2) * 0.08)
            bass = math.sin(2.0 * math.pi * chord["bass"] * bt) * math.exp(-bt * 0.4) * 0.22
            beat_pos = (bt / beat_sec) % 1.0
            k_t = beat_pos * beat_sec
            kick = math.sin(2.0 * math.pi * (48.0 + 70.0 * math.exp(-k_t * 28.0)) * k_t) * math.exp(-k_t * 14.0) * 0.25 if int(bt / beat_sec) in (0, 2) else 0.0
            hat = rng_p.uniform(-1.0, 1.0) * math.exp(-((bt % (beat_sec * 0.5)) * 75.0)) * 0.025
            fade = min(1.0, t_val / 0.8) * min(1.0, (total_dur - t_val) / 1.8)
            left_p[i] = math.tanh((val_l + bass + kick + hat) * fade * 1.2) * 0.85
            right_p[i] = math.tanh((val_r + bass + kick + hat) * fade * 1.2) * 0.85
        write_stereo_wav(raw_wav, left_p, right_p)

    # Warm analog master bus with FFmpeg (warm lowpass at 9.5kHz so VO cuts through cleanly)
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            str(raw_wav),
            "-af",
            "lowpass=f=9200,highpass=f=32,aecho=0.8:0.7:42:0.18,acompressor=threshold=-14dB:ratio=2.4:attack=15:release=180,loudnorm=I=-16:TP=-1.5:LRA=8",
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


async def main() -> None:
    retime_only = "--retime" in sys.argv
    VO_DIR.mkdir(parents=True, exist_ok=True)
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    TIMELINE_OUT.parent.mkdir(parents=True, exist_ok=True)

    existing_scenes: dict[str, Any] = {}
    if retime_only and TIMELINE_OUT.exists():
        prev = json.loads(TIMELINE_OUT.read_text(encoding="utf-8"))
        for ps in prev.get("scenes", []):
            existing_scenes[ps["id"]] = ps
        print("[audio] Retiming timeline.json from existing mastered WAVs + word boundaries...")
    else:
        print(f"[audio] Generating Norwegian Bokmål VO with edge-tts ({VOICE})...")
    scenes_out: list[dict[str, Any]] = []
    sfx_cues: list[dict[str, Any]] = []
    cursor_frame = 0

    for idx, sc in enumerate(SCENES):
        scene_num = idx + 1
        raw_mp3 = VO_DIR / f"scene-{scene_num}-raw.mp3"
        final_wav = VO_DIR / f"scene-{scene_num}.wav"

        if retime_only and sc["id"] in existing_scenes and final_wav.exists():
            vo_dur_sec = ffprobe_duration(final_wav)
            merged_words = existing_scenes[sc["id"]]["words"]
        else:
            raw_words = await synthesize_scene_edge_tts(sc["voText"], raw_mp3)
            await asyncio.sleep(0.8)
            vo_dur_sec = master_vo_wav(raw_mp3, final_wav)
            if raw_mp3.exists():
                raw_mp3.unlink()

            if not raw_words:
                print(f"[audio] Warning: No WordBoundary events for {sc['id']}, using proportional fallback.")
                raw_words = fallback_word_timings(sc["voText"], vo_dur_sec)

            merged_words = merge_display_words(raw_words)

        lead_frames = int(round(sc["leadInSec"] * FPS))
        vo_frames = int(math.ceil(vo_dur_sec * FPS))
        tail_frames = int(round(sc["tailPadSec"] * FPS))
        scene_dur_frames = lead_frames + vo_frames + tail_frames

        words_with_frames: list[dict[str, Any]] = []
        for w in merged_words:
            local_start = lead_frames + int(round((w["startMs"] / 1000.0) * FPS))
            local_end = lead_frames + max(
                local_start - lead_frames + 4, int(round((w["endMs"] / 1000.0) * FPS))
            )
            words_with_frames.append(
                {
                    "word": w["word"],
                    "spoken": w["spoken"],
                    "startMs": w["startMs"],
                    "endMs": w["endMs"],
                    "localStartFrame": local_start,
                    "localEndFrame": local_end,
                    "startFrame": cursor_frame + local_start,
                    "endFrame": cursor_frame + local_end,
                }
            )

        scene_entry = {
            "id": sc["id"],
            "index": idx,
            "sceneNumber": scene_num,
            "title": sc["title"],
            "startFrame": cursor_frame,
            "durationFrames": scene_dur_frames,
            "endFrame": cursor_frame + scene_dur_frames,
            "voFile": f"audio/vo/scene-{scene_num}.wav",
            "voLeadInFrames": lead_frames,
            "voStartFrame": cursor_frame + lead_frames,
            "voDurationSec": round(vo_dur_sec, 3),
            "voDurationFrames": vo_frames,
            "text": sc["voText"],
            "words": words_with_frames,
        }
        scenes_out.append(scene_entry)
        print(
            f"  Scene {scene_num}: VO={vo_dur_sec:.2f}s | total={scene_dur_frames / FPS:.2f}s "
            f"({cursor_frame}..{cursor_frame + scene_dur_frames}) | words={len(words_with_frames)}"
        )

        # Frame-synced SFX choreography per scene
        if scene_num == 1:
            # Laser perimeter hum starts right as laser draws
            sfx_cues.append(
                {
                    "file": "audio/sfx/laser-hum.wav",
                    "frame": cursor_frame + 18,
                    "volume": 0.42,
                    "label": "Scene 1 perimeter laser",
                }
            )
            # Mechanical odometer clicks during 6 500 000 kr roll
            for t_off in (52, 62, 72, 82, 94, 108, 124):
                sfx_cues.append(
                    {
                        "file": "audio/sfx/tick.wav",
                        "frame": cursor_frame + t_off,
                        "volume": 0.24,
                        "label": "Odometer tick",
                    }
                )
        elif scene_num == 2:
            # Transition whoosh into Scene 2
            sfx_cues.append(
                {
                    "file": "audio/sfx/whoosh.wav",
                    "frame": max(0, cursor_frame - 8),
                    "volume": 0.50,
                    "label": "Transition to Scene 2",
                }
            )
            # Invoice checklist checkmarks + odometer roll to 400 000+ kr
            for s_off in (42, 88, 134):
                sfx_cues.append(
                    {
                        "file": "audio/sfx/stamp.wav",
                        "frame": cursor_frame + s_off,
                        "volume": 0.34,
                        "label": "Checklist checkmark",
                    }
                )
            for t_off in (56, 68, 82, 98, 114, 132):
                sfx_cues.append(
                    {
                        "file": "audio/sfx/tick.wav",
                        "frame": cursor_frame + t_off,
                        "volume": 0.22,
                        "label": "Renovation cost tick",
                    }
                )
        elif scene_num == 3:
            sfx_cues.append(
                {
                    "file": "audio/sfx/whoosh.wav",
                    "frame": max(0, cursor_frame - 8),
                    "volume": 0.50,
                    "label": "Transition to Scene 3",
                }
            )
            # Golden parcel-split laser
            sfx_cues.append(
                {
                    "file": "audio/sfx/laser-hum.wav",
                    "frame": cursor_frame + 36,
                    "volume": 0.40,
                    "label": "Parcel split laser",
                }
            )
            # Radar ring & holographic houses rise
            sfx_cues.append(
                {
                    "file": "audio/sfx/radar-ping.wav",
                    "frame": cursor_frame + 115,
                    "volume": 0.44,
                    "label": "Hologram plot radar ping",
                }
            )
        elif scene_num == 4:
            sfx_cues.append(
                {
                    "file": "audio/sfx/whoosh.wav",
                    "frame": max(0, cursor_frame - 8),
                    "volume": 0.54,
                    "label": "Zoom-out to Norway map",
                }
            )
            # Norway map beacons lighting up
            sfx_cues.append(
                {
                    "file": "audio/sfx/radar-ping.wav",
                    "frame": cursor_frame + 74,
                    "volume": 0.40,
                    "label": "Norway city beacons",
                }
            )
            # Odometer ticks rolling 6 500 000 -> 11 102 939 kr
            for t_off in (135, 147, 160, 174, 188, 204, 222, 242, 264):
                if t_off < scene_dur_frames - 10:
                    sfx_cues.append(
                        {
                            "file": "audio/sfx/tick.wav",
                            "frame": cursor_frame + t_off,
                            "volume": 0.22,
                            "label": "10-year value tick",
                        }
                    )
        elif scene_num == 5:
            sfx_cues.append(
                {
                    "file": "audio/sfx/whoosh.wav",
                    "frame": max(0, cursor_frame - 8),
                    "volume": 0.50,
                    "label": "Transition to 3D phone",
                }
            )
            # Selecting Enebolig tap
            sfx_cues.append(
                {
                    "file": "audio/sfx/tick.wav",
                    "frame": cursor_frame + 92,
                    "volume": 0.30,
                    "label": "Select Enebolig",
                }
            )
            # Hand taps "Start gratis prisvurdering ->"
            sfx_cues.append(
                {
                    "file": "audio/sfx/ui-tap.wav",
                    "frame": cursor_frame + int(scene_dur_frames * 0.64),
                    "volume": 0.55,
                    "label": "Phone CTA tap",
                }
            )
        elif scene_num == 6:
            # Riser swell leading cleanly into the End Card reveal
            sfx_cues.append(
                {
                    "file": "audio/sfx/riser.wav",
                    "frame": max(0, cursor_frame - 35),
                    "volume": 0.45,
                    "label": "End card riser",
                }
            )
            sfx_cues.append(
                {
                    "file": "audio/sfx/radar-ping.wav",
                    "frame": cursor_frame + 72,
                    "volume": 0.46,
                    "label": "End card resolve chime",
                }
            )

        cursor_frame += scene_dur_frames

    total_frames = cursor_frame
    total_sec = round(total_frames / FPS, 3)

    if not retime_only:
        print("[audio] Generating procedural SFX WAVs...")
        generate_sfx()

        print(f"[audio] Generating 96 BPM moody Nordic documentary bed ({total_sec:.2f}s)...")
        generate_bgm_bed(total_sec)

    timeline = {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalFrames": total_frames,
        "totalDurationSec": total_sec,
        "voice": VOICE,
        "bgmFile": "audio/bgm-bed.wav",
        "scenes": scenes_out,
        "sfxCues": sfx_cues,
    }

    TIMELINE_OUT.write_text(json.dumps(timeline, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"[audio] Done! Total duration: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps)")
    print(f"[audio] Wrote {TIMELINE_OUT}")


if __name__ == "__main__":
    asyncio.run(main())
