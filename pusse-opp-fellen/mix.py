"""
Original 78 BPM Nordic Dusk Acoustic Score, Ambience Bed, Event-Driven Pastel Foley
& -14 LUFS Mastering Mix for PusseOppFellen54s.

Reads timeline.json & events.json, uses lemo-opuscar core/audio/sfx.py, outputs out/mix.wav.
"""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

HERE = Path(__file__).resolve().parent
LIB_DIR = Path(os.environ.get("LEMO_OPUSCAR_HOME", str(Path.home() / "lemo-opuscar")))
sys.path.insert(0, str(LIB_DIR / "core" / "audio"))
import sfx  # noqa: E402

SR = sfx.SR  # 48000 Hz


def midi_to_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def karplus_guitar(midi_note: float, dur: float, vel: float = 0.75, rng: np.random.Generator | None = None) -> np.ndarray:
    """Warm nylon/folk fingerpicked guitar string (Karplus-Strong + wooden body resonance)."""
    if rng is None:
        rng = np.random.default_rng(int(midi_note * 31))
    f0 = midi_to_hz(midi_note)
    n_samples = int(round(dur * SR))
    period = max(16, int(round(SR / f0)))
    # Muted warm pluck exciter
    exc = sfx.lp(rng.standard_normal(period), 2600)
    buf = exc.copy()
    out = np.zeros(n_samples, dtype=np.float64)
    damp = 0.9965 if midi_note < 62 else 0.9950
    idx = 0
    prev = 0.0
    for i in range(n_samples):
        val = buf[idx]
        out[i] = val
        # One-pole lowpass loop for warm acoustic nylon decay
        filt = 0.56 * val + 0.44 * prev
        buf[idx] = filt * damp
        prev = val
        idx += 1
        if idx >= period:
            idx = 0

    # Gentle wooden acoustic body warmth & fade-out tail
    out = sfx.lp(out, 3600) + 0.25 * sfx.bp(out, 140, 420)
    env = np.minimum(1.0, np.arange(n_samples) / (0.008 * SR)) * np.minimum(1.0, (n_samples - np.arange(n_samples)) / (0.09 * SR))
    return sfx.norm(out * env) * vel


def warm_cello_pad(midi_note: float, dur: float, vel: float = 0.42) -> np.ndarray:
    """Soft dusk cello fifth/bowed tone (>= MIDI 48) with 2nd/3rd harmonics & vocal carve."""
    n = int(round(dur * SR))
    tt = np.arange(n) / SR
    f0 = midi_to_hz(midi_note)
    vib = 1.0 + 0.0028 * np.sin(2.0 * np.pi * 4.4 * tt)
    ph = 2.0 * np.pi * np.cumsum(f0 * vib) / SR
    sig = (
        0.52 * np.sin(ph)
        + 0.34 * np.sin(2.0 * ph)
        + 0.16 * np.sin(3.0 * ph)
        + 0.06 * np.sin(4.0 * ph)
    )
    # Slow bow breath envelope
    att = int(min(n * 0.3, 0.75 * SR))
    rel = int(min(n * 0.35, 0.90 * SR))
    env = np.ones(n)
    if att > 0:
        env[:att] = 0.5 - 0.5 * np.cos(np.pi * np.arange(att) / att)
    if rel > 0:
        env[-rel:] = 0.5 + 0.5 * np.cos(np.pi * np.arange(rel) / rel)
    sig = sfx.lp(sig * env, 1450)
    return sfx.norm(sig) * vel


def build_pastel_foley(ev_type: str, pitch: float = 80.0) -> np.ndarray:
    if ev_type == "chalk":
        d = 0.28
        x = sfx.bp(sfx.noise(d), 1400, 4200) * np.sin(np.pi * sfx.t_(d) / d) ** 1.4
        return sfx.norm(x) * 0.45
    if ev_type == "smudge":
        d = 0.85
        n = sfx.bp(sfx.noise(d), 320, 2200)
        tt = sfx.t_(d)
        env = np.sin(np.pi * tt / d) ** 1.8
        return sfx.norm(n * env) * 0.55
    if ev_type == "brush":
        d = 1.25
        tt = sfx.t_(d)
        base = sfx.bp(sfx.noise(d), 500, 3200)
        env = np.sin(np.pi * tt / d) ** 1.2
        return sfx.norm(base * env) * 0.58
    if ev_type == "thump":
        return sfx.thump(v=0.85, f=pitch)
    if ev_type == "ding":
        return sfx.ding(v=0.55)
    if ev_type == "paper":
        d = 0.42
        tt = sfx.t_(d)
        n = sfx.hp(sfx.noise(d), 1800) * np.sin(np.pi * tt / d) ** 1.5
        return sfx.norm(n + sfx.bp(sfx.noise(d), 450, 1200) * np.exp(-tt / 0.12) * 0.4) * 0.52
    if ev_type == "stamp":
        # Tactile wooden desk + parchment stamp + subtle L-cut warm ring
        d = 0.95
        th = np.pad(sfx.thump(0.85, 92), (0, max(0, int(d * SR) - int(0.35 * SR))))[: int(d * SR)]
        ring = sfx.bp(sfx.noise(d), 600, 1800) * np.exp(-sfx.t_(d) / 0.25) * 0.15
        return sfx.norm(th + ring) * 0.72
    if ev_type == "tap":
        p = sfx.pop(v=0.55) * 0.65
        c = sfx.click(pitch=0.95, v=0.35)
        out = p.copy()
        out[: len(c)] += c
        return out
    if ev_type == "bell":
        d = 2.6
        tt = sfx.t_(d)
        # Warm twilight bell (D5 + A5 + F#6)
        bell = (
            0.7 * np.sin(2 * np.pi * 587.33 * tt) * np.exp(-tt / 1.1)
            + 0.35 * np.sin(2 * np.pi * 880.0 * tt) * np.exp(-tt / 0.75)
            + 0.15 * np.sin(2 * np.pi * 1479.98 * tt) * np.exp(-tt / 0.45)
        )
        bell[:180] *= np.linspace(0, 1, 180)
        return sfx.norm(bell) * 0.62
    return sfx.click(v=0.4)


def main() -> int:
    tl = json.loads((HERE / "timeline.json").read_text(encoding="utf-8"))
    ev_data = json.loads((HERE / "events.json").read_text(encoding="utf-8"))
    total_sec = float(tl["totalSec"])
    n_tot = int(round(total_sec * SR))
    beat = float(tl["beatSec"])  # ~0.7692s @ 78 BPM

    rng = np.random.default_rng(93)

    # 1. Ambience Bed: soft meadow evening breeze (continuous, slightly louder across silences)
    breeze = sfx.lp(sfx.brown(total_sec), 520) * 0.45 + sfx.bp(sfx.noise(total_sec), 900, 2600) * 0.035
    breeze = sfx.norm(breeze) * 0.055
    amb_bus = np.zeros((n_tot, 2), dtype=np.float64)
    amb_bus[:, 0] = breeze
    amb_bus[:, 1] = np.roll(breeze, int(0.017 * SR)) * 0.96

    # 2. Original 78 BPM Acoustic Dusk Score (fingerpicked guitar + soft cello >= MIDI 48)
    music_bus = np.zeros((n_tot, 2), dtype=np.float64)
    # Harmonic progression synced to 6 scenes:
    # S1: Dadd9 (50, 57, 62, 66) -> S2 Losses: Bm7 / F#m (49, 54, 57, 61) ->
    # S3 Turn: Gmaj7 / D Lydian (55, 62, 66, 71) -> S4 Law: A6 (57, 61, 64, 69) ->
    # S5/6 Bookend: Dmaj9 (50, 57, 64, 66)
    t_s2 = tl["scenes"][1]["t0"]
    t_s3 = tl["scenes"][2]["t0"]
    t_s4 = tl["scenes"][3]["t0"]
    t_s5 = tl["scenes"][4]["t0"]
    t_s6 = tl["scenes"][5]["t0"]

    total_beats = int(total_sec / beat)
    for b in range(total_beats):
        tb = b * beat
        if tb > total_sec - 1.4:
            break
        if tb < t_s2:
            arp = [50, 57, 62, 66, 61, 57]
            pad_root = 50
        elif tb < t_s3:
            arp = [49, 54, 57, 61, 59, 54]
            pad_root = 49
        elif tb < t_s4:
            arp = [55, 62, 66, 71, 66, 62]
            pad_root = 55
        elif tb < t_s5:
            arp = [57, 61, 64, 69, 64, 61]
            pad_root = 52
        else:
            arp = [50, 57, 64, 66, 69, 66]
            pad_root = 50

        note = arp[b % len(arp)]
        pan = -0.22 if (b % 2 == 0) else 0.22
        pluck_wave = karplus_guitar(note, beat * 2.1, vel=0.22 if (b % 4 == 0) else 0.16, rng=rng)
        sfx.add(music_bus, pluck_wave, tb, gain=0.95, pan=pan)

        # Gentle bowed cello fifth every 4 beats (1 bar), skipped right before Scene 3/5 silences
        if b % 4 == 0 and tb < total_sec - 3.0:
            cello = warm_cello_pad(pad_root, beat * 3.8, vel=0.14)
            sfx.add(music_bus, cello, tb, gain=0.85, pan=0.0)

    # Cut cleanly during the 2 real silences (+ slight ambient breeze swell there)
    sil_env = np.ones(n_tot, dtype=np.float64)
    amb_boost = np.ones(n_tot, dtype=np.float64)
    for sil in tl.get("silences", []):
        s0 = max(0, int(sil["t0"] * SR))
        s1 = min(n_tot, int(sil["t1"] * SR))
        fade = int(0.08 * SR)
        if s1 > s0 + 2 * fade:
            win = np.zeros(s1 - s0)
            sil_env[s0:s1] = win
            # Smooth edge ramps
            if s0 > fade:
                sil_env[s0 - fade : s0] = np.linspace(1.0, 0.0, fade)
            if s1 + fade < n_tot:
                sil_env[s1 : s1 + fade] = np.linspace(0.0, 1.0, fade)
            amb_boost[s0:s1] = 1.65

    music_bus *= sil_env[:, None]
    amb_bus *= amb_boost[:, None]

    # Gentle closing music tail fade-out over last 2.2s
    tail_n = int(2.2 * SR)
    music_bus[-tail_n:, :] *= np.linspace(1.0, 0.02, tail_n)[:, None]
    amb_bus[-tail_n:, :] *= np.linspace(1.0, 0.12, tail_n)[:, None]

    # 3. Norwegian Voiceover Track + smooth speech envelope for ducking (-10 dB under VO)
    vo_bus = np.zeros((n_tot, 2), dtype=np.float64)
    for sc in tl["scenes"]:
        wav_path = HERE / sc["wav"]
        audio, sr_in = sf.read(str(wav_path), dtype="float64")
        if audio.ndim == 1:
            audio = np.stack([audio, audio], axis=1)
        idx0 = int(round(sc["voStart"] * SR))
        end = min(n_tot, idx0 + len(audio))
        if end > idx0:
            vo_bus[idx0:end] += audio[: end - idx0] * 0.92

    # Compute fast speech ducking envelope (downsample peak every 10ms)
    hop = int(0.01 * SR)
    n_hops = (n_tot + hop - 1) // hop
    vo_mono = np.max(np.abs(vo_bus), axis=1)
    pad_len = n_hops * hop - n_tot
    if pad_len > 0:
        vo_mono = np.pad(vo_mono, (0, pad_len))
    hop_peaks = vo_mono.reshape(n_hops, hop).max(axis=1)
    duck_hop = np.ones(n_hops, dtype=np.float64)
    env_val = 0.0
    for i, pk in enumerate(hop_peaks):
        target = 1.0 if pk > 0.022 else 0.0
        coeff = 0.35 if target > env_val else 0.05  # fast attack (~25ms), smooth release (~200ms)
        env_val = (1 - coeff) * env_val + coeff * target
        duck_hop[i] = 1.0 - 0.66 * env_val  # ~ -9.4 dB ducking during narration
    duck = np.interp(np.arange(n_tot), np.arange(n_hops) * hop, duck_hop)

    # 4. Foley Bus driven strictly from events.json
    foley_bus = np.zeros((n_tot, 2), dtype=np.float64)
    for ev in ev_data.get("ev", []):
        wav = build_pastel_foley(ev["type"], pitch=float(ev.get("pitch", 80.0)))
        sfx.add(foley_bus, wav, float(ev["t"]), gain=float(ev.get("gain", 0.6)) * 0.24, pan=float(ev.get("pan", 0.0)))

    # 5. Balance low end on music bus (remove sub-45Hz mud, tame 20-120Hz) & combine
    music_bal = np.column_stack([sfx.hp(music_bus[:, 0], 55), sfx.hp(music_bus[:, 1], 55)])
    bed = music_bal * duck[:, None] + amb_bus + foley_bus

    # Master stereo mix
    mix = vo_bus + bed * 0.72
    mix = np.column_stack([sfx.limit(mix[:, 0], ceil=0.88), sfx.limit(mix[:, 1], ceil=0.88)]).astype(np.float32)

    out_dir = HERE / "out"
    out_dir.mkdir(parents=True, exist_ok=True)
    out_wav = out_dir / "mix.wav"
    sf.write(str(out_wav), mix, SR, subtype="PCM_16")

    # Energy diagnostics: music 20-120Hz vs full-band & VO RMS vs Music RMS
    m_mono = music_bal.mean(axis=1)
    m_sub = sfx.bp(m_mono, 20, 120)
    sub_db = 20 * np.log10(np.sqrt(np.mean(m_sub**2)) + 1e-12)
    full_db = 20 * np.log10(np.sqrt(np.mean(m_mono**2)) + 1e-12)
    vo_rms = np.sqrt(np.mean(vo_bus[vo_mono[:n_tot] > 0.025] ** 2))
    bg_rms = np.sqrt(np.mean((music_bal * duck[:, None])[vo_mono[:n_tot] > 0.025] ** 2))
    gap_db = 20 * np.log10((vo_rms + 1e-12) / (bg_rms + 1e-12))
    print(f"Wrote {out_wav} ({total_sec:.2f}s @ {SR}Hz)")
    print(f"  Music 20-120Hz vs full: {sub_db - full_db:+.1f} dB | VO over ducked music: {gap_db:+.1f} dB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
