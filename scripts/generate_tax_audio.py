"""
Audio, Word-Boundary Alignment, Editorial BGM (104 BPM) & SFX Pipeline
for VurderBoligen.no 40-Second Single-Topic Video:
  "22 %-fellen: Budaksept-datoen som kan koste deg 440 000 kr i boligskatt"

Generates:
  - public/audio/tax/vo/scene-1.wav ... scene-7.wav (48kHz stereo mastered Norwegian VO)
  - public/audio/tax/bgm-editorial.wav              (104 BPM bright Scandinavian editorial beat)
  - public/audio/tax/sfx/*.wav                      (impact-thud, slice, pop, alert-buzz, whoosh-fast, tick, ui-tap, riser-clean)
  - src/tax-timeline.json                           (frame-accurate 60fps timeline & word boundaries)
"""

from __future__ import annotations

import asyncio
import base64
import inspect
import json
import math
import os
import random
import re
import struct
import subprocess
import sys
import urllib.request
import wave
from pathlib import Path
from typing import Any

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
TAX_AUDIO = ROOT / "public" / "audio" / "tax"
VO_DIR = TAX_AUDIO / "vo"
SFX_DIR = TAX_AUDIO / "sfx"
TIMELINE_OUT = ROOT / "src" / "tax-timeline.json"

FPS = 60
SAMPLE_RATE = 48000
VOICE = "nb-NO-FinnNeural"
DEFAULT_ELEVENLABS_VOICE_ID = "3XGVM0BScQbNxcC3uOPZ"  # Thomas Magne - Ads, Storytelling (Norwegian)
ELEVENLABS_MODEL = "eleven_v4"  # Verified native no-NO Norwegian model
ELEVENLABS_LANG = "no"
TEMPO = 1.12  # Crisp, confident 40-second Reel pace


def load_dotenv() -> dict[str, str]:
    env_path = ROOT / ".env"
    out: dict[str, str] = {}
    if not env_path.exists():
        return out
    for raw in env_path.read_text(encoding="utf-8-sig").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        out[k.strip()] = v.strip().strip('"').strip("'")
    return out

SCENES: list[dict[str, Any]] = [
    {
        "id": "tax-1-hook",
        "title": "Hook — Én feil dato = 440 000 kr i skatt",
        "voText": "En feil dato når du selger boligen kan koste deg fire hundre og førti tusen kroner i skatt.",
        "leadInSec": 0.14,
        "tailPadSec": 0.10,
    },
    {
        "id": "tax-2-rule",
        "title": "Regelen — 12 mnd. eiertid og 12 av 24 mnd. botid",
        "voText": "For å selge skattefritt må du ha eid boligen i over tolv måneder, og bodd der tolv av de siste tjuefire månedene.",
        "leadInSec": 0.12,
        "tailPadSec": 0.08,
    },
    {
        "id": "tax-3-trap",
        "title": "Fellen — Budaksept, ikke overtakelse",
        "voText": "Men her går mange i fellen. Skatteetaten teller ikke fra overtakelsen, men bakover fra dagen du aksepterer budet.",
        "leadInSec": 0.12,
        "tailPadSec": 0.10,
    },
    {
        "id": "tax-4-math",
        "title": "Regnestykket — 440 000 kr vs 0 kr",
        "voText": "Selger du bare to uker for tidlig på to millioner i gevinst, ryker tjueto prosent rett i skatt, i stedet for null kroner.",
        "leadInSec": 0.12,
        "tailPadSec": 0.10,
    },
    {
        "id": "tax-5-cabin",
        "title": "Hyttefellen — 5 år eie og 5 av 8 år bruk",
        "voText": "På hytte gjelder samme felle, bare med fem år eiertid og fem av de siste åtte år i egen bruk.",
        "leadInSec": 0.12,
        "tailPadSec": 0.10,
    },
    {
        "id": "tax-6-calculator",
        "title": "Løsningen — Gevinstskatt-kalkulator & lokal megler",
        "voText": "Sjekk datoen din gratis i gevinstskattkalkulatoren på vurderboligen punktum no, og få råd fra en lokal megler.",
        "leadInSec": 0.12,
        "tailPadSec": 0.10,
    },
    {
        "id": "tax-7-endcard",
        "title": "CTA — Gratis, uten e-post, under 60 sek",
        "voText": "Sjekk skatten din på sekunder, helt gratis, uten e-post, og uforpliktende på vurderboligen punktum no.",
        "leadInSec": 0.14,
        "tailPadSec": 1.05,
    },
]

# Crisp Scandinavian display-caption merges (preserves exact merged WordBoundary timestamps!)
DISPLAY_PHRASE_REPLACEMENTS: list[tuple[list[str], str]] = [
    (["fire", "hundre", "og", "førti", "tusen", "kroner"], "440 000 kr"),
    (["tolv", "av", "de", "siste", "tjuefire", "månedene"], "12 av 24 mnd."),
    (["tolv", "måneder"], "12 mnd."),
    (["to", "millioner"], "2 mill. kr"),
    (["tjueto", "prosent"], "22 %"),
    (["null", "kroner"], "0 kr"),
    (["fem", "av", "de", "siste", "åtte", "år"], "5 av 8 år"),
    (["fem", "av", "de", "siste", "åtte", "årene"], "5 av 8 år"),
    (["fem", "år"], "5 år"),
    (["to", "uker"], "2 uker"),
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


def fallback_word_timings(text: str, duration_sec: float) -> list[dict[str, Any]]:
    tokens = text.split()
    weights = [max(2, len(re.sub(r"[^\wæøåÆØÅ]", "", t))) for t in tokens]
    total_w = sum(weights)
    usable_ms = max(200.0, (duration_sec - 0.15) * 1000.0)
    cursor = 60.0
    words = []
    for tok, w in zip(tokens, weights):
        dur = usable_ms * (w / total_w)
        words.append({"word": tok, "startMs": round(cursor, 1), "endMs": round(cursor + dur * 0.92, 1)})
        cursor += dur
    return words


def alignment_to_words(alignment: dict[str, Any], tempo: float) -> list[dict[str, Any]]:
    """Convert ElevenLabs character-level alignment into exact word-level startMs/endMs."""
    chars: list[str] = alignment.get("characters", [])
    starts: list[float] = alignment.get("character_start_times_seconds", [])
    ends: list[float] = alignment.get("character_end_times_seconds", [])

    words: list[dict[str, Any]] = []
    cur_chars: list[str] = []
    w_start: float | None = None
    w_end: float = 0.0

    for ch, s_t, e_t in zip(chars, starts, ends):
        if ch.isspace():
            if cur_chars and w_start is not None:
                words.append(
                    {
                        "word": "".join(cur_chars),
                        "startMs": round((w_start * 1000.0) / tempo, 1),
                        "endMs": round((w_end * 1000.0) / tempo, 1),
                    }
                )
                cur_chars = []
                w_start = None
        else:
            if w_start is None:
                w_start = s_t
            w_end = e_t
            cur_chars.append(ch)

    if cur_chars and w_start is not None:
        words.append(
            {
                "word": "".join(cur_chars),
                "startMs": round((w_start * 1000.0) / tempo, 1),
                "endMs": round((w_end * 1000.0) / tempo, 1),
            }
        )
    return words


def synthesize_scene_elevenlabs(
    text: str, raw_mp3: Path, api_key: str, voice_id: str
) -> list[dict[str, Any]]:
    """Synthesize Norwegian VO with ElevenLabs /with-timestamps for exact word alignment."""
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps"
    payload = json.dumps(
        {
            "text": text,
            "model_id": ELEVENLABS_MODEL,
            "language_code": ELEVENLABS_LANG,
            "voice_settings": {
                "stability": 0.50,
                "similarity_boost": 0.78,
                "style": 0.20,
                "use_speaker_boost": True,
            },
        }
    ).encode("utf-8")

    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )

    with urllib.request.urlopen(req, timeout=60) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    audio_b64 = data.get("audio_base64")
    if not audio_b64:
        raise RuntimeError("ElevenLabs returned empty audio_base64")

    raw_mp3.write_bytes(base64.b64decode(audio_b64))
    alignment = data.get("alignment") or data.get("normalized_alignment") or {}
    return alignment_to_words(alignment, TEMPO)


async def synthesize_scene_edge_tts(text: str, raw_mp3: Path) -> list[dict[str, Any]]:
    sig = inspect.signature(edge_tts.Communicate.__init__)
    last_err: Exception | None = None

    for attempt in range(1, 13):
        try:
            kwargs: dict[str, Any] = {
                "text": text,
                "voice": VOICE,
            }
            if "boundary" in sig.parameters and attempt <= 9:
                kwargs["boundary"] = "WordBoundary"

            comm = edge_tts.Communicate(**kwargs)
            words: list[dict[str, Any]] = []
            audio_chunks = bytearray()

            async for chunk in comm.stream():
                ctype = chunk.get("type")
                if ctype == "audio":
                    audio_chunks.extend(chunk["data"])
                elif ctype == "WordBoundary":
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
            wait_s = min(6.0, 1.0 + 0.8 * attempt)
            print(f"    [retry {attempt}/12] Edge TTS transient ({type(exc).__name__}), waiting {wait_s:.1f}s...")
            await asyncio.sleep(wait_s)

    raise RuntimeError(f"Edge TTS failed after retries: {last_err}")


def master_vo_wav(raw_mp3: Path, out_wav: Path) -> float:
    """Apply crisp commercial VO tempo, broadcast EQ, compression, loudness normalization, trim dead tail."""
    af = (
        f"atempo={TEMPO:.3f},"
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


def generate_sfx() -> None:
    """Synthesize snappy, architectural Scandinavian editorial SFX."""
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    rng = random.Random(2026)

    # 1. impact-thud.wav (0.42s) — tactile wooden/stone monolith slam for calendar & Budaksept reveal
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

    # 2. slice.wav (0.55s) — crisp terracotta 22% tax slice sweep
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

    # 3. pop.wav (0.14s) — tactile clean Scandinavian wooden marimba block pop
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

    # 4. alert-buzz.wav (0.48s) — editorial terracotta double-note minor-second tension ping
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

    # 5. whoosh-fast.wav (0.36s) — snappy editorial whip-pan whoosh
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

    # 6. tick.wav (0.042s) — Swiss mechanical odometer click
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

    # 7. ui-tap.wav (0.28s) — clean glass tap + bright major pine-chime confirmation (G5 -> D6)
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

    # 8. riser-clean.wav (1.25s) — bright airy swell into editorial End Card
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
    Generate an upbeat, bright-yet-authoritative 104 BPM Scandinavian editorial explainer beat
    (Em9 -> Cmaj7 -> Gmaj9 -> Dsus4) with crisp muted marimba plucks, warm bass, and subtle snap/rim groove.
    """
    raw_wav = TAX_AUDIO / "bgm-editorial-raw.wav"
    final_wav = TAX_AUDIO / "bgm-editorial.wav"

    bpm = 104.0
    beat_sec = 60.0 / bpm
    bar_sec = beat_sec * 4.0
    total_dur = max(46.0, duration_sec + 3.0)
    n = int(total_dur * SAMPLE_RATE)

    # Scandinavian modern fintech progression: Em9 -> Cmaj7 -> Gmaj9 -> D6/9
    chords = [
        {"bass": 82.41, "arp": [329.63, 392.00, 493.88, 587.33, 739.99, 587.33, 493.88, 392.00], "pad": [164.81, 246.94, 329.63]},
        {"bass": 65.41, "arp": [261.63, 329.63, 392.00, 493.88, 659.25, 493.88, 392.00, 329.63], "pad": [130.81, 246.94, 329.63]},
        {"bass": 98.00, "arp": [293.66, 392.00, 493.88, 587.33, 739.99, 587.33, 493.88, 392.00], "pad": [196.00, 246.94, 369.99]},
        {"bass": 73.42, "arp": [293.66, 369.99, 440.00, 587.33, 659.25, 587.33, 440.00, 369.99], "pad": [146.83, 220.00, 329.63]},
    ]

    try:
        import numpy as np  # type: ignore

        t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
        left = np.zeros(n, dtype=np.float64)
        right = np.zeros(n, dtype=np.float64)
        total_bars = int(math.ceil(total_dur / bar_sec))
        rng = np.random.default_rng(2026)

        for bar_idx in range(total_bars):
            ch = chords[bar_idx % len(chords)]
            bar_start = bar_idx * bar_sec
            s0 = int(bar_start * SAMPLE_RATE)
            s1 = min(n, int((bar_start + bar_sec) * SAMPLE_RATE))
            if s0 >= n:
                break
            bt = np.arange(s1 - s0, dtype=np.float64) / SAMPLE_RATE

            # Warm plucked upright/synth bass on beats 0 & 2.5
            for b_off, b_gain in ((0.0, 0.24), (2.5, 0.16)):
                bs0 = int((bar_start + b_off * beat_sec) * SAMPLE_RATE)
                bs1 = min(n, int((bar_start + (b_off + 1.4) * beat_sec) * SAMPLE_RATE))
                if bs0 < n:
                    b_t = np.arange(bs1 - bs0, dtype=np.float64) / SAMPLE_RATE
                    bf = ch["bass"]
                    env = np.minimum(1.0, b_t / 0.015) * np.exp(-b_t * 2.2)
                    sig = (0.84 * np.sin(2.0 * np.pi * bf * b_t) + 0.22 * np.sin(4.0 * np.pi * bf * b_t)) * env * b_gain
                    left[bs0:bs1] += sig
                    right[bs0:bs1] += sig

            # Soft editorial pad shimmer
            p_env = np.minimum(1.0, bt / 0.35) * np.minimum(1.0, (bar_sec - bt) / 0.35)
            for pi, pf in enumerate(ch["pad"]):
                psig = np.sin(2.0 * np.pi * pf * bt) * p_env * 0.048
                pan = (pi - 1) * 0.25
                left[s0:s1] += psig * (1.0 - pan)
                right[s0:s1] += psig * (1.0 + pan)

            # Crisp 8th-note Scandinavian muted marimba/kalimba plucks driving forward energy!
            for step in range(8):
                ps0 = int((bar_start + step * 0.5 * beat_sec) * SAMPLE_RATE)
                ps1 = min(n, ps0 + int(0.32 * SAMPLE_RATE))
                if ps0 < n:
                    pt = np.arange(ps1 - ps0, dtype=np.float64) / SAMPLE_RATE
                    f_note = ch["arp"][step]
                    env = np.minimum(1.0, pt / 0.005) * np.exp(-pt * 12.5)
                    pluck = (
                        0.76 * np.sin(2.0 * np.pi * f_note * pt)
                        + 0.18 * np.sin(2.0 * np.pi * f_note * 2.0 * pt) * np.exp(-pt * 24.0)
                    ) * env * (0.095 if step % 2 == 0 else 0.068)
                    pan = -0.35 + (step % 4) * 0.23
                    left[ps0:ps1] += pluck * (1.0 - pan)
                    right[ps0:ps1] += pluck * (1.0 + pan)

            # Tight modern pulse kick on 0.0, 1.5, 2.0, 3.5
            for kb, kg in ((0.0, 0.28), (1.5, 0.16), (2.0, 0.24), (3.5, 0.14)):
                ks0 = int((bar_start + kb * beat_sec) * SAMPLE_RATE)
                ks1 = min(n, ks0 + int(0.18 * SAMPLE_RATE))
                if ks0 < n:
                    kt = np.arange(ks1 - ks0, dtype=np.float64) / SAMPLE_RATE
                    kf = 48.0 + 88.0 * np.exp(-kt * 38.0)
                    kp = 2.0 * np.pi * np.cumsum(kf) / SAMPLE_RATE
                    kick = np.sin(kp) * np.exp(-kt * 16.0) * kg
                    left[ks0:ks1] += kick
                    right[ks0:ks1] += kick

            # Clean dry finger-snap / rim on beats 1.0 and 3.0
            for sb in (1.0, 3.0):
                ss0 = int((bar_start + sb * beat_sec) * SAMPLE_RATE)
                ss1 = min(n, ss0 + int(0.09 * SAMPLE_RATE))
                if ss0 < n:
                    st = np.arange(ss1 - ss0, dtype=np.float64) / SAMPLE_RATE
                    nz = rng.uniform(-1.0, 1.0, size=ss1 - ss0)
                    snap = (
                        0.45 * np.sin(2.0 * np.pi * 920.0 * st) * np.exp(-st * 65.0)
                        + 0.42 * nz * np.exp(-st * 42.0)
                    ) * 0.14
                    left[ss0:ss1] += snap * 0.94
                    right[ss0:ss1] += snap * 1.06

            # Light crisp 16th shaker tick
            for sh in range(16):
                hs0 = int((bar_start + sh * 0.25 * beat_sec) * SAMPLE_RATE)
                hs1 = min(n, hs0 + int(0.032 * SAMPLE_RATE))
                if hs0 < n:
                    ht = np.arange(hs1 - hs0, dtype=np.float64) / SAMPLE_RATE
                    nz = rng.uniform(-1.0, 1.0, size=hs1 - hs0)
                    hp = np.diff(nz, prepend=0.0)
                    acc = 0.036 if sh % 4 == 2 else 0.018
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
        # Pure-Python fallback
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
            str(final_wav),
        ]
    )
    if raw_wav.exists():
        raw_wav.unlink()


async def main() -> None:
    retime_only = "--retime" in sys.argv
    force_regen = "--force" in sys.argv
    VO_DIR.mkdir(parents=True, exist_ok=True)
    SFX_DIR.mkdir(parents=True, exist_ok=True)

    dotenv = load_dotenv()
    el_key = os.environ.get("ELEVENLABS_API_KEY") or dotenv.get("ELEVENLABS_API_KEY", "")
    el_voice = os.environ.get("ELEVENLABS_VOICE_ID") or dotenv.get("ELEVENLABS_VOICE_ID", "")
    if not el_voice or el_voice == "your_voice_id_here":
        el_voice = DEFAULT_ELEVENLABS_VOICE_ID

    use_elevenlabs = bool(el_key and el_key != "sk_your_key_here")
    engine_tag = f"elevenlabs:{el_voice}:{ELEVENLABS_MODEL}:{ELEVENLABS_LANG}" if use_elevenlabs else f"edge:{VOICE}"

    existing_scenes: dict[str, Any] = {}
    if retime_only and TIMELINE_OUT.exists():
        prev = json.loads(TIMELINE_OUT.read_text(encoding="utf-8"))
        for ps in prev.get("scenes", []):
            existing_scenes[ps["id"]] = ps
        print("[tax-audio] Retiming tax-timeline.json from existing mastered WAVs...")
    elif use_elevenlabs:
        print(f"[tax-audio] Generating 7 Norwegian Bokmål VO scenes with ElevenLabs ({el_voice}, {ELEVENLABS_MODEL})...")
    else:
        print(f"[tax-audio] Generating 7 Norwegian Bokmål VO scenes ({VOICE})...")

    scenes_out: list[dict[str, Any]] = []
    sfx_cues: list[dict[str, Any]] = []
    cursor_frame = 0

    for idx, sc in enumerate(SCENES):
        scene_num = idx + 1
        raw_mp3 = VO_DIR / f"scene-{scene_num}-raw.mp3"
        final_wav = VO_DIR / f"scene-{scene_num}.wav"

        cache_words_path = VO_DIR / f"scene-{scene_num}.words.json"
        if retime_only and sc["id"] in existing_scenes and final_wav.exists():
            vo_dur_sec = ffprobe_duration(final_wav)
            merged_words = existing_scenes[sc["id"]]["words"]
        elif not force_regen and cache_words_path.exists() and final_wav.exists():
            cached = json.loads(cache_words_path.read_text(encoding="utf-8"))
            if cached.get("voText") == sc["voText"] and cached.get("engine") == engine_tag:
                vo_dur_sec = ffprobe_duration(final_wav)
                merged_words = cached["words"]
            else:
                if use_elevenlabs:
                    raw_words = synthesize_scene_elevenlabs(sc["voText"], raw_mp3, el_key, el_voice)
                else:
                    raw_words = await synthesize_scene_edge_tts(sc["voText"], raw_mp3)
                    await asyncio.sleep(1.5)
                vo_dur_sec = master_vo_wav(raw_mp3, final_wav)
                if raw_mp3.exists():
                    raw_mp3.unlink()
                if not raw_words:
                    raw_words = fallback_word_timings(sc["voText"], vo_dur_sec)
                merged_words = merge_display_words(raw_words)
                cache_words_path.write_text(
                    json.dumps({"voText": sc["voText"], "engine": engine_tag, "words": merged_words}, ensure_ascii=False),
                    encoding="utf-8",
                )
        else:
            if use_elevenlabs:
                raw_words = synthesize_scene_elevenlabs(sc["voText"], raw_mp3, el_key, el_voice)
            else:
                raw_words = await synthesize_scene_edge_tts(sc["voText"], raw_mp3)
                await asyncio.sleep(1.5)
            vo_dur_sec = master_vo_wav(raw_mp3, final_wav)
            if raw_mp3.exists():
                raw_mp3.unlink()
            if not raw_words:
                raw_words = fallback_word_timings(sc["voText"], vo_dur_sec)
            merged_words = merge_display_words(raw_words)
            cache_words_path.write_text(
                json.dumps({"voText": sc["voText"], "engine": engine_tag, "words": merged_words}, ensure_ascii=False),
                encoding="utf-8",
            )

        lead_frames = int(round(max(0.06, sc["leadInSec"] - 0.06) * FPS))
        # Trim Edge-TTS trailing silence tightly for fast-moving 40s Reels pacing!
        last_word_ms = merged_words[-1]["endMs"] if merged_words else vo_dur_sec * 1000.0
        effective_vo_sec = min(vo_dur_sec, (last_word_ms / 1000.0) + 0.16)
        vo_frames = int(math.ceil(effective_vo_sec * FPS))
        tail_frames = int(round((0.85 if scene_num == 7 else 0.04) * FPS))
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

        scenes_out.append(
            {
                "id": sc["id"],
                "index": idx,
                "sceneNumber": scene_num,
                "title": sc["title"],
                "startFrame": cursor_frame,
                "durationFrames": scene_dur_frames,
                "endFrame": cursor_frame + scene_dur_frames,
                "voFile": f"audio/tax/vo/scene-{scene_num}.wav",
                "voLeadInFrames": lead_frames,
                "voStartFrame": cursor_frame + lead_frames,
                "voDurationSec": round(vo_dur_sec, 3),
                "voDurationFrames": vo_frames,
                "text": sc["voText"],
                "words": words_with_frames,
            }
        )
        print(
            f"  Scene {scene_num}: spoken={last_word_ms/1000:.2f}s | scene={scene_dur_frames/FPS:.2f}s "
            f"({cursor_frame}..{cursor_frame + scene_dur_frames}) | words={len(words_with_frames)}"
        )

        # Snappy frame-synced SFX choreography per scene
        if scene_num == 1:
            sfx_cues.append({"file": "audio/tax/sfx/impact-thud.wav", "frame": cursor_frame + 12, "volume": 0.56, "label": "Calendar monolith slam"})
            sfx_cues.append({"file": "audio/tax/sfx/slice.wav", "frame": cursor_frame + 74, "volume": 0.48, "label": "22% tax equity slice"})
            for t_off in (82, 92, 102, 114, 128, 142):
                sfx_cues.append({"file": "audio/tax/sfx/tick.wav", "frame": cursor_frame + t_off, "volume": 0.24, "label": "440k odometer tick"})
        elif scene_num == 2:
            sfx_cues.append({"file": "audio/tax/sfx/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.48, "label": "Whip to 24-month bridge"})
            for p_off in (42, 62, 82, 102, 122, 142):
                sfx_cues.append({"file": "audio/tax/sfx/pop.wav", "frame": cursor_frame + p_off, "volume": 0.25, "label": "Calendar block pop"})
        elif scene_num == 3:
            sfx_cues.append({"file": "audio/tax/sfx/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.48, "label": "Push into Budaksept trap"})
            sfx_cues.append({"file": "audio/tax/sfx/impact-thud.wav", "frame": cursor_frame + 112, "volume": 0.58, "label": "Budaksept monolith drop"})
            sfx_cues.append({"file": "audio/tax/sfx/alert-buzz.wav", "frame": cursor_frame + 124, "volume": 0.42, "label": "Budaksept warning chime"})
        elif scene_num == 4:
            sfx_cues.append({"file": "audio/tax/sfx/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.48, "label": "Cut to 440k vs 0 kr bars"})
            sfx_cues.append({"file": "audio/tax/sfx/slice.wav", "frame": cursor_frame + 82, "volume": 0.52, "label": "22% slice off pillar"})
            for t_off in (90, 102, 114, 128, 144):
                sfx_cues.append({"file": "audio/tax/sfx/tick.wav", "frame": cursor_frame + t_off, "volume": 0.22, "label": "Tax math tick"})
            sfx_cues.append({"file": "audio/tax/sfx/ui-tap.wav", "frame": cursor_frame + 210, "volume": 0.45, "label": "0 kr pine resolve chime"})
        elif scene_num == 5:
            sfx_cues.append({"file": "audio/tax/sfx/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.48, "label": "Spin to Norwegian cabin"})
            for p_off in (48, 72, 96, 120, 144):
                sfx_cues.append({"file": "audio/tax/sfx/pop.wav", "frame": cursor_frame + p_off, "volume": 0.26, "label": "Cabin year block pop"})
        elif scene_num == 6:
            sfx_cues.append({"file": "audio/tax/sfx/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.50, "label": "Rise 3D smartphone"})
            sfx_cues.append({"file": "audio/tax/sfx/tick.wav", "frame": cursor_frame + 92, "volume": 0.28, "label": "Date picker flip"})
            sfx_cues.append({"file": "audio/tax/sfx/ui-tap.wav", "frame": cursor_frame + int(scene_dur_frames * 0.62), "volume": 0.54, "label": "Tap calculator CTA"})
        elif scene_num == 7:
            sfx_cues.append({"file": "audio/tax/sfx/riser-clean.wav", "frame": max(0, cursor_frame - 28), "volume": 0.42, "label": "End card riser"})
            sfx_cues.append({"file": "audio/tax/sfx/ui-tap.wav", "frame": cursor_frame + 56, "volume": 0.44, "label": "End card resolve chime"})

        cursor_frame += scene_dur_frames

    total_frames = cursor_frame
    total_sec = round(total_frames / FPS, 3)

    if not retime_only:
        print("[tax-audio] Generating snappy editorial SFX WAVs...")
        generate_sfx()
        print(f"[tax-audio] Generating 104 BPM Scandinavian editorial bed ({total_sec:.2f}s)...")
        generate_editorial_bgm(total_sec)

    timeline = {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalFrames": total_frames,
        "totalDurationSec": total_sec,
        "voice": engine_tag,
        "bgmFile": "audio/tax/bgm-editorial.wav",
        "scenes": scenes_out,
        "sfxCues": sfx_cues,
    }

    TIMELINE_OUT.write_text(json.dumps(timeline, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"[tax-audio] Done! Total duration: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps)")
    print(f"[tax-audio] Wrote {TIMELINE_OUT}")


if __name__ == "__main__":
    asyncio.run(main())
