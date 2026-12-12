"""
ElevenLabs French VO, Word-Boundary Alignment, Acoustic Marimba/Kalimba BGM (108 BPM)
& Foley SFX Pipeline for Tunisia High-Ticket Web Ad (> 2 000 DT):
  "TunisiaWebIsoAd" (Isometric Infographic style, <= 39s @ 60fps, 1080x1920)

Generates:
  - public/audio/tunisia-web/vo/beat-1.wav ... beat-6.wav (48kHz stereo mastered ElevenLabs French VO)
  - public/audio/tunisia-web/bgm-iso.wav                  (108 BPM marimba + kalimba + upright bass)
  - public/audio/tunisia-web/sfx/*.wav                    (cut-slide, pop-icon, bounce-drop, route-draw, inset-open, confirm-chime, whoosh-soft)
  - src/tunisiaWeb/tunisia-web-timeline.json              (frame-accurate 60fps timeline & word boundaries)
"""

from __future__ import annotations

import base64
import json
import math
import os
import random
import re
import struct
import subprocess
import sys
import urllib.error
import urllib.request
import wave
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
AUDIO_ROOT = ROOT / "public" / "audio" / "tunisia-web"
VO_DIR = AUDIO_ROOT / "vo"
SFX_DIR = AUDIO_ROOT / "sfx"
TIMELINE_OUT = ROOT / "src" / "tunisiaWeb" / "tunisia-web-timeline.json"

FPS = 60
SAMPLE_RATE = 48000
BASE_TEMPO = 1.07
MAX_VIDEO_SEC = 38.8  # Hard guard strictly under 40s user limit

SCENES: list[dict[str, Any]] = [
    {
        "id": "beat-1-leak",
        "title": "Beat 1 — Le piège du site à 500 DT (8/10 perdus)",
        "voText": "Un site web à cinq cents dinars vous coûte en réalité des clients. Huit visiteurs sur dix quittent une page lente avant même de lire votre offre.",
        "leadInSec": 0.14,
        "tailPadSec": 0.14,
    },
    {
        "id": "beat-2-switch",
        "title": "Beat 2 — Système sur-mesure à partir de 2 000 DT",
        "voText": "Un vrai site professionnel, à partir de deux mille dinars, n'est pas une simple vitrine. C'est un système pensé pour vendre.",
        "leadInSec": 0.12,
        "tailPadSec": 0.14,
    },
    {
        "id": "beat-3-pillars",
        "title": "Beat 3 — Vitesse < 1s, Design sur-mesure, SEO & Pixel Meta",
        "voText": "Chargement en moins d'une seconde, design sur-mesure sur mobile, référencement Google et Pixel Meta déjà intégrés.",
        "leadInSec": 0.12,
        "tailPadSec": 0.14,
    },
    {
        "id": "beat-4-focus",
        "title": "Beat 4 — Focus + Context : 1 prospect vers WhatsApp",
        "voText": "Un prospect clique sur votre pub, comprend votre valeur en trois secondes, et vous contacte directement sur WhatsApp.",
        "leadInSec": 0.14,
        "tailPadSec": 0.14,
    },
    {
        "id": "beat-5-roi",
        "title": "Beat 5 — ROI : 2 à 3 clients rentabilisent le site",
        "voText": "Deux ou trois nouveaux clients suffisent pour rentabiliser tout votre investissement, vingt-quatre heures sur vingt-quatre.",
        "leadInSec": 0.12,
        "tailPadSec": 0.14,
    },
    {
        "id": "beat-6-cta",
        "title": "Beat 6 — Scale Reveal & Devis gratuit",
        "voText": "Prêt à passer au niveau supérieur ? Cliquez sur le bouton et demandez votre devis gratuit dès aujourd'hui.",
        "leadInSec": 0.12,
        "tailPadSec": 1.10,
    },
]

DISPLAY_PHRASE_REPLACEMENTS: list[tuple[list[str], str]] = [
    (["cinq", "cents", "dinars"], "500 DT"),
    (["huit", "visiteurs", "sur", "dix"], "8 visiteurs sur 10"),
    (["deux", "mille", "dinars"], "2 000 DT"),
    (["moins", "d'une", "seconde"], "< 1 s"),
    (["moins", "dune", "seconde"], "< 1 s"),
    (["trois", "secondes"], "3 secondes"),
    (["vingt-quatre", "heures", "sur", "vingt-quatre"], "24h/24"),
    (["vingt", "quatre", "heures", "sur", "vingt", "quatre"], "24h/24"),
]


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


def run_cmd(cmd: list[str]) -> str:
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"Command failed ({proc.returncode}): {' '.join(cmd)}\n{proc.stderr}")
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
    return re.sub(r"[^\wàâäéèêëîïôöùûüçÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ'-]+", "", word).lower()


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
    weights = [max(2, len(normalize_token(t))) for t in tokens]
    total_w = sum(weights) or 1
    usable_ms = max(200.0, (duration_sec - 0.14) * 1000.0)
    cursor = 50.0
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


def alignment_to_words(alignment: dict[str, Any]) -> list[dict[str, Any]]:
    """Convert ElevenLabs character-level alignment into raw (unscaled) word timestamps in ms."""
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
                        "startMs": round(w_start * 1000.0, 1),
                        "endMs": round(w_end * 1000.0, 1),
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
                "startMs": round(w_start * 1000.0, 1),
                "endMs": round(w_end * 1000.0, 1),
            }
        )
    return words


def discover_french_voice(api_key: str) -> tuple[str, str]:
    """Query ElevenLabs /v1/voices and select the strongest French or multilingual commercial voice."""
    req = urllib.request.Request(
        "https://api.elevenlabs.io/v1/voices",
        headers={"xi-api-key": api_key, "Accept": "application/json"},
        method="GET",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    voices = data.get("voices", [])
    if not voices:
        raise RuntimeError("No voices returned from ElevenLabs /v1/voices.")

    scored: list[tuple[int, str, str]] = []
    for v in voices:
        vid = v.get("voice_id", "")
        name = v.get("name", "Unknown")
        labels = v.get("labels") or {}
        lang = str(labels.get("language", "")).lower()
        accent = str(labels.get("accent", "")).lower()
        use_case = str(labels.get("use_case", "") or labels.get("use case", "")).lower()
        gender = str(labels.get("gender", "")).lower()
        verified = v.get("verified_languages") or []
        has_fr_verified = any(
            str(item.get("language", "")).lower().startswith("fr")
            for item in verified
            if isinstance(item, dict)
        )

        # Skip obviously non-French regional voices unless verified for fr
        if "norwegian" in accent or "norwegian" in lang:
            if not has_fr_verified:
                continue

        score = 0
        if "french" in lang or "fr" == lang or "french" in accent:
            score += 100
        if has_fr_verified:
            score += 45
        if "narration" in use_case or "informative" in use_case or "advertisement" in use_case or "conversational" in use_case:
            score += 20
        if gender == "male":
            score += 6
        if name.lower() in {"brian", "daniel", "george", "liam", "adam", "charlie", "thomas", "antoine", "henri", "mathieu"}:
            score += 15
        scored.append((score, vid, name))

    if not scored:
        first = voices[0]
        return first["voice_id"], first.get("name", "Default")

    scored.sort(key=lambda x: x[0], reverse=True)
    _, best_id, best_name = scored[0]
    return best_id, best_name


def synthesize_scene_elevenlabs(
    text: str, raw_mp3: Path, api_key: str, voice_id: str
) -> tuple[list[dict[str, Any]], str]:
    """Synthesize French VO with ElevenLabs /with-timestamps using eleven_v4 (fallback eleven_multilingual_v2)."""
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps"
    attempts = [
        {"model_id": "eleven_v4", "language_code": "fr"},
        {"model_id": "eleven_multilingual_v2"},
    ]

    last_err: Exception | None = None
    for cfg in attempts:
        body: dict[str, Any] = {
            "text": text,
            "model_id": cfg["model_id"],
            "voice_settings": {
                "stability": 0.50,
                "similarity_boost": 0.78,
                "style": 0.20,
                "use_speaker_boost": True,
            },
        }
        if "language_code" in cfg:
            body["language_code"] = cfg["language_code"]

        req = urllib.request.Request(
            url,
            data=json.dumps(body).encode("utf-8"),
            headers={
                "xi-api-key": api_key,
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            audio_b64 = data.get("audio_base64")
            if not audio_b64:
                raise RuntimeError("ElevenLabs returned empty audio_base64")
            raw_mp3.write_bytes(base64.b64decode(audio_b64))
            alignment = data.get("alignment") or data.get("normalized_alignment") or {}
            return alignment_to_words(alignment), cfg["model_id"]
        except urllib.error.HTTPError as err:
            detail = err.read().decode("utf-8", errors="replace")
            last_err = RuntimeError(f"ElevenLabs HTTP {err.code} ({cfg['model_id']}): {detail}")
            if err.code in (400, 422):
                continue
            raise last_err from err

    assert last_err is not None
    raise last_err


def master_vo_wav(raw_mp3: Path, out_wav: Path, tempo: float) -> float:
    af = (
        f"atempo={tempo:.4f},"
        "highpass=f=80,"
        "equalizer=f=220:t=q:w=1.2:g=1.5,"
        "equalizer=f=3400:t=q:w=1.3:g=2.3,"
        "equalizer=f=8600:t=q:w=0.9:g=1.4,"
        "acompressor=threshold=-17dB:ratio=3.2:attack=6:release=95:makeup=2,"
        "loudnorm=I=-14:TP=-1.5:LRA=6"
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
    """Synthesize tactile Isometric Infographic foley SFX."""
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    rng = random.Random(4502)

    # 1. cut-slide.wav (0.34s) — crisp paper-card cut + wall slide
    n = int(0.34 * SAMPLE_RATE)
    l_buf, r_buf = [0.0] * n, [0.0] * n
    prev = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        nz = rng.uniform(-1.0, 1.0)
        hp = nz - prev * 0.65
        prev = nz
        cut_click = math.sin(2.0 * math.pi * 1650.0 * t) * math.exp(-t * 95.0) * 0.25
        slide = hp * math.sin(min(1.0, t / 0.28) * math.pi) * math.exp(-t * 6.5) * 0.30
        v = cut_click + slide
        l_buf[i], r_buf[i] = v * 0.95, v * 1.05
    write_stereo_wav(SFX_DIR / "cut-slide.wav", l_buf, r_buf)

    # 2. pop-icon.wav (0.14s) — marimba/woodblock pop for Isotype icons & ROI bars
    n = int(0.14 * SAMPLE_RATE)
    l_buf, r_buf = [0.0] * n, [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 36.0)
        v = (
            0.55 * math.sin(2.0 * math.pi * 660.0 * t)
            + 0.28 * math.sin(2.0 * math.pi * 1320.0 * t) * math.exp(-t * 52.0)
            + 0.14 * math.sin(2.0 * math.pi * 330.0 * t)
        ) * env * 0.62
        l_buf[i], r_buf[i] = v, v
    write_stereo_wav(SFX_DIR / "pop-icon.wav", l_buf, r_buf)

    # 3. bounce-drop.wav (0.26s) — dull bounce/drop for lost leads falling off Board A
    n = int(0.26 * SAMPLE_RATE)
    l_buf, r_buf = [0.0] * n, [0.0] * n
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        f = 240.0 * math.exp(-t * 14.0) + 75.0
        phase += 2.0 * math.pi * f / SAMPLE_RATE
        env = math.exp(-t * 15.0)
        v = math.sin(phase) * env * 0.45
        l_buf[i], r_buf[i] = v * 1.04, v * 0.96
    write_stereo_wav(SFX_DIR / "bounce-drop.wav", l_buf, r_buf)

    # 4. route-draw.wav (0.38s) — soft technical pen/chalk trace along dashed line
    n = int(0.38 * SAMPLE_RATE)
    l_buf, r_buf = [0.0] * n, [0.0] * n
    prev = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        nz = rng.uniform(-1.0, 1.0)
        hp = nz - prev * 0.8
        prev = nz
        pulse = 0.55 + 0.45 * math.sin(2.0 * math.pi * 24.0 * t)
        env = math.sin(min(1.0, t / 0.36) * math.pi)
        v = hp * pulse * env * 0.22
        l_buf[i], r_buf[i] = v * 0.92, v * 1.08
    write_stereo_wav(SFX_DIR / "route-draw.wav", l_buf, r_buf)

    # 5. inset-open.wav (0.22s) — clean mechanical pin + circular lens open
    n = int(0.22 * SAMPLE_RATE)
    l_buf, r_buf = [0.0] * n, [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        v = (
            0.40 * math.sin(2.0 * math.pi * 880.0 * t) * math.exp(-t * 32.0)
            + 0.35 * math.sin(2.0 * math.pi * 1318.5 * max(0.0, t - 0.04)) * (1.0 if t >= 0.04 else 0.0) * math.exp(-max(0.0, t - 0.04) * 26.0)
        ) * 0.60
        l_buf[i], r_buf[i] = v, v
    write_stereo_wav(SFX_DIR / "inset-open.wav", l_buf, r_buf)

    # 6. confirm-chime.wav (0.48s) — warm marimba/glockenspiel major triad chime
    n = int(0.48 * SAMPLE_RATE)
    l_buf, r_buf = [0.0] * n, [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        n1 = math.sin(2.0 * math.pi * 587.33 * t) * math.exp(-t * 10.0)
        t2 = max(0.0, t - 0.06)
        n2 = (math.sin(2.0 * math.pi * 880.0 * t2) * math.exp(-t2 * 9.0)) if t >= 0.06 else 0.0
        t3 = max(0.0, t - 0.12)
        n3 = (math.sin(2.0 * math.pi * 1174.66 * t3) * math.exp(-t3 * 7.5)) if t >= 0.12 else 0.0
        v = (n1 * 0.34 + n2 * 0.34 + n3 * 0.32) * 0.65
        l_buf[i], r_buf[i] = v * 0.96, v * 1.04
    write_stereo_wav(SFX_DIR / "confirm-chime.wav", l_buf, r_buf)

    # 7. whoosh-soft.wav (0.36s) — gentle paper/air camera pan
    n = int(0.36 * SAMPLE_RATE)
    l_buf, r_buf = [0.0] * n, [0.0] * n
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        nz = rng.uniform(-1.0, 1.0)
        lp = lp * 0.88 + nz * 0.12
        env = math.sin(min(1.0, t / 0.36) * math.pi)
        v = lp * env * 0.38
        l_buf[i], r_buf[i] = v * (1.1 - 0.2 * t / 0.36), v * (0.9 + 0.2 * t / 0.36)
    write_stereo_wav(SFX_DIR / "whoosh-soft.wav", l_buf, r_buf)


def generate_iso_bgm(duration_sec: float) -> None:
    """
    Generate a light 108 BPM acoustic marimba + kalimba + upright bass + woodblock editorial bed
    matching STYLE.md §7 ("acoustic and light: kalimba, marimba, upright bass, woodblock/shaker").
    """
    raw_wav = AUDIO_ROOT / "bgm-iso-raw.wav"
    final_wav = AUDIO_ROOT / "bgm-iso.wav"

    bpm = 108.0
    beat_sec = 60.0 / bpm
    bar_sec = beat_sec * 4.0
    total_dur = max(42.0, duration_sec + 4.0)
    n = int(total_dur * SAMPLE_RATE)

    # Warm D major / B minor pentatonic progression (clean, credible, bright)
    chords = [
        {"bass": 73.42, "arp": [293.66, 369.99, 440.00, 587.33, 440.00, 369.99, 554.37, 440.00]},  # Dmaj9
        {"bass": 61.74, "arp": [246.94, 293.66, 369.99, 493.88, 369.99, 293.66, 440.00, 369.99]},  # Bm7
        {"bass": 98.00, "arp": [293.66, 392.00, 493.88, 587.33, 493.88, 392.00, 440.00, 392.00]},  # Gmaj7
        {"bass": 110.00, "arp": [277.18, 329.63, 440.00, 554.37, 440.00, 329.63, 392.00, 329.63]}, # A6
    ]

    try:
        import numpy as np

        t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
        left = np.zeros(n, dtype=np.float64)
        right = np.zeros(n, dtype=np.float64)
        rng = np.random.default_rng(1080)

        num_bars = int(math.ceil(total_dur / bar_sec))
        for bar_idx in range(num_bars):
            ch = chords[bar_idx % len(chords)]
            bar_start = bar_idx * bar_sec

            # Warm upright bass on beat 1 and beat 3
            for beat_pos, gain in ((0.0, 0.24), (2.0, 0.16)):
                s0 = int((bar_start + beat_pos * beat_sec) * SAMPLE_RATE)
                s1 = min(n, s0 + int(0.85 * SAMPLE_RATE))
                if s0 < n:
                    bt = np.arange(s1 - s0, dtype=np.float64) / SAMPLE_RATE
                    bf = ch["bass"]
                    bass_sig = (
                        0.72 * np.sin(2.0 * np.pi * bf * bt) * np.exp(-bt * 3.8)
                        + 0.28 * np.sin(2.0 * np.pi * bf * 2.0 * bt) * np.exp(-bt * 6.5)
                    ) * gain
                    left[s0:s1] += bass_sig
                    right[s0:s1] += bass_sig

            # Crisp marimba / kalimba 8th-note motif
            for step in range(8):
                s0 = int((bar_start + step * 0.5 * beat_sec) * SAMPLE_RATE)
                s1 = min(n, s0 + int(0.32 * SAMPLE_RATE))
                if s0 < n:
                    mt = np.arange(s1 - s0, dtype=np.float64) / SAMPLE_RATE
                    freq = ch["arp"][step]
                    accent = 1.0 if step % 2 == 0 else 0.72
                    # Marimba fundamental + woody 4th harmonic transient
                    marimba = (
                        0.76 * np.sin(2.0 * np.pi * freq * mt) * np.exp(-mt * 11.5)
                        + 0.24 * np.sin(2.0 * np.pi * freq * 3.98 * mt) * np.exp(-mt * 42.0)
                    ) * 0.125 * accent
                    pan = 0.5 + 0.24 * ((step % 4) - 1.5) / 1.5
                    left[s0:s1] += marimba * (1.1 - pan * 0.35)
                    right[s0:s1] += marimba * (0.75 + pan * 0.35)

            # Soft woodblock click on beats 2 and 4
            for wb in (1.0, 3.0):
                s0 = int((bar_start + wb * beat_sec) * SAMPLE_RATE)
                s1 = min(n, s0 + int(0.06 * SAMPLE_RATE))
                if s0 < n:
                    wt = np.arange(s1 - s0, dtype=np.float64) / SAMPLE_RATE
                    wood = (
                        0.65 * np.sin(2.0 * np.pi * 920.0 * wt) * np.exp(-wt * 65.0)
                        + 0.35 * np.sin(2.0 * np.pi * 1380.0 * wt) * np.exp(-wt * 85.0)
                    ) * 0.08
                    left[s0:s1] += wood * 0.92
                    right[s0:s1] += wood * 1.08

            # Light acoustic shaker on 16ths
            for sh in range(16):
                s0 = int((bar_start + sh * 0.25 * beat_sec) * SAMPLE_RATE)
                s1 = min(n, s0 + int(0.025 * SAMPLE_RATE))
                if s0 < n:
                    ht = np.arange(s1 - s0, dtype=np.float64) / SAMPLE_RATE
                    nz = rng.uniform(-1.0, 1.0, size=s1 - s0)
                    hp = np.diff(nz, prepend=0.0)
                    acc = 0.028 if sh % 4 == 2 else 0.012
                    shaker = hp * np.exp(-ht * 105.0) * acc
                    left[s0:s1] += shaker * 1.1
                    right[s0:s1] += shaker * 0.9

        fade = np.minimum(1.0, t / 0.35) * np.minimum(1.0, (total_dur - t) / 1.2)
        left = np.tanh(left * fade * 1.25) * 0.85
        right = np.tanh(right * fade * 1.25) * 0.85

        interleaved = np.empty(n * 2, dtype=np.int16)
        interleaved[0::2] = np.clip(left * 32767.0, -32767, 32767).astype(np.int16)
        interleaved[1::2] = np.clip(right * 32767.0, -32767, 32767).astype(np.int16)
        with wave.open(str(raw_wav), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(SAMPLE_RATE)
            wf.writeframes(interleaved.tobytes())
    except ImportError:
        l_p, r_p = [0.0] * n, [0.0] * n
        for i in range(n):
            tv = i / SAMPLE_RATE
            bar_idx = int(tv / bar_sec)
            bt = tv - bar_idx * bar_sec
            ch = chords[bar_idx % len(chords)]
            step = int((bt / (0.5 * beat_sec)) % 8)
            st = bt % (0.5 * beat_sec)
            marimba = math.sin(2.0 * math.pi * ch["arp"][step] * st) * math.exp(-st * 12.0) * 0.11
            bass = math.sin(2.0 * math.pi * ch["bass"] * bt) * math.exp(-bt * 3.5) * 0.22
            fade = min(1.0, tv / 0.35) * min(1.0, (total_dur - tv) / 1.2)
            v = math.tanh((marimba + bass) * fade * 1.2) * 0.85
            l_p[i], r_p[i] = v, v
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
            "lowpass=f=9500,highpass=f=40,aecho=0.8:0.65:28:0.12,acompressor=threshold=-14dB:ratio=2.2:attack=12:release=140,loudnorm=I=-16:TP=-1.5:LRA=7",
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
    force_regen = "--force" in sys.argv
    VO_DIR.mkdir(parents=True, exist_ok=True)
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    TIMELINE_OUT.parent.mkdir(parents=True, exist_ok=True)

    dotenv = load_dotenv()
    el_key = os.environ.get("ELEVENLABS_API_KEY") or dotenv.get("ELEVENLABS_API_KEY", "")
    if not el_key or el_key == "sk_your_key_here":
        raise RuntimeError(
            "ELEVENLABS_API_KEY missing or still set to placeholder in .env — ElevenLabs French VO is required."
        )

    voice_id, voice_name = discover_french_voice(el_key)
    print(f"[tunisia-web-audio] Selected ElevenLabs French voice: {voice_name} ({voice_id})")

    raw_scene_data: list[dict[str, Any]] = []
    for idx, sc in enumerate(SCENES):
        beat_num = idx + 1
        raw_mp3 = VO_DIR / f"beat-{beat_num}-raw.mp3"
        final_wav = VO_DIR / f"beat-{beat_num}.wav"
        cache_raw_json = VO_DIR / f"beat-{beat_num}.raw.json"

        need_tts = force_regen or not cache_raw_json.exists() or not raw_mp3.exists()
        if not need_tts:
            cached = json.loads(cache_raw_json.read_text(encoding="utf-8"))
            if cached.get("voText") == sc["voText"] and cached.get("voiceId") == voice_id:
                raw_words = cached["rawWords"]
                model_used = cached["modelUsed"]
            else:
                need_tts = True

        if need_tts:
            raw_words, model_used = synthesize_scene_elevenlabs(sc["voText"], raw_mp3, el_key, voice_id)
            raw_dur_sec = ffprobe_duration(raw_mp3)
            if not raw_words:
                raw_words = fallback_word_timings(sc["voText"], raw_dur_sec)
            cache_raw_json.write_text(
                json.dumps(
                    {
                        "voText": sc["voText"],
                        "voiceId": voice_id,
                        "modelUsed": model_used,
                        "rawDurationSec": raw_dur_sec,
                        "rawWords": raw_words,
                    },
                    ensure_ascii=False,
                ),
                encoding="utf-8",
            )
        else:
            raw_dur_sec = ffprobe_duration(raw_mp3)

        raw_scene_data.append(
            {
                "scene": sc,
                "beatNum": beat_num,
                "rawMp3": raw_mp3,
                "finalWav": final_wav,
                "rawWords": raw_words,
                "rawDurSec": raw_dur_sec,
                "modelUsed": model_used,
            }
        )

    # Compute tempo so total video stays strictly <= MAX_VIDEO_SEC (38.8s < 40s)
    total_padding_sec = sum(sc["leadInSec"] + sc["tailPadSec"] for sc in SCENES)
    total_raw_vo_sec = sum(item["rawDurSec"] for item in raw_scene_data)
    tempo = BASE_TEMPO
    projected_sec = total_padding_sec + (total_raw_vo_sec / tempo)
    if projected_sec > MAX_VIDEO_SEC:
        available_vo_sec = MAX_VIDEO_SEC - total_padding_sec
        needed_tempo = total_raw_vo_sec / max(10.0, available_vo_sec)
        tempo = min(1.22, max(BASE_TEMPO, needed_tempo + 0.015))
        print(f"[tunisia-web-audio] Adjusting tempo from {BASE_TEMPO:.2f} to {tempo:.3f} to stay < {MAX_VIDEO_SEC}s")

    scenes_out: list[dict[str, Any]] = []
    sfx_cues: list[dict[str, Any]] = []
    cursor_frame = 0

    for idx, item in enumerate(raw_scene_data):
        sc = item["scene"]
        beat_num = item["beatNum"]
        vo_dur_sec = master_vo_wav(item["rawMp3"], item["finalWav"], tempo)

        scaled_words = [
            {
                "word": w["word"],
                "startMs": round(w["startMs"] / tempo, 1),
                "endMs": round(w["endMs"] / tempo, 1),
            }
            for w in item["rawWords"]
        ]
        merged_words = merge_display_words(scaled_words)

        lead_frames = int(round(sc["leadInSec"] * FPS))
        last_word_ms = merged_words[-1]["endMs"] if merged_words else vo_dur_sec * 1000.0
        effective_vo_sec = min(vo_dur_sec, (last_word_ms / 1000.0) + 0.16)
        vo_frames = int(math.ceil(effective_vo_sec * FPS))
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

        scenes_out.append(
            {
                "id": sc["id"],
                "index": idx,
                "sceneNumber": beat_num,
                "title": sc["title"],
                "startFrame": cursor_frame,
                "durationFrames": scene_dur_frames,
                "endFrame": cursor_frame + scene_dur_frames,
                "voFile": f"audio/tunisia-web/vo/beat-{beat_num}.wav",
                "voLeadInFrames": lead_frames,
                "voStartFrame": cursor_frame + lead_frames,
                "voDurationSec": round(vo_dur_sec, 3),
                "voDurationFrames": vo_frames,
                "text": sc["voText"],
                "words": words_with_frames,
            }
        )
        print(
            f"  Beat {beat_num}: spoken={last_word_ms/1000:.2f}s | scene={scene_dur_frames/FPS:.2f}s "
            f"({cursor_frame}..{cursor_frame + scene_dur_frames}) | words={len(words_with_frames)}"
        )

        # Beat-synced Isometric Infographic foley cues
        if beat_num == 1:
            sfx_cues.append({"file": "audio/tunisia-web/sfx/cut-slide.wav", "frame": cursor_frame + 18, "volume": 0.48, "label": "Cutaway 500 DT wall"})
            for k_drop in range(4):
                sfx_cues.append({
                    "file": "audio/tunisia-web/sfx/bounce-drop.wav",
                    "frame": cursor_frame + int(scene_dur_frames * (0.48 + k_drop * 0.11)),
                    "volume": 0.30,
                    "label": f"Lead bounce drop #{k_drop+1}",
                })
        elif beat_num == 2:
            sfx_cues.append({"file": "audio/tunisia-web/sfx/route-draw.wav", "frame": cursor_frame + 4, "volume": 0.42, "label": "Route trace to Board B"})
            sfx_cues.append({"file": "audio/tunisia-web/sfx/whoosh-soft.wav", "frame": cursor_frame + 12, "volume": 0.40, "label": "Camera glide to 2000+ DT"})
            sfx_cues.append({"file": "audio/tunisia-web/sfx/pop-icon.wav", "frame": cursor_frame + int(scene_dur_frames * 0.46), "volume": 0.44, "label": "Extruded 2000+ DT lock"})
        elif beat_num == 3:
            sfx_cues.append({"file": "audio/tunisia-web/sfx/inset-open.wav", "frame": cursor_frame + int(scene_dur_frames * 0.16), "volume": 0.45, "label": "Circular < 1.2s inset open"})
            sfx_cues.append({"file": "audio/tunisia-web/sfx/pop-icon.wav", "frame": cursor_frame + int(scene_dur_frames * 0.48), "volume": 0.40, "label": "Sur-mesure design unfold"})
            sfx_cues.append({"file": "audio/tunisia-web/sfx/pop-icon.wav", "frame": cursor_frame + int(scene_dur_frames * 0.76), "volume": 0.40, "label": "SEO & Meta Pixel ping"})
        elif beat_num == 4:
            sfx_cues.append({"file": "audio/tunisia-web/sfx/pop-icon.wav", "frame": cursor_frame + int(scene_dur_frames * 0.22), "volume": 0.42, "label": "Meta ad click"})
            sfx_cues.append({"file": "audio/tunisia-web/sfx/confirm-chime.wav", "frame": cursor_frame + int(scene_dur_frames * 0.72), "volume": 0.56, "label": "WhatsApp / Devis confirmed"})
        elif beat_num == 5:
            sfx_cues.append({"file": "audio/tunisia-web/sfx/whoosh-soft.wav", "frame": cursor_frame + 4, "volume": 0.36, "label": "Pull out to side-by-side ROI"})
            for r_i in range(6):
                sfx_cues.append({
                    "file": "audio/tunisia-web/sfx/pop-icon.wav",
                    "frame": cursor_frame + int(scene_dur_frames * (0.20 + r_i * 0.10)),
                    "volume": 0.28,
                    "label": f"Isotype ROI block #{r_i+1}",
                })
        elif beat_num == 6:
            sfx_cues.append({"file": "audio/tunisia-web/sfx/whoosh-soft.wav", "frame": cursor_frame + 4, "volume": 0.40, "label": "Full scale reveal pull-out"})
            sfx_cues.append({"file": "audio/tunisia-web/sfx/confirm-chime.wav", "frame": cursor_frame + int(scene_dur_frames * 0.54), "volume": 0.52, "label": "CTA legend chime"})

        cursor_frame += scene_dur_frames

    total_frames = cursor_frame
    total_sec = round(total_frames / FPS, 3)
    sfx_cues = [c for c in sfx_cues if 0 <= c["frame"] < total_frames - 2]

    if total_sec >= 40.0:
        raise RuntimeError(f"Video duration {total_sec:.2f}s exceeded 40s limit!")

    print("[tunisia-web-audio] Generating tactile Isometric Infographic SFX...")
    generate_sfx()
    print(f"[tunisia-web-audio] Generating 108 BPM marimba/kalimba BGM ({total_sec:.2f}s)...")
    generate_iso_bgm(total_sec)

    model_tag = raw_scene_data[0]["modelUsed"] if raw_scene_data else "eleven_v4"
    timeline = {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalFrames": total_frames,
        "totalDurationSec": total_sec,
        "voice": f"elevenlabs:{voice_name}:{voice_id}:{model_tag}:fr:tempo={tempo:.3f}",
        "bgmFile": "audio/tunisia-web/bgm-iso.wav",
        "scenes": scenes_out,
        "sfxCues": sfx_cues,
    }

    TIMELINE_OUT.write_text(json.dumps(timeline, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"[tunisia-web-audio] Done! Total duration: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps), sfxCues={len(sfx_cues)}")
    print(f"[tunisia-web-audio] Wrote {TIMELINE_OUT}")


if __name__ == "__main__":
    main()
