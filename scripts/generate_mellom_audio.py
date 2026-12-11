"""
ElevenLabs Norwegian Bokmal Audio, Word-Boundary Alignment, highlightBox Tagging,
112 BPM Dark-Tech Minimalist BGM & Micro-SFX Pipeline for:
  "Mellomfinansiering66s" (@HYPERSKALERS Dark-Mode Architectural Systems Style, #1FD18B)

Generates:
  - public/audio/mellom/vo/scene-1.wav ... scene-7.wav (48kHz stereo mastered ElevenLabs Norwegian VO)
  - public/audio/mellom/bgm-darktech.wav               (112 BPM dark-tech minimalist synth bed)
  - public/audio/mellom/sfx/*.wav                      (whip-blur, ping-emerald, ui-tick, beam-zip, marker-draw, sub-drop, system-hum, ios-notif)
  - src/mellom/mellom-timeline.json                    (frame-accurate 30fps TimelineData + highlightBox flags)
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
MELLOM_AUDIO = ROOT / "public" / "audio" / "mellom"
VO_DIR = MELLOM_AUDIO / "vo"
SFX_DIR = MELLOM_AUDIO / "sfx"
TIMELINE_OUT = ROOT / "src" / "mellom" / "mellom-timeline.json"

FPS = 30
SAMPLE_RATE = 48000
DEFAULT_VOICE_ID = "3XGVM0BScQbNxcC3uOPZ"  # Thomas Magne (Norwegian)
ELEVENLABS_MODEL = "eleven_v4"
ELEVENLABS_LANG = "no"
ALIGN_BASE_TEMPO = 1.12  # Tempo baked into cached raw/*.align.json
TEMPO = 1.18  # Balanced authoritative pace (~70.5s total — neither sluggish nor rushed)

# Tokens that get the signature #4C82F7 Figma selection bounding box in MellomCaptions
HIGHLIGHT_WORDS = {
    "kjøpe",
    "solgt",
    "mellomfinansiering",
    "2026.",
    "6,2",
    "2,6",
    "3,6",
    "6,8",
    "22",
    "15",
    "8",
    "3",
    "28",
    "85",
    "over",
    "170",
    "stresstester",
    "10–15",
    "E-takst",
    "finansieringsbevis.",
    "vurderboligen.no,",
    "vurderboligen.no.",
    "salgstid",
    "e-post,",
    "Gratis,",
}

SCENES: list[dict[str, Any]] = [
    {
        "id": "mellom-1-hook",
        "title": "Hook — Kjøpe ny bolig før du har solgt den gamle?",
        "voText": (
            "Vurderer du å kjøpe ny bolig før du har solgt den gamle? "
            "Her er hva tre måneder med mellomfinansiering faktisk koster deg i to tusen og tjueseks."
        ),
        "leadInSec": 0.12,
        "tailPadSec": 0.14,
    },
    {
        "id": "mellom-2-structure",
        "title": "Lånestrukturen — 6,2 mill. bolig, 2,6 mill. lån, 3,6 mill. egenkapital",
        "voText": (
            "La oss si at boligen din er verdt seks komma to millioner, "
            "med to komma seks millioner i restlån. Da må du mellomfinansiere "
            "tre komma seks millioner i bundet egenkapital, vanligvis til rundt seks komma åtte prosent rente."
        ),
        "leadInSec": 0.12,
        "tailPadSec": 0.14,
    },
    {
        "id": "mellom-3-monthly",
        "title": "Månedskostnaden — 15 912 + 8 957 + 3 500 = 28 369 kr/mnd netto",
        "voText": (
            "Etter tjueto prosent skattefradrag betaler du femten tusen ni hundre kroner i måneden "
            "på mellomfinansieringen, nesten ni tusen i renter på det gamle lånet, pluss tre tusen "
            "fem hundre i faste bokostnader uten fradrag. Totalt tjueåtte tusen tre hundre og sekstini "
            "kroner i måneden netto."
        ),
        "leadInSec": 0.12,
        "tailPadSec": 0.14,
    },
    {
        "id": "mellom-4-months",
        "title": "3 mnd. vs. 6 mnd. — 85 107 kr dobles til over 170 000 kr",
        "voText": (
            "Med tre måneders overlapp blir regningen åttifem tusen ett hundre kroner. "
            "Tar salget seks måneder, dobles den til over hundre og sytti tusen."
        ),
        "leadInSec": 0.12,
        "tailPadSec": 0.14,
    },
    {
        "id": "mellom-5-stresstest",
        "title": "Bankens skjulte kutt — −10 til 15 % stresstest & krav om fersk E-takst",
        "voText": (
            "Og husk bankens skjulte kutt: De stresstester normalt salgsprisen ned ti til femten "
            "prosent, og krever fersk E-takst før du får finansieringsbevis."
        ),
        "leadInSec": 0.12,
        "tailPadSec": 0.14,
    },
    {
        "id": "mellom-6-cutaway",
        "title": "2-etasjers system — Kalkulator + lokal E-takst & salgstid",
        "voText": (
            "Test dine egne tall i mellomfinansieringskalkulatoren på vurderboligen punktum no, "
            "og få gratis lokal prisvurdering og forventet salgstid før du byr."
        ),
        "leadInSec": 0.12,
        "tailPadSec": 0.14,
    },
    {
        "id": "mellom-7-lockscreen",
        "title": "CTA — Gratis, uten e-post, uforpliktende",
        "voText": "Gratis, uten e-post, og helt uforpliktende på vurderboligen punktum no.",
        "leadInSec": 0.14,
        "minTotalSec": 5.80,  # Unhurried warm tabletop lockscreen ending
        "tailPadSec": 1.10,
    },
]

DISPLAY_REPLACEMENTS: list[tuple[list[str], str]] = [
    (["to", "tusen", "og", "tjueseks"], "2026"),
    (["seks", "komma", "to", "millioner"], "6,2 mill."),
    (["to", "komma", "seks", "millioner"], "2,6 mill."),
    (["tre", "komma", "seks", "millioner"], "3,6 mill."),
    (["seks", "komma", "åtte", "prosent"], "6,8 %"),
    (["tjueto", "prosent"], "22 %"),
    (["femten", "tusen", "ni", "hundre", "kroner"], "15 912 kr"),
    (["nesten", "ni", "tusen"], "8 957 kr"),
    (["tre", "tusen", "fem", "hundre"], "3 500 kr"),
    (["tjueåtte", "tusen", "tre", "hundre", "og", "sekstini", "kroner"], "28 369 kr"),
    (["åttifem", "tusen", "ett", "hundre", "kroner"], "85 107 kr"),
    (["hundre", "og", "sytti", "tusen"], "170 000 kr"),
    (["ti", "til", "femten", "prosent"], "10–15 %"),
    (["e", "takst"], "E-takst"),
    (["vurderboligen", "punktum", "no"], "vurderboligen.no"),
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
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", check=True)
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


def normalize_tok(w: str) -> str:
    return re.sub(r"[^\wæøåÆØÅ]+", "", w).lower()


def alignment_to_words(alignment: dict[str, Any], tempo: float) -> list[dict[str, Any]]:
    chars: list[str] = alignment.get("characters", [])
    starts: list[float] = alignment.get("character_start_times_seconds", [])
    ends: list[float] = alignment.get("character_end_times_seconds", [])
    words: list[dict[str, Any]] = []
    cur: list[str] = []
    w0: float | None = None
    w1: float = 0.0
    for ch, s_t, e_t in zip(chars, starts, ends):
        if ch.isspace():
            if cur and w0 is not None:
                words.append(
                    {
                        "word": "".join(cur),
                        "startMs": round((w0 * 1000.0) / tempo, 1),
                        "endMs": round((w1 * 1000.0) / tempo, 1),
                    }
                )
                cur = []
                w0 = None
        else:
            if w0 is None:
                w0 = s_t
            w1 = e_t
            cur.append(ch)
    if cur and w0 is not None:
        words.append(
            {
                "word": "".join(cur),
                "startMs": round((w0 * 1000.0) / tempo, 1),
                "endMs": round((w1 * 1000.0) / tempo, 1),
            }
        )
    return words


def merge_display_words(raw_words: list[dict[str, Any]]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    i = 0
    n = len(raw_words)
    while i < n:
        matched = False
        for seq, rep in DISPLAY_REPLACEMENTS:
            m = len(seq)
            if i + m <= n:
                win = [normalize_tok(raw_words[i + k]["word"]) for k in range(m)]
                if win == seq:
                    last_raw = raw_words[i + m - 1]["word"]
                    pm = re.search(r"([.,!?]+)$", last_raw)
                    trailing = pm.group(1) if pm else ""
                    out.append(
                        {
                            "word": rep + trailing,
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


def should_highlight_box(word_str: str) -> bool:
    if any(ch.isdigit() for ch in word_str) or "%" in word_str or "vurderboligen" in word_str.lower():
        return True
    if word_str in HIGHLIGHT_WORDS or word_str.rstrip(".,!?:") in HIGHLIGHT_WORDS:
        return True
    return False


def synthesize_elevenlabs(text: str, raw_mp3: Path, api_key: str, voice_id: str) -> list[dict[str, Any]]:
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps"
    payload = json.dumps(
        {
            "text": text,
            "model_id": ELEVENLABS_MODEL,
            "language_code": ELEVENLABS_LANG,
            "voice_settings": {
                "stability": 0.54,
                "similarity_boost": 0.78,
                "style": 0.18,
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
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        detail = err.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"ElevenLabs HTTP {err.code}: {detail}") from err

    audio_b64 = data.get("audio_base64")
    if not audio_b64:
        raise RuntimeError("ElevenLabs returned empty audio_base64")
    raw_mp3.write_bytes(base64.b64decode(audio_b64))
    alignment = data.get("alignment") or data.get("normalized_alignment") or {}
    return alignment_to_words(alignment, TEMPO)


def master_vo_wav(raw_mp3: Path, out_wav: Path) -> float:
    af = (
        f"atempo={TEMPO:.3f},"
        "highpass=f=85,"
        "equalizer=f=220:t=q:w=1.2:g=1.4,"
        "equalizer=f=3400:t=q:w=1.3:g=2.5,"
        "equalizer=f=9000:t=q:w=0.9:g=1.4,"
        "acompressor=threshold=-17dB:ratio=3.5:attack=5:release=90:makeup=2,"
        "loudnorm=I=-15:TP=-1.4:LRA=5"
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
    """Synthesize @HYPERSKALERS-grade dark-tech minimalist tactile micro-SFX."""
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    rng = random.Random(2026)

    # 1. whip-blur.wav (0.32s) — clean camera whip-pan air whoosh + low body
    dur = 0.32
    n = int(dur * SAMPLE_RATE)
    l_buf = [0.0] * n
    r_buf = [0.0] * n
    lp_l = lp_r = 0.0
    ph = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        u = t / dur
        env = math.sin(math.pi * u) ** 1.3
        cutoff = 360.0 + 3200.0 * (math.sin(math.pi * u) ** 2.0)
        a = min(0.95, 2.0 * math.pi * cutoff / SAMPLE_RATE)
        lp_l += a * (rng.uniform(-1.0, 1.0) - lp_l)
        lp_r += a * (rng.uniform(-1.0, 1.0) - lp_r)
        ph += 2.0 * math.pi * (140.0 * (0.4 ** u)) / SAMPLE_RATE
        l_buf[i] = (lp_l * 0.45 * env + math.sin(ph) * math.exp(-u * 4.5) * 0.28) * 0.85
        r_buf[i] = (lp_r * 0.45 * env + math.sin(ph) * math.exp(-u * 4.5) * 0.28) * 0.85
    write_stereo_wav(SFX_DIR / "whip-blur.wav", l_buf, r_buf)

    # 2. ping-emerald.wav (0.38s) — clean luminous glass sonar pulse
    dur = 0.38
    n = int(dur * SAMPLE_RATE)
    buf = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.006) * math.exp(-t * 10.5)
        buf[i] = (0.62 * math.sin(2 * math.pi * 880.0 * t) + 0.28 * math.sin(2 * math.pi * 1760.0 * t)) * env * 0.72
    write_stereo_wav(SFX_DIR / "ping-emerald.wav", buf, buf)

    # 3. ui-tick.wav (0.045s) — crisp Linear/Apple snap-grid block tick
    dur = 0.045
    n = int(dur * SAMPLE_RATE)
    buf = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 145.0)
        buf[i] = (0.60 * math.sin(2 * math.pi * 1950.0 * t) + 0.25 * rng.uniform(-1.0, 1.0) * math.exp(-t * 280.0)) * env * 0.65
    write_stereo_wav(SFX_DIR / "ui-tick.wav", buf, buf)

    # 4. beam-zip.wav (0.28s) — upward curved lead beam shimmer
    dur = 0.28
    n = int(dur * SAMPLE_RATE)
    buf = [0.0] * n
    ph = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        u = t / dur
        f = 520.0 + 960.0 * (u ** 1.4)
        ph += 2.0 * math.pi * f / SAMPLE_RATE
        env = math.sin(math.pi * u) ** 1.1
        buf[i] = math.sin(ph) * env * 0.55
    write_stereo_wav(SFX_DIR / "beam-zip.wav", buf, buf)

    # 5. marker-draw.wav (0.34s) — felt-tip marker cross-out on physical wall calendar
    dur = 0.34
    n = int(dur * SAMPLE_RATE)
    buf = [0.0] * n
    hp = 0.0
    prev = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        u = t / dur
        nz = rng.uniform(-1.0, 1.0)
        hp = 0.85 * (hp + nz - prev)
        prev = nz
        env = math.sin(math.pi * u) ** 0.8
        buf[i] = hp * env * 0.42
    write_stereo_wav(SFX_DIR / "marker-draw.wav", buf, buf)

    # 6. sub-drop.wav (0.62s) — authoritative weight impact for 85 107 kr / 170 214 kr / -15%
    dur = 0.62
    n = int(dur * SAMPLE_RATE)
    buf = [0.0] * n
    ph = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        f = 110.0 * math.exp(-t * 8.0) + 42.0
        ph += 2.0 * math.pi * f / SAMPLE_RATE
        env = min(1.0, t / 0.008) * math.exp(-t * 5.2)
        buf[i] = math.sin(ph) * env * 0.88
    write_stereo_wav(SFX_DIR / "sub-drop.wav", buf, buf)

    # 7. system-hum.wav (0.85s) — clean architectural cutaway power-up chord
    dur = 0.85
    n = int(dur * SAMPLE_RATE)
    buf = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.09) * math.exp(-t * 3.0)
        chord = (
            0.40 * math.sin(2 * math.pi * 220.0 * t)
            + 0.32 * math.sin(2 * math.pi * 329.63 * t)
            + 0.25 * math.sin(2 * math.pi * 440.0 * t)
            + 0.16 * math.sin(2 * math.pi * 659.25 * t)
        )
        buf[i] = chord * env * 0.72
    write_stereo_wav(SFX_DIR / "system-hum.wav", buf, buf)

    # 8. ios-notif.wav (0.26s) — clean two-note emerald iOS lockscreen ping (B5 -> E6)
    dur = 0.26
    n = int(dur * SAMPLE_RATE)
    buf = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        n1 = math.sin(2 * math.pi * 987.77 * t) * math.exp(-t * 20.0) * 0.42
        t2 = max(0.0, t - 0.065)
        n2 = math.sin(2 * math.pi * 1318.51 * t2) * math.exp(-t2 * 14.0) * 0.48 if t >= 0.065 else 0.0
        buf[i] = (n1 + n2) * 0.85
    write_stereo_wav(SFX_DIR / "ios-notif.wav", buf, buf)


def generate_bgm(total_sec: float) -> None:
    """Synthesize pulsing 116 BPM dark-tech minimalist synth bass + soft felt pluck bed."""
    bpm = 116.0
    beat = 60.0 / bpm
    n_tot = int(math.ceil((total_sec + 1.0) * SAMPLE_RATE))
    l_buf = [0.0] * n_tot
    r_buf = [0.0] * n_tot

    roots = [55.0, 55.0, 49.0, 61.74]  # A1 -> G1 -> B1 minimal tech pulse
    total_beats = int(total_sec / beat) + 2
    for b in range(total_beats):
        t0 = b * beat
        idx0 = int(t0 * SAMPLE_RATE)
        f0 = roots[(b // 4) % len(roots)]
        # Tight 8th-note sub-bass pulse + airy muted synth pluck on beat 1 & 3
        for sub in (0.0, 0.5):
            st = t0 + sub * beat
            s_idx = int(st * SAMPLE_RATE)
            dur = beat * 0.44
            sn = int(dur * SAMPLE_RATE)
            for k in range(sn):
                if s_idx + k >= n_tot:
                    break
                tk = k / SAMPLE_RATE
                env = min(1.0, tk / 0.008) * math.exp(-tk * 8.5)
                amp = 0.24 if sub == 0.0 else 0.14
                bass = (0.72 * math.sin(2 * math.pi * f0 * tk) + 0.28 * math.sin(4 * math.pi * f0 * tk)) * env * amp
                l_buf[s_idx + k] += bass
                r_buf[s_idx + k] += bass

        # Minimal soft high-hat / click grain on beats 2 & 4
        if b % 2 == 1:
            hat_n = int(0.035 * SAMPLE_RATE)
            rng_h = random.Random(b)
            for k in range(hat_n):
                if idx0 + k >= n_tot:
                    break
                tk = k / SAMPLE_RATE
                val = rng_h.uniform(-1.0, 1.0) * math.exp(-tk * 120.0) * 0.045
                l_buf[idx0 + k] += val * 0.9
                r_buf[idx0 + k] += val * 1.1

    write_stereo_wav(MELLOM_AUDIO / "bgm-darktech.wav", l_buf, r_buf)


def verify_whisper(wavs: list[tuple[str, Path]]) -> None:
    try:
        import numpy as np
        import soundfile as sf
        import soxr
        from faster_whisper import WhisperModel
    except ImportError as exc:
        print(f"WARN: faster_whisper check skipped ({exc})")
        return

    print("Running faster-whisper ASR check on Norwegian VO...")
    model = WhisperModel("small", device="cpu", compute_type="int8")
    for sid, wpath in wavs:
        audio, sr = sf.read(str(wpath), dtype="float32")
        if audio.ndim > 1:
            audio = audio.mean(axis=1)
        if sr != 16000:
            audio = soxr.resample(audio, sr, 16000).astype(np.float32)
        segs, info = model.transcribe(audio, language="no", beam_size=3)
        txt = " ".join(s.text.strip() for s in segs).strip()
        print(f"  [ASR {sid}] lang={info.language} ({info.language_probability:.2f}) -> {txt}")
        if not txt:
            raise RuntimeError(f"Empty ASR for {wpath}")


def main() -> int:
    env = load_dotenv()
    api_key = env.get("ELEVENLABS_API_KEY") or os.environ.get("ELEVENLABS_API_KEY", "")
    raw_voice = (env.get("ELEVENLABS_VOICE_ID") or os.environ.get("ELEVENLABS_VOICE_ID") or "").strip()
    voice_id = DEFAULT_VOICE_ID if (not raw_voice or "your_voice_id" in raw_voice) else raw_voice
    if not api_key or "your_key" in api_key:
        print("ERROR: Missing valid ELEVENLABS_API_KEY in .env", file=sys.stderr)
        return 1

    VO_DIR.mkdir(parents=True, exist_ok=True)
    raw_dir = VO_DIR / "raw"
    raw_dir.mkdir(parents=True, exist_ok=True)

    print(f"Synthesizing Norwegian Bokmal VO ({ELEVENLABS_MODEL}, voice={voice_id}, tempo={TEMPO}, fps={FPS})...")

    cursor_frame = 0
    scenes_out: list[dict[str, Any]] = []
    whisper_targets: list[tuple[str, Path]] = []

    remaster_only = "--remaster" in sys.argv
    for idx, sc in enumerate(SCENES):
        sid = sc["id"]
        raw_mp3 = raw_dir / f"{sid}.mp3"
        align_json = raw_dir / f"{sid}.align.json"
        out_wav = VO_DIR / f"scene-{idx + 1}.wav"

        if remaster_only and raw_mp3.exists() and align_json.exists():
            cached_words = json.loads(align_json.read_text(encoding="utf-8"))
            scale = ALIGN_BASE_TEMPO / TEMPO
            raw_words = [
                {
                    "word": w["word"],
                    "startMs": round(w["startMs"] * scale, 1),
                    "endMs": round(w["endMs"] * scale, 1),
                }
                for w in cached_words
            ]
            vo_dur = master_vo_wav(raw_mp3, out_wav)
            print(f"  [{idx+1}/{len(SCENES)}] {sid}: remastered @ {TEMPO}x ({vo_dur:.2f}s)")
        elif raw_mp3.exists() and out_wav.exists() and align_json.exists() and "--force" not in sys.argv:
            raw_words = json.loads(align_json.read_text(encoding="utf-8"))
            vo_dur = ffprobe_duration(out_wav)
            print(f"  [{idx+1}/{len(SCENES)}] {sid}: cached ({vo_dur:.2f}s)")
        else:
            raw_words = synthesize_elevenlabs(sc["voText"], raw_mp3, api_key, voice_id)
            align_json.write_text(json.dumps(raw_words, ensure_ascii=False, indent=2), encoding="utf-8")
            vo_dur = master_vo_wav(raw_mp3, out_wav)
            print(f"  [{idx+1}/{len(SCENES)}] {sid}: synthesized {vo_dur:.2f}s")

        whisper_targets.append((sid, out_wav))
        merged = merge_display_words(raw_words)

        lead_frames = max(2, round(float(sc["leadInSec"]) * FPS))
        vo_frames = math.ceil(vo_dur * FPS)
        tail_frames = max(2, round(float(sc["tailPadSec"]) * FPS))
        min_frames = round(float(sc.get("minTotalSec", 0.0)) * FPS)
        dur_frames = max(min_frames, lead_frames + vo_frames + tail_frames)

        start_frame = cursor_frame
        vo_start_frame = start_frame + lead_frames
        end_frame = start_frame + dur_frames
        cursor_frame = end_frame

        words_out = []
        for w in merged:
            lsf = max(0, round((w["startMs"] / 1000.0) * FPS))
            lef = max(lsf + 2, round((w["endMs"] / 1000.0) * FPS))
            words_out.append(
                {
                    "word": w["word"],
                    "spoken": w["spoken"],
                    "startMs": w["startMs"],
                    "endMs": w["endMs"],
                    "localStartFrame": lsf,
                    "localEndFrame": lef,
                    "startFrame": vo_start_frame + lsf,
                    "endFrame": vo_start_frame + lef,
                    "highlightBox": should_highlight_box(w["word"]),
                }
            )

        scenes_out.append(
            {
                "id": sid,
                "index": idx,
                "sceneNumber": idx + 1,
                "title": sc["title"],
                "startFrame": start_frame,
                "durationFrames": dur_frames,
                "endFrame": end_frame,
                "voFile": f"audio/mellom/vo/scene-{idx + 1}.wav",
                "voLeadInFrames": lead_frames,
                "voStartFrame": vo_start_frame,
                "voDurationSec": round(vo_dur, 4),
                "voDurationFrames": vo_frames,
                "text": sc["voText"],
                "words": words_out,
            }
        )

    if "--skip-asr" not in sys.argv:
        verify_whisper(whisper_targets)

    total_frames = cursor_frame
    total_sec = round(total_frames / FPS, 4)

    generate_sfx()
    generate_bgm(total_sec)

    # Balanced tactile micro-SFX cues synced to the 16 natural sentence-paced clips
    s1, s2, s3, s4, s5, s6, s7 = scenes_out
    sfx_cues = [
        {"file": "audio/mellom/sfx/ping-emerald.wav", "frame": s1["startFrame"] + 4, "volume": 0.44, "label": "C1 Dual-house bridge"},
        {"file": "audio/mellom/sfx/beam-zip.wav", "frame": s1["startFrame"] + round(s1["durationFrames"] * 0.48), "volume": 0.45, "label": "C2 Street pull-back"},
        {"file": "audio/mellom/sfx/whip-blur.wav", "frame": s1["endFrame"] - 6, "volume": 0.50, "label": "S1->S2 Smooth whip"},
        {"file": "audio/mellom/sfx/ping-emerald.wav", "frame": s2["startFrame"] + 6, "volume": 0.45, "label": "C3 6,2M blueprint scan"},
        {"file": "audio/mellom/sfx/beam-zip.wav", "frame": s2["startFrame"] + round(s2["durationFrames"] * 0.36), "volume": 0.48, "label": "C4 3D equity laser slice"},
        {"file": "audio/mellom/sfx/sub-drop.wav", "frame": s2["startFrame"] + round(s2["durationFrames"] * 0.68), "volume": 0.50, "label": "C5 6,8% rate tachometer"},
        {"file": "audio/mellom/sfx/whip-blur.wav", "frame": s3["startFrame"] - 5, "volume": 0.48, "label": "S2->S3 Smooth whip"},
        {"file": "audio/mellom/sfx/ui-tick.wav", "frame": s3["startFrame"] + 12, "volume": 0.45, "label": "C6 Bridge loan 15 912"},
        {"file": "audio/mellom/sfx/ui-tick.wav", "frame": s3["startFrame"] + round(s3["durationFrames"] * 0.28), "volume": 0.45, "label": "C7 Old mortgage 8 957"},
        {"file": "audio/mellom/sfx/ui-tick.wav", "frame": s3["startFrame"] + round(s3["durationFrames"] * 0.54), "volume": 0.45, "label": "C8 Utilities 3 500"},
        {"file": "audio/mellom/sfx/sub-drop.wav", "frame": s3["startFrame"] + round(s3["durationFrames"] * 0.76), "volume": 0.56, "label": "C9 iPad 28 369/mnd sum"},
        {"file": "audio/mellom/sfx/beam-zip.wav", "frame": s4["startFrame"] + 10, "volume": 0.50, "label": "C10 Split-plane 3 mnd beams"},
        {"file": "audio/mellom/sfx/sub-drop.wav", "frame": s4["startFrame"] + round(s4["durationFrames"] * 0.50), "volume": 0.58, "label": "C11 Split-plane 6 mnd 170 214"},
        {"file": "audio/mellom/sfx/whip-blur.wav", "frame": s5["startFrame"] - 6, "volume": 0.50, "label": "S4->S5 Office wall"},
        {"file": "audio/mellom/sfx/marker-draw.wav", "frame": s5["startFrame"] + 20, "volume": 0.62, "label": "C12 Wall stress slash"},
        {"file": "audio/mellom/sfx/ping-emerald.wav", "frame": s5["startFrame"] + round(s5["durationFrames"] * 0.54), "volume": 0.54, "label": "C13 E-takst seal stamp"},
        {"file": "audio/mellom/sfx/system-hum.wav", "frame": s6["startFrame"] + 4, "volume": 0.56, "label": "C14 HQ peel & power-up"},
        {"file": "audio/mellom/sfx/beam-zip.wav", "frame": s6["startFrame"] + round(s6["durationFrames"] * 0.48), "volume": 0.48, "label": "C15 Calculator iPhone pop"},
        {"file": "audio/mellom/sfx/ios-notif.wav", "frame": s7["startFrame"] + 16, "volume": 0.54, "label": "C16 Lockscreen notif 1"},
        {"file": "audio/mellom/sfx/ios-notif.wav", "frame": s7["startFrame"] + 40, "volume": 0.54, "label": "C16 Lockscreen notif 2"},
        {"file": "audio/mellom/sfx/ios-notif.wav", "frame": s7["startFrame"] + 64, "volume": 0.54, "label": "C16 Lockscreen notif 3"},
    ]

    # Verify zero missing files & bounds
    missing = []
    for sc in scenes_out:
        if not (ROOT / "public" / sc["voFile"]).exists():
            missing.append(sc["voFile"])
    for cue in sfx_cues:
        if not (ROOT / "public" / cue["file"]).exists():
            missing.append(cue["file"])
    if not (ROOT / "public" / "audio" / "mellom" / "bgm-darktech.wav").exists():
        missing.append("audio/mellom/bgm-darktech.wav")
    if missing:
        raise RuntimeError(f"Missing audio files: {missing}")

    timeline = {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalFrames": total_frames,
        "totalDurationSec": total_sec,
        "voice": voice_id,
        "bgmFile": "audio/mellom/bgm-darktech.wav",
        "scenes": scenes_out,
        "sfxCues": sfx_cues,
    }

    TIMELINE_OUT.parent.mkdir(parents=True, exist_ok=True)
    TIMELINE_OUT.write_text(json.dumps(timeline, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"DONE -> {TIMELINE_OUT} ({total_sec:.2f}s, {total_frames} frames @ {FPS}fps, {len(sfx_cues)} SFX cues)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
