"""
Norwegian Bokmål Audio Mastering, Existing-VO Slicing & Timeline Builder for VurderBoligen.no:
  "Samlivsbrudd & Utkjøpssum — 4-stegs formelen (Samlivsbrudd40s / VID-14)"

Uses `scripts/editorial_audio_kit.py` (`public/audio/kit/`).
Sourced directly from:
  make themvideo/01_Voiceover_ElevenLabs/VID-14_samlivsbrudd-utkjopssum__VO.mp3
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
    / "VID-14_samlivsbrudd-utkjopssum__VO.mp3"
)
VO_DIR = ROOT / "public" / "audio" / "samlivsbrudd14" / "vo"
TIMELINE_OUT = ROOT / "src" / "samlivsbrudd14" / "samlivsbrudd14-timeline.json"

SCENES_SPEC: list[dict[str, Any]] = [
    {
        "id": "sb14-1-hook",
        "title": "Hook — Kjøpe ut den andre etter samlivsbrudd?",
        "sliceStart": 0.000,
        "sliceEnd": 3.480,
        "durationFrames": 209,
        "text": "Skal en av dere kjøpe ut den andre etter et samlivsbrudd?",
        "words": [
            ("Skal", 0.00, 0.24),
            ("en", 0.24, 0.52),
            ("av", 0.52, 0.64),
            ("dere", 0.64, 0.76),
            ("kjøpe", 0.76, 1.24),
            ("ut", 1.24, 1.38),
            ("den", 1.38, 1.52),
            ("andre", 1.52, 1.96),
            ("etter", 1.96, 2.22),
            ("et", 2.22, 2.32),
            ("samlivsbrudd?", 2.32, 3.16),
        ],
    },
    {
        "id": "sb14-2-formula",
        "title": "Formelen som hindrer dyre feil",
        "sliceStart": 3.480,
        "sliceEnd": 6.615,
        "durationFrames": 188,
        "text": "Her er formelen som hindrer dyre feil.",
        "words": [
            ("Her", 3.72, 3.98),
            ("er", 3.98, 4.14),
            ("formelen", 4.14, 4.60),
            ("som", 4.60, 4.82),
            ("hindrer", 4.82, 5.34),
            ("dyre", 5.34, 5.92),
            ("feil.", 5.92, 6.28),
        ],
    },
    {
        "id": "sb14-3-valuations",
        "title": "Steg 1 — Snitt av 2–3 uavhengige verdivurderinger",
        "sliceStart": 6.615,
        "sliceEnd": 13.575,
        "durationFrames": 418,
        "text": "Start med å hente inn 2–3 uavhengige verdivurderinger, og bruk gjennomsnittet som markedsverdi.",
        "words": [
            ("Start", 6.88, 7.18),
            ("med", 7.18, 7.46),
            ("å", 7.46, 7.56),
            ("hente", 7.56, 7.78),
            ("inn", 7.78, 8.04),
            ("2–3", 8.08, 8.62),
            ("uavhengige", 8.64, 9.84),
            ("verdivurderinger,", 9.84, 10.76),
            ("og", 11.02, 11.16),
            ("bruk", 11.16, 11.42),
            ("gjennomsnittet", 11.42, 12.16),
            ("som", 12.20, 12.50),
            ("markedsverdi.", 12.50, 13.26),
        ],
    },
    {
        "id": "sb14-4-debt",
        "title": "Steg 2 — Trekk fra felles gjeld og boliglån",
        "sliceStart": 13.575,
        "sliceEnd": 16.865,
        "durationFrames": 197,
        "text": "Trekk fra eventuell felles gjeld og boliglån.",
        "words": [
            ("Trekk", 13.82, 14.14),
            ("fra", 14.14, 14.34),
            ("eventuell", 14.34, 14.96),
            ("felles", 14.96, 15.48),
            ("gjeld", 15.48, 15.68),
            ("og", 15.68, 15.94),
            ("boliglån.", 15.94, 16.54),
        ],
    },
    {
        "id": "sb14-5-salgskost",
        "title": "Steg 3 — Fiktive salgskostnader før deling",
        "sliceStart": 16.865,
        "sliceEnd": 25.330,
        "durationFrames": 508,
        "text": "Mange glemmer også å bli enige om fiktive salgskostnader, altså kostnadene som uansett kommer den dagen boligen selges.",
        "words": [
            ("Mange", 17.12, 17.44),
            ("glemmer", 17.44, 17.84),
            ("også", 17.84, 18.14),
            ("å", 18.14, 18.36),
            ("bli", 18.36, 18.52),
            ("enige", 18.52, 18.88),
            ("om", 18.88, 19.06),
            ("fiktive", 19.06, 19.70),
            ("salgskostnader,", 19.70, 20.64),
            ("altså", 21.18, 21.48),
            ("kostnadene", 21.48, 22.28),
            ("som", 22.28, 22.46),
            ("uansett", 22.46, 23.20),
            ("kommer", 23.20, 23.52),
            ("den", 23.52, 23.80),
            ("dagen", 23.80, 24.10),
            ("boligen", 24.10, 24.50),
            ("selges.", 24.50, 24.96),
        ],
    },
    {
        "id": "sb14-6-dokumentavgift",
        "title": "Steg 4 — Normalt 0 kr i dokumentavgift",
        "sliceStart": 25.330,
        "sliceEnd": 32.905,
        "durationFrames": 455,
        "text": "Og husk at ektefeller og samboere med over 2 års botid eller felles barn normalt slipper dokumentavgift.",
        "words": [
            ("Og", 25.56, 25.84),
            ("husk", 25.84, 26.06),
            ("at", 26.06, 26.22),
            ("ektefeller", 26.22, 26.92),
            ("og", 26.92, 27.26),
            ("samboere", 27.26, 27.90),
            ("med", 27.90, 28.06),
            ("over", 28.06, 28.30),
            ("2 års", 28.30, 28.98),
            ("botid", 28.98, 29.44),
            ("eller", 29.44, 29.74),
            ("felles", 29.74, 30.14),
            ("barn", 30.14, 30.44),
            ("normalt", 30.72, 31.48),
            ("slipper", 31.54, 31.86),
            ("dokumentavgift.", 31.86, 32.64),
        ],
    },
    {
        "id": "sb14-7-calculator",
        "title": "Kalkulator — Regn ut rettferdig utkjøpssum gratis",
        "sliceStart": 32.905,
        "sliceEnd": 37.669,
        "durationFrames": 324,  # 4.764s VO + 0.636s pad for CTA tap & Step 5 hold
        "text": "Regn ut rettferdig utkjøpssum gratis på vurderboligen.no.",
        "words": [
            ("Regn", 33.14, 33.48),
            ("ut", 33.48, 33.62),
            ("rettferdig", 33.62, 34.28),
            ("utkjøpssum", 34.28, 35.00),
            ("gratis", 35.00, 35.76),
            ("på", 35.76, 35.88),
            ("vurderboligen.no.", 35.88, 37.60),
        ],
    },
    {
        "id": "sb14-8-endcard",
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
        cues.append({"file": f"{sfx_dir}/pop.wav", "frame": cursor_frame + 34, "volume": 0.38, "label": "50/50 ownership split reveal"})
        cues.append({"file": f"{sfx_dir}/impact-thud.wav", "frame": cursor_frame + 96, "volume": 0.52, "label": "Brass key lands on buyout tray"})
    elif scene_num == 2:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Cut to 4-step buyout formula"})
        for off, lbl in (
            (18, "Step 1 markedsverdi"),
            (44, "Step 2 felles gjeld"),
            (70, "Step 3 salgskostnader"),
            (96, "Step 4 dokumentavgift"),
        ):
            cues.append({"file": f"{sfx_dir}/pop.wav", "frame": cursor_frame + off, "volume": 0.36, "label": lbl})
        cues.append({"file": f"{sfx_dir}/brass-stamp.wav", "frame": cursor_frame + 138, "volume": 0.54, "label": "Formula prevents costly mistakes"})
    elif scene_num == 3:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Push to 3 independent valuations"})
        for off, lbl in (
            (72, "Verdivurdering 1 (5,85M)"),
            (116, "Verdivurdering 2 (6,00M)"),
            (160, "Verdivurdering 3 (6,15M)"),
        ):
            cues.append({"file": f"{sfx_dir}/pop.wav", "frame": cursor_frame + off, "volume": 0.38, "label": lbl})
        for t_off in (248, 268, 288):
            cues.append({"file": f"{sfx_dir}/tick.wav", "frame": cursor_frame + t_off, "volume": 0.24, "label": "Averaging tick"})
        cues.append({"file": f"{sfx_dir}/impact-thud.wav", "frame": cursor_frame + 305, "volume": 0.50, "label": "6,00M average datum beam lock"})
    elif scene_num == 4:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Cut to joint debt deduction"})
        cues.append({"file": f"{sfx_dir}/slice.wav", "frame": cursor_frame + 34, "volume": 0.48, "label": "Laser separates -3,40M mortgage"})
        cues.append({"file": f"{sfx_dir}/impact-thud.wav", "frame": cursor_frame + 112, "volume": 0.48, "label": "2,60M gross equity lock"})
    elif scene_num == 5:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Push to fictional selling costs"})
        cues.append({"file": f"{sfx_dir}/alert-buzz.wav", "frame": cursor_frame + 95, "volume": 0.40, "label": "Forgotten selling cost warning"})
        for off, lbl in (
            (245, "Meglerhonorar"),
            (295, "Foto & marked"),
            (345, "Oppgjør & takst"),
        ):
            cues.append({"file": f"{sfx_dir}/slice.wav", "frame": cursor_frame + off, "volume": 0.40, "label": f"Deduct {lbl}"})
        cues.append({"file": f"{sfx_dir}/pop.wav", "frame": cursor_frame + 410, "volume": 0.38, "label": "Share A 1,23M"})
        cues.append({"file": f"{sfx_dir}/pop.wav", "frame": cursor_frame + 440, "volume": 0.38, "label": "Share B 1,23M"})
    elif scene_num == 6:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Cut to dokumentavgift dossier"})
        cues.append({"file": f"{sfx_dir}/pop.wav", "frame": cursor_frame + 115, "volume": 0.34, "label": "Ektefeller condition"})
        cues.append({"file": f"{sfx_dir}/pop.wav", "frame": cursor_frame + 185, "volume": 0.34, "label": "Samboere 2y / felles barn"})
        cues.append({"file": f"{sfx_dir}/brass-stamp.wav", "frame": cursor_frame + 342, "volume": 0.62, "label": "0 kr dokumentavgift seal stamp"})
    elif scene_num == 7:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.48, "label": "Dive to 3D smartphone calculator"})
        cues.append({"file": f"{sfx_dir}/ui-tap.wav", "frame": cursor_frame + 213, "volume": 0.54, "label": "Tap calculator CTA"})
        cues.append({"file": f"{sfx_dir}/riser-clean.wav", "frame": cursor_frame + 238, "volume": 0.42, "label": "End card riser"})
    elif scene_num == 8:
        cues.append({"file": f"{sfx_dir}/ui-tap.wav", "frame": cursor_frame + 28, "volume": 0.44, "label": "End card resolve chime"})
    return cues


def main() -> None:
    tl = build_timeline_from_existing_vo(
        source_vo=SOURCE_VO,
        scenes_spec=SCENES_SPEC,
        sfx_cues_builder=build_sfx_cues,
        vo_dir=VO_DIR,
        vo_rel_dir="audio/samlivsbrudd14/vo",
        timeline_out=TIMELINE_OUT,
        voice_label="elevenlabs:VID-14_samlivsbrudd-utkjopssum__VO.mp3:1.00x",
        kit_root=ROOT,
    )
    print(
        f"[samlivsbrudd14-audio] Done! {tl['totalDurationSec']}s "
        f"({tl['totalFrames']} frames @ 60fps), sfxCues={len(tl['sfxCues'])}"
    )


if __name__ == "__main__":
    main()
