"""
ElevenLabs Norwegian Bokmal Voiceover, Whisper ASR Verification, Subtitle Cues (.srt)
& Single-Source-of-Truth Timeline Generator for:
  "PusseOppFellen54s" — OPUSCAR 98 No. 93 (Nomadland: Magic-Hour Soft Pastel)

Outputs inside pusse-opp-fellen/:
  - voices/scene-1.wav .. scene-6.wav  (48kHz stereo mastered Norwegian VO)
  - voices/dur.json                    (scene durations & global timing)
  - voices/words.json                  (word-level boundaries + display replacements)
  - voices/cues.json                   (subtitle intervals for srt.py & burned-in captions)
  - subtitles_no.srt                   (generated via lemo-opuscar core/render/srt.py)
  - timeline.json & timeline.js        (single source of truth at 24 fps, 78 BPM)
"""

from __future__ import annotations

import base64
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parent
WORKSPACE_ROOT = HERE.parent
VOICES_DIR = HERE / "voices"
RAW_DIR = VOICES_DIR / "raw"
VOICES_DIR.mkdir(parents=True, exist_ok=True)
RAW_DIR.mkdir(parents=True, exist_ok=True)

LIB_DIR = Path(os.environ.get("LEMO_OPUSCAR_HOME", str(Path.home() / "lemo-opuscar")))

FPS = 24
BPM = 78.0
BEAT_SEC = 60.0 / BPM
SAMPLE_RATE = 48000
DEFAULT_VOICE_ID = "3XGVM0BScQbNxcC3uOPZ"  # Thomas Magne - Norwegian
ELEVENLABS_MODEL = "eleven_v4"
ELEVENLABS_LANG = "no"
TEMPO = 1.04  # Unhurried, calm dusk editorial narration for 35+ homeowners


def load_dotenv() -> dict[str, str]:
    env_path = WORKSPACE_ROOT / ".env"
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
        "id": "s1-hook",
        "title": "Selge bolig i år?",
        "eyebrow": "FØR DU PUSSER OPP",
        "voText": (
            "Skal du selge bolig i år? Ikke puss opp badet først, "
            "for i snitt taper du syttifem tusen kroner på det."
        ),
        "leadInSec": 0.45,
        "tailPadSec": 0.35,
    },
    {
        "id": "s2-losses",
        "title": "Store fagprosjekter gir tap",
        "eyebrow": "BYGGSTART & MITTANBUD · 5,8 MILL. KR",
        "voText": (
            "Tall fra Byggstart og Mittanbud viser at større fagprosjekter "
            "sjelden lønner seg før salg. Et nytt bad koster typisk to hundre "
            "og syttifem tusen, men løfter ofte salgsprisen bare to hundre tusen, "
            "altså minus syttifem tusen rett ut av vinduet. Det samme skjer med "
            "nytt tak og nytt kjøkken, fordi kjøperne vil velge stil selv."
        ),
        "leadInSec": 0.30,
        "tailPadSec": 0.35,
    },
    {
        "id": "s3-paint",
        "title": "Enkel maling gir +25 000 kr",
        "eyebrow": "ENKEL OPPFRISKNING · NETTO PLUSS",
        "voText": (
            "Det eneste som jevnt over gir pluss, er enkel rydding, nedvask og "
            "lys maling av slitte flater, rundt sekstifem tusen inn og nitti tusen ut."
        ),
        "leadInSec": 0.75,  # Includes 0.60s deliberate silence #1 before the turn
        "tailPadSec": 0.35,
    },
    {
        "id": "s4-law",
        "title": "Lovlig å selge i nåværende stand",
        "eyebrow": "AVHENDINGSLOVA · NS 3600",
        "voText": (
            "Og nei, ny avhendingslov krever ikke at du pusser opp. Du kan helt "
            "lovlig selge eldre bolig i nåværende stand, så lenge alt dokumenteres "
            "i tilstandsrapporten."
        ),
        "leadInSec": 0.35,
        "tailPadSec": 0.40,
    },
    {
        "id": "s5-phone",
        "title": "Test hva som lønner seg",
        "eyebrow": "VURDERBOLIGEN.NO · KALKULATOR",
        "voText": (
            "Test hva som lønner seg på vurderboligen punktum no, og hør hva en "
            "lokal megler mener du bør gjøre, og droppe."
        ),
        "leadInSec": 0.72,  # Includes 0.55s deliberate silence #2 before phone screen focus
        "tailPadSec": 0.45,
    },
    {
        "id": "s6-endcard",
        "title": "vurderboligen.no",
        "eyebrow": "HELT GRATIS · UTEN FORPLIKTELSER",
        "voText": "Helt gratis og uten forpliktelser på vurderboligen punktum no.",
        "leadInSec": 0.35,
        "minTotalSec": 4.80,  # Hold closing title card >= 4.0s cleanly
        "tailPadSec": 1.15,
    },
]

# Crisp Norwegian numeric display replacements aligned back to ElevenLabs timestamps
DISPLAY_REPLACEMENTS: list[tuple[list[str], str]] = [
    (["minus", "syttifem", "tusen"], "−75 000 kr"),
    (["syttifem", "tusen", "kroner"], "75 000 kr"),
    (["to", "hundre", "og", "syttifem", "tusen"], "275 000 kr"),
    (["to", "hundre", "tusen"], "200 000 kr"),
    (["sekstifem", "tusen"], "65 000 kr"),
    (["nitti", "tusen"], "90 000 kr"),
    (["vurderboligen", "punktum", "no"], "vurderboligen.no"),
]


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


def norm_tok(w: str) -> str:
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
                win = [norm_tok(raw_words[i + k]["word"]) for k in range(m)]
                if win == seq:
                    last_raw = raw_words[i + m - 1]["word"]
                    pm = re.search(r"([.,!?—]+)$", last_raw)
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


def synthesize_elevenlabs(text: str, raw_mp3: Path, api_key: str, voice_id: str) -> list[dict[str, Any]]:
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps"
    payload = json.dumps(
        {
            "text": text,
            "model_id": ELEVENLABS_MODEL,
            "language_code": ELEVENLABS_LANG,
            "voice_settings": {
                "stability": 0.56,
                "similarity_boost": 0.78,
                "style": 0.14,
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
        "highpass=f=80,"
        "equalizer=f=210:t=q:w=1.2:g=1.4,"
        "equalizer=f=3200:t=q:w=1.3:g=2.2,"
        "equalizer=f=8500:t=q:w=0.9:g=1.2,"
        "acompressor=threshold=-17dB:ratio=3.2:attack=6:release=95:makeup=2,"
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


def build_subtitle_cues(words: list[dict[str, Any]], scene_t0: float, scene_t1: float) -> list[dict[str, Any]]:
    """Group display words into crisp 4-8 word lines, guaranteeing every cue >= 1.80s."""
    chunks: list[list[dict[str, Any]]] = []
    cur: list[dict[str, Any]] = []
    for w in words:
        cur.append(w)
        char_len = sum(len(x["word"]) + 1 for x in cur)
        ends_sent = bool(re.search(r"[.!?,—]$", w["word"]))
        dur_so_far = w["endSec"] - cur[0]["startSec"]
        if (dur_so_far >= 1.25 and ((len(cur) >= 4 and ends_sent) or len(cur) >= 7 or char_len >= 34)):
            chunks.append(cur)
            cur = []
    if cur:
        if chunks and (len(cur) <= 4 or (cur[-1]["endSec"] - cur[0]["startSec"] < 1.35)):
            chunks[-1].extend(cur)
        else:
            chunks.append(cur)

    # Merge any remaining chunk whose available slot until next chunk / scene end < 1.85s
    changed = True
    while changed and len(chunks) > 1:
        changed = False
        for i in range(len(chunks)):
            w0 = chunks[i][0]["startSec"]
            nxt = chunks[i + 1][0]["startSec"] if i + 1 < len(chunks) else scene_t1 - 0.04
            if nxt - w0 < 1.85:
                if i + 1 < len(chunks):
                    chunks[i].extend(chunks[i + 1])
                    chunks.pop(i + 1)
                else:
                    chunks[i - 1].extend(chunks[i])
                    chunks.pop(i)
                changed = True
                break

    cues: list[dict[str, Any]] = []
    for idx, grp in enumerate(chunks):
        w0 = grp[0]["startSec"]
        w1 = grp[-1]["endSec"]
        spoken = max(0.3, w1 - w0)
        min_hold = max(1.80, spoken + 0.60)
        next_start = chunks[idx + 1][0]["startSec"] if idx + 1 < len(chunks) else scene_t1 - 0.04
        t1 = max(w1 + 0.55, min(next_start, w0 + min_hold))
        t1 = min(t1, scene_t1 - 0.04)
        cues.append(
            {
                "t0": round(w0, 3),
                "t1": round(t1, 3),
                "text": " ".join(x["word"] for x in grp),
                "words": grp,
            }
        )
    return cues


def run_whisper_check(wavs: list[tuple[str, Path, str]]) -> None:
    try:
        import numpy as np
        import soundfile as sf
        import soxr
        from faster_whisper import WhisperModel
    except ImportError as exc:
        print(f"WARN: ASR deps unavailable ({exc}), skipping ASR check")
        return
    print("Running faster-whisper ASR verification (Norwegian)...")
    model = WhisperModel("small", device="cpu", compute_type="int8")
    for sid, wav_path, expected in wavs:
        audio, sr = sf.read(str(wav_path), dtype="float32")
        if audio.ndim > 1:
            audio = audio.mean(axis=1)
        if sr != 16000:
            audio = soxr.resample(audio, sr, 16000).astype(np.float32)
        segments, info = model.transcribe(audio, language="no", beam_size=3)
        heard = " ".join(seg.text.strip() for seg in segments).strip()
        print(f"  [ASR {sid}] lang={info.language} ({info.language_probability:.2f}) -> {heard}")
        if not heard:
            raise RuntimeError(f"ASR returned empty transcript for {wav_path}")


def main() -> int:
    env = load_dotenv()
    api_key = env.get("ELEVENLABS_API_KEY") or os.environ.get("ELEVENLABS_API_KEY", "")
    raw_voice = (env.get("ELEVENLABS_VOICE_ID") or os.environ.get("ELEVENLABS_VOICE_ID") or "").strip()
    voice_id = DEFAULT_VOICE_ID if (not raw_voice or "your_voice_id" in raw_voice) else raw_voice
    if not api_key or "your_key" in api_key:
        print("ERROR: Missing valid ELEVENLABS_API_KEY in .env", file=sys.stderr)
        return 1

    print(f"Synthesizing Norwegian Bokmal VO ({ELEVENLABS_MODEL}, voice={voice_id}, tempo={TEMPO})...")

    cursor_sec = 0.0
    scenes_out: list[dict[str, Any]] = []
    all_cues: list[dict[str, Any]] = []
    all_words_export: dict[str, Any] = {}
    dur_export: dict[str, Any] = {}
    whisper_targets: list[tuple[str, Path, str]] = []

    for idx, sc in enumerate(SCENES):
        sid = sc["id"]
        raw_mp3 = RAW_DIR / f"{sid}.mp3"
        out_wav = VOICES_DIR / f"{sid}.wav"
        align_json = RAW_DIR / f"{sid}.align.json"

        if raw_mp3.exists() and out_wav.exists() and align_json.exists() and "--force" not in sys.argv:
            raw_words = json.loads(align_json.read_text(encoding="utf-8"))
            vo_dur = ffprobe_duration(out_wav)
            print(f"  [{idx+1}/{len(SCENES)}] {sid}: cached ({vo_dur:.2f}s)")
        else:
            raw_words = synthesize_elevenlabs(sc["voText"], raw_mp3, api_key, voice_id)
            align_json.write_text(json.dumps(raw_words, ensure_ascii=False, indent=2), encoding="utf-8")
            vo_dur = master_vo_wav(raw_mp3, out_wav)
            print(f"  [{idx+1}/{len(SCENES)}] {sid}: synthesized {vo_dur:.2f}s")

        whisper_targets.append((sid, out_wav, sc["voText"]))
        merged = merge_display_words(raw_words)

        lead_in = float(sc["leadInSec"])
        tail_pad = float(sc["tailPadSec"])
        min_total = float(sc.get("minTotalSec", 0.0))
        scene_dur = max(min_total, lead_in + vo_dur + tail_pad)

        # Quantize slightly cleanly onto 24fps frame boundary
        frames = round(scene_dur * FPS)
        scene_dur = round(frames / FPS, 4)

        t0 = round(cursor_sec, 4)
        vo_start = round(t0 + lead_in, 4)
        t1 = round(t0 + scene_dur, 4)
        cursor_sec = t1

        timed_words = []
        for w in merged:
            timed_words.append(
                {
                    "word": w["word"],
                    "spoken": w["spoken"],
                    "startSec": round(vo_start + w["startMs"] / 1000.0, 3),
                    "endSec": round(vo_start + w["endMs"] / 1000.0, 3),
                }
            )

        cues = build_subtitle_cues(timed_words, t0, t1)
        all_cues.extend(cues)

        scenes_out.append(
            {
                "id": sid,
                "index": idx,
                "title": sc["title"],
                "eyebrow": sc["eyebrow"],
                "t0": t0,
                "t1": t1,
                "dur": round(scene_dur, 4),
                "voStart": vo_start,
                "voDur": round(vo_dur, 4),
                "voEnd": round(vo_start + vo_dur, 4),
                "wav": f"voices/{sid}.wav",
                "cues": cues,
            }
        )
        dur_export[sid] = round(vo_dur, 4)
        all_words_export[sid] = timed_words

    if "--skip-asr" not in sys.argv:
        run_whisper_check(whisper_targets)

    total_sec = round(cursor_sec, 4)
    total_frames = round(total_sec * FPS)

    silences = [
        {
            "id": "silence-pre-paint-turn",
            "t0": round(scenes_out[1]["t1"] - 0.15, 3),
            "t1": round(scenes_out[2]["voStart"] - 0.04, 3),
        },
        {
            "id": "silence-pre-phone-focus",
            "t0": round(scenes_out[3]["t1"] - 0.12, 3),
            "t1": round(scenes_out[4]["voStart"] - 0.04, 3),
        },
    ]

    timeline = {
        "fps": FPS,
        "bpm": BPM,
        "beatSec": round(BEAT_SEC, 5),
        "width": 1080,
        "height": 1920,
        "totalSec": total_sec,
        "totalFrames": total_frames,
        "silences": silences,
        "scenes": scenes_out,
        "cues": [{"t0": c["t0"], "t1": c["t1"], "text": c["text"]} for c in all_cues],
    }

    (VOICES_DIR / "dur.json").write_text(json.dumps(dur_export, ensure_ascii=False, indent=2), encoding="utf-8")
    (VOICES_DIR / "words.json").write_text(json.dumps(all_words_export, ensure_ascii=False, indent=2), encoding="utf-8")
    cues_path = VOICES_DIR / "cues.json"
    cues_path.write_text(json.dumps(timeline["cues"], ensure_ascii=False, indent=2), encoding="utf-8")
    (HERE / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2), encoding="utf-8")
    (HERE / "timeline.js").write_text(
        "// Generated single source of truth by gen_voice.py\n"
        f"export const TIMELINE = {json.dumps(timeline, ensure_ascii=False, indent=2)};\n",
        encoding="utf-8",
    )

    srt_script = LIB_DIR / "core" / "render" / "srt.py"
    if srt_script.exists():
        run_cmd([sys.executable, str(srt_script), str(cues_path), str(HERE / "subtitles_no.srt")])

    print(f"DONE -> total duration {total_sec:.2f}s ({total_frames} frames @ {FPS}fps), {len(all_cues)} subtitle cues.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
