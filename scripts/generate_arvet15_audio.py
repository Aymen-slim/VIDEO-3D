"""
Norwegian Bokmål Audio Mastering, Existing-VO Slicing & Timeline Builder for VurderBoligen.no:
  "Arvet bolig sammen med søsken (ArvetSosken36s / VID-15)"

Uses `scripts/editorial_audio_kit.py` (`public/audio/kit/`).
Sourced directly from:
  make themvideo/01_Voiceover_ElevenLabs/VID-15_arvet-bolig-sosken__VO.mp3
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

from editorial_audio_kit import build_timeline_from_existing_vo

ROOT = Path(__file__).resolve().parent.parent
SOURCE_VO = (
    ROOT
    / "make themvideo"
    / "01_Voiceover_ElevenLabs"
    / "VID-15_arvet-bolig-sosken__VO.mp3"
)
VO_DIR = ROOT / "public" / "audio" / "arvet15" / "vo"
TIMELINE_OUT = ROOT / "src" / "arvet15" / "arvet15-timeline.json"

SCENES_SPEC: list[dict[str, Any]] = [
    {
        "id": "arvet15-1-hook",
        "title": "Hook — Arvet bolig sammen med søsken?",
        "sliceStart": 0.000,
        "sliceEnd": 2.455,
        "durationFrames": 147,
        "text": "Har du arvet en bolig sammen med søsken?",
        "words": [
            ("Har", 0.00, 0.14),
            ("du", 0.14, 0.24),
            ("arvet", 0.24, 0.68),
            ("en", 0.68, 0.84),
            ("bolig", 0.84, 1.30),
            ("sammen", 1.30, 1.60),
            ("med", 1.60, 1.70),
            ("søsken?", 1.70, 2.08),
        ],
    },
    {
        "id": "arvet15-2-check-first",
        "title": "Sjekk dette før dere legger den ut for salg",
        "sliceStart": 2.455,
        "sliceEnd": 5.864,
        "durationFrames": 205,
        "text": "Da bør dere sjekke dette før dere legger den ut for salg.",
        "words": [
            ("Da", 2.64, 2.94),
            ("bør", 2.94, 3.12),
            ("dere", 3.12, 3.26),
            ("sjekke", 3.26, 3.70),
            ("dette", 3.70, 3.88),
            ("før", 3.88, 4.38),
            ("dere", 4.38, 4.56),
            ("legger", 4.56, 4.82),
            ("den", 4.82, 4.94),
            ("ut", 4.94, 5.12),
            ("for", 5.12, 5.24),
            ("salg.", 5.24, 5.64),
        ],
    },
    {
        "id": "arvet15-3-inngangsverdi",
        "title": "Avklar inngangsverdien først",
        "sliceStart": 5.864,
        "sliceEnd": 9.014,
        "durationFrames": 189,
        "text": "Det viktigste er å få avklart inngangsverdien.",
        "words": [
            ("Det", 6.08, 6.20),
            ("viktigste", 6.20, 6.82),
            ("er", 6.82, 7.08),
            ("å", 7.08, 7.20),
            ("få", 7.20, 7.24),
            ("avklart", 7.24, 7.80),
            ("inngangsverdien.", 7.80, 8.66),
        ],
    },
    {
        "id": "arvet15-4-tax-free",
        "title": "Skattefri inngangsverdi ved dødsfallet",
        "sliceStart": 9.014,
        "sliceEnd": 18.738,
        "durationFrames": 583,
        "text": "Kunne avdøde solgt boligen skattefritt, settes inngangsverdien til markedsverdien ved dødsfallet, slik at dere normalt slipper gevinstskatt hvis dere selger raskt.",
        "words": [
            ("Kunne", 9.24, 9.52),
            ("avdøde", 9.52, 10.00),
            ("solgt", 10.00, 10.40),
            ("boligen", 10.40, 10.86),
            ("skattefritt,", 10.86, 11.56),
            ("settes", 11.56, 12.14),
            ("inngangsverdien", 12.14, 12.96),
            ("til", 12.96, 13.16),
            ("markedsverdien", 13.16, 14.04),
            ("ved", 14.04, 14.18),
            ("dødsfallet,", 14.18, 14.82),
            ("slik", 15.06, 15.28),
            ("at", 15.28, 15.42),
            ("dere", 15.42, 15.52),
            ("normalt", 15.52, 16.16),
            ("slipper", 16.16, 16.42),
            ("gevinstskatt", 16.42, 17.22),
            ("hvis", 17.22, 17.46),
            ("dere", 17.46, 17.62),
            ("selger", 17.62, 17.96),
            ("raskt.", 17.96, 18.40),
        ],
    },
    {
        "id": "arvet15-5-deductions",
        "title": "Trekk fra takst, rydding, styling og megler før fordeling",
        "sliceStart": 18.738,
        "sliceEnd": 26.778,
        "durationFrames": 482,
        "text": "Husk også at utgifter til takst, rydding, styling og megler skal trekkes fra før overskuddet fordeles mellom arvingene.",
        "words": [
            ("Husk", 18.88, 19.22),
            ("også", 19.22, 19.46),
            ("at", 19.46, 19.78),
            ("utgifter", 19.78, 20.28),
            ("til", 20.28, 20.62),
            ("takst,", 20.62, 21.18),
            ("rydding,", 21.46, 21.82),
            ("styling", 22.08, 22.40),
            ("og", 22.40, 22.76),
            ("megler", 22.76, 23.20),
            ("skal", 23.20, 23.46),
            ("trekkes", 23.46, 23.86),
            ("fra", 23.86, 24.14),
            ("før", 24.14, 24.58),
            ("overskuddet", 24.58, 25.22),
            ("fordeles", 25.22, 25.64),
            ("mellom", 25.64, 26.00),
            ("arvingene.", 26.00, 26.50),
        ],
    },
    {
        "id": "arvet15-6-calculator",
        "title": "Kalkulator — Netto utbetaling per arving på vurderboligen.no",
        "sliceStart": 26.778,
        "sliceEnd": 33.919,
        "durationFrames": 456,  # 7.141s VO + 0.459s pad for CTA tap & Step 5 view
        "text": "Få full oversikt over nettoutbetalingen per arving med våre gratis kalkulatorer på vurderboligen.no.",
        "words": [
            ("Få", 26.92, 27.24),
            ("full", 27.24, 27.56),
            ("oversikt", 27.56, 28.14),
            ("over", 28.14, 28.34),
            ("nettoutbetalingen", 28.34, 29.36),
            ("per", 29.36, 29.60),
            ("arving", 29.60, 30.04),
            ("med", 30.04, 30.32),
            ("våre", 30.32, 30.54),
            ("gratis", 30.54, 31.04),
            ("kalkulatorer", 31.04, 31.84),
            ("på", 31.84, 32.02),
            ("vurderboligen.no.", 32.02, 33.76),
        ],
    },
    {
        "id": "arvet15-7-endcard",
        "title": "CTA — VurderBoligen.no Editorial End Card",
        "sliceStart": None,
        "sliceEnd": None,
        "durationFrames": 120,
        "text": "",
        "words": [],
    },
]


def build_sfx_cues(scene_num: int, cursor_frame: int, scene_dur_frames: int, sfx_dir: str) -> list[dict[str, Any]]:
    cues: list[dict[str, Any]] = []
    if scene_num == 1:
        cues.append({"file": f"{sfx_dir}/impact-thud.wav", "frame": cursor_frame + 26, "volume": 0.52, "label": "Brass key land"})
    elif scene_num == 2:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Cut to 3-step checklist"})
        for off, lbl in ((36, "Step 1 inngangsverdi"), (84, "Step 2 fradrag"), (132, "Step 3 fordeling")):
            cues.append({"file": f"{sfx_dir}/pop.wav", "frame": cursor_frame + off, "volume": 0.36, "label": lbl})
    elif scene_num == 3:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Cut to inngangsverdi dossier"})
        cues.append({"file": f"{sfx_dir}/brass-stamp.wav", "frame": cursor_frame + 108, "volume": 0.62, "label": "Brass stamp on inngangsverdi"})
    elif scene_num == 4:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Zoom to tax-free valuation"})
        cues.append({"file": f"{sfx_dir}/pop.wav", "frame": cursor_frame + 120, "volume": 0.38, "label": "Markedsverdi column"})
        cues.append({"file": f"{sfx_dir}/ui-tap.wav", "frame": cursor_frame + 430, "volume": 0.48, "label": "0 kr gevinstskatt confirm"})
    elif scene_num == 5:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Cut to deductions & split"})
        for off, lbl in ((112, "Takst"), (160, "Rydding"), (196, "Styling"), (234, "Megler")):
            cues.append({"file": f"{sfx_dir}/slice.wav", "frame": cursor_frame + off, "volume": 0.38, "label": f"Deduct {lbl}"})
        for off, lbl in ((312, "Heir 1"), (348, "Heir 2"), (384, "Heir 3")):
            cues.append({"file": f"{sfx_dir}/pop.wav", "frame": cursor_frame + off, "volume": 0.38, "label": lbl})
    elif scene_num == 6:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.48, "label": "Dive to 3D calculator smartphone"})
        cues.append({"file": f"{sfx_dir}/ui-tap.wav", "frame": cursor_frame + 305, "volume": 0.54, "label": "Tap calculator CTA"})
        cues.append({"file": f"{sfx_dir}/riser-clean.wav", "frame": cursor_frame + 336, "volume": 0.42, "label": "End card riser"})
    elif scene_num == 7:
        cues.append({"file": f"{sfx_dir}/ui-tap.wav", "frame": cursor_frame + 28, "volume": 0.44, "label": "End card resolve chime"})
    return cues


def main() -> None:
    tl = build_timeline_from_existing_vo(
        source_vo=SOURCE_VO,
        scenes_spec=SCENES_SPEC,
        sfx_cues_builder=build_sfx_cues,
        vo_dir=VO_DIR,
        vo_rel_dir="audio/arvet15/vo",
        timeline_out=TIMELINE_OUT,
        voice_label="elevenlabs:VID-15_arvet-bolig-sosken__VO.mp3:1.00x",
        kit_root=ROOT,
    )
    print(f"[arvet15-audio] Done! {tl['totalDurationSec']}s ({tl['totalFrames']} frames @ 60fps), sfxCues={len(tl['sfxCues'])}")


if __name__ == "__main__":
    main()
