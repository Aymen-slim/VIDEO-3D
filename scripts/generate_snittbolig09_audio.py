"""
Norwegian Bokmål Audio Mastering, Existing-VO Slicing & Timeline Builder for VurderBoligen.no:
  "Snittboligen i Norge — 4,86 mill. kr (Snittboligen40s / VID-09)"

Uses `scripts/editorial_audio_kit.py` (`public/audio/kit/`).
Sourced directly from:
  make themvideo/01_Voiceover_ElevenLabs/VID-09_snittboligen-4-86-mill__VO.mp3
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
    / "VID-09_snittboligen-4-86-mill__VO.mp3"
)
VO_DIR = ROOT / "public" / "audio" / "snittbolig09" / "vo"
TIMELINE_OUT = ROOT / "src" / "snittbolig09" / "snittbolig09-timeline.json"

SCENES_SPEC: list[dict[str, Any]] = [
    {
        "id": "sb09-1-hook",
        "title": "Hook — Snittboligen i Norge koster 4,86 mill. kr",
        "sliceStart": 0.000,
        "sliceEnd": 4.665,
        "durationFrames": 280,
        "text": "Snittboligen i Norge koster nå 4,86 millioner kroner.",
        "words": [
            ("Snittboligen", 0.00, 0.78),
            ("i", 0.78, 0.92),
            ("Norge", 0.92, 1.38),
            ("koster", 1.38, 1.74),
            ("nå", 1.74, 2.08),
            ("4,86", 2.08, 3.38),
            ("millioner", 3.38, 4.04),
            ("kroner.", 4.04, 4.40),
        ],
    },
    {
        "id": "sb09-2-spread",
        "title": "Regionalt sprik — Enorme forskjeller fra sted til sted",
        "sliceStart": 4.665,
        "sliceEnd": 7.960,
        "durationFrames": 198,
        "text": "Men spriket fra sted til sted er enormt.",
        "words": [
            ("Men", 4.98, 5.26),
            ("spriket", 5.26, 5.68),
            ("fra", 5.68, 5.94),
            ("sted", 5.94, 6.20),
            ("til", 6.20, 6.38),
            ("sted", 6.38, 6.72),
            ("er", 6.72, 7.00),
            ("enormt.", 7.00, 7.70),
        ],
    },
    {
        "id": "sb09-3-ytd",
        "title": "Eiendom Norge — +2,4 % boligprisvekst hittil i år",
        "sliceStart": 7.960,
        "sliceEnd": 14.205,
        "durationFrames": 375,
        "text": "Ferske tall fra Eiendom Norge viser at boligprisene har steget 2,4 % hittil i år.",
        "words": [
            ("Ferske", 8.30, 8.68),
            ("tall", 8.68, 8.88),
            ("fra", 8.88, 9.12),
            ("Eiendom", 9.12, 9.56),
            ("Norge", 9.56, 10.06),
            ("viser", 10.06, 10.42),
            ("at", 10.42, 10.56),
            ("boligprisene", 10.56, 11.36),
            ("har", 11.36, 11.54),
            ("steget", 11.54, 11.92),
            ("2,4 %", 11.92, 13.46),
            ("hittil", 13.46, 13.72),
            ("i", 13.72, 13.86),
            ("år.", 13.86, 14.04),
        ],
    },
    {
        "id": "sb09-4-10yr",
        "title": "SSB 10 år — Hele +45,1 % prisvekst over ti år",
        "sliceStart": 14.205,
        "sliceEnd": 21.105,
        "durationFrames": 414,
        "text": "Og ser vi 10 år tilbake, viser tall fra SSB en prisvekst på hele 45,1 %.",
        "words": [
            ("Og", 14.48, 14.64),
            ("ser", 14.64, 14.74),
            ("vi", 14.74, 14.94),
            ("10 år", 14.94, 15.38),
            ("tilbake,", 15.38, 15.96),
            ("viser", 16.34, 16.50),
            ("tall", 16.50, 16.72),
            ("fra", 16.72, 16.92),
            ("SSB", 16.92, 17.62),
            ("en", 17.62, 17.88),
            ("prisvekst", 17.88, 18.42),
            ("på", 18.42, 18.60),
            ("hele", 18.60, 18.84),
            ("45,1 %.", 18.84, 20.80),
        ],
    },
    {
        "id": "sb09-5-din-bolig",
        "title": "Landssnitt vs. din bolig — Hva er din bolig verdt?",
        "sliceStart": 21.105,
        "sliceEnd": 26.710,
        "durationFrames": 336,
        "text": "Likevel sier landsgjennomsnittet lite om hva akkurat din bolig er verdt i dagens marked.",
        "words": [
            ("Likevel", 21.44, 22.00),
            ("sier", 22.00, 22.30),
            ("landsgjennomsnittet", 22.30, 23.36),
            ("lite", 23.36, 23.68),
            ("om", 23.68, 23.92),
            ("hva", 23.92, 24.20),
            ("akkurat", 24.20, 24.56),
            ("din", 24.56, 24.86),
            ("bolig", 24.86, 25.26),
            ("er", 25.26, 25.42),
            ("verdt", 25.42, 25.66),
            ("i", 25.66, 25.84),
            ("dagens", 25.84, 26.16),
            ("marked.", 26.16, 26.48),
        ],
    },
    {
        "id": "sb09-6-factors",
        "title": "3 verdifaktorer — Beliggenhet, standard & lokal etterspørsel",
        "sliceStart": 26.710,
        "sliceEnd": 31.640,
        "durationFrames": 296,
        "text": "Beliggenhet, standard og lokal etterspørsel kan utgjøre hundretusener.",
        "words": [
            ("Beliggenhet,", 26.94, 27.72),
            ("standard", 27.98, 28.36),
            ("og", 28.36, 28.64),
            ("lokal", 28.64, 29.06),
            ("etterspørsel", 29.06, 29.72),
            ("kan", 29.72, 29.96),
            ("utgjøre", 29.96, 30.44),
            ("hundretusener.", 30.44, 31.38),
        ],
    },
    {
        "id": "sb09-7-phone",
        "title": "VurderBoligen.no — Gratis og uforpliktende verdivurdering",
        "sliceStart": 31.640,
        "sliceEnd": 37.680,
        "durationFrames": 396,  # 6.040s VO + 0.560s pad for CTA tap & Step 5 hold
        "text": "Få en gratis og uforpliktende verdivurdering av din bolig på vurderboligen.no.",
        "words": [
            ("Få", 31.92, 32.18),
            ("en", 32.18, 32.42),
            ("gratis", 32.42, 32.92),
            ("og", 32.92, 33.18),
            ("uforpliktende", 33.18, 33.86),
            ("verdivurdering", 33.86, 34.60),
            ("av", 34.60, 34.88),
            ("din", 34.88, 35.06),
            ("bolig", 35.06, 35.50),
            ("på", 35.50, 35.78),
            ("vurderboligen.no.", 35.78, 37.46),
        ],
    },
    {
        "id": "sb09-8-endcard",
        "title": "CTA — VurderBoligen.no Editorial End Card",
        "sliceStart": None,
        "sliceEnd": None,
        "durationFrames": 120,
        "text": "",
        "words": [],
    },
]


def build_sfx_cues(
    scene_num: int, cursor_frame: int, scene_dur_frames: int, sfx_dir: str
) -> list[dict[str, Any]]:
    del scene_dur_frames
    cues: list[dict[str, Any]] = []
    if scene_num == 1:
        cues.append({"file": f"{sfx_dir}/pop.wav", "frame": cursor_frame + 42, "volume": 0.38, "label": "Estate datum perimeter draw"})
        for off in (125, 145, 165):
            cues.append({"file": f"{sfx_dir}/tick.wav", "frame": cursor_frame + off, "volume": 0.24, "label": "4,86M roll-up tick"})
        cues.append({"file": f"{sfx_dir}/impact-thud.wav", "frame": cursor_frame + 180, "volume": 0.54, "label": "Brass key lands on tray for 4,86M lock"})
    elif scene_num == 2:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Cut to regional spread columns"})
        for off, lbl in (
            (16, "Distrikt ~2,6M"),
            (40, "Bergen/Tr.heim ~4,4M"),
            (64, "Landssnitt 4,86M"),
        ):
            cues.append({"file": f"{sfx_dir}/pop.wav", "frame": cursor_frame + off, "volume": 0.36, "label": lbl})
        cues.append({"file": f"{sfx_dir}/alert-buzz.wav", "frame": cursor_frame + 92, "volume": 0.40, "label": "Oslo spread spike"})
        cues.append({"file": f"{sfx_dir}/impact-thud.wav", "frame": cursor_frame + 132, "volume": 0.50, "label": "Spread delta bracket lock"})
    elif scene_num == 3:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Push to Eiendom Norge YTD"})
        for idx, off in enumerate((48, 92, 136, 180, 224), start=1):
            cues.append({"file": f"{sfx_dir}/pop.wav", "frame": cursor_frame + off, "volume": 0.35, "label": f"YTD pillar {idx}"})
        cues.append({"file": f"{sfx_dir}/tick.wav", "frame": cursor_frame + 248, "volume": 0.24, "label": "YTD counter tick 1"})
        cues.append({"file": f"{sfx_dir}/tick.wav", "frame": cursor_frame + 264, "volume": 0.24, "label": "YTD counter tick 2"})
        cues.append({"file": f"{sfx_dir}/brass-stamp.wav", "frame": cursor_frame + 285, "volume": 0.56, "label": "+2,4 % Eiendom Norge badge lock"})
    elif scene_num == 4:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Cut to SSB 10-year index"})
        for off in (35, 65, 95, 125, 155, 185, 215, 245):
            cues.append({"file": f"{sfx_dir}/tick.wav", "frame": cursor_frame + off, "volume": 0.22, "label": "Decade column wave"})
        cues.append({"file": f"{sfx_dir}/impact-thud.wav", "frame": cursor_frame + 285, "volume": 0.56, "label": "+45,1 % SSB 10-year crest lock"})
    elif scene_num == 5:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Push to average vs. your home"})
        cues.append({"file": f"{sfx_dir}/alert-buzz.wav", "frame": cursor_frame + 68, "volume": 0.38, "label": "Landssnitt mismatch"})
        cues.append({"file": f"{sfx_dir}/slice.wav", "frame": cursor_frame + 158, "volume": 0.46, "label": "Caliper ring scans your home"})
        cues.append({"file": f"{sfx_dir}/pop.wav", "frame": cursor_frame + 215, "volume": 0.42, "label": "Din bolig highlight"})
    elif scene_num == 6:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.46, "label": "Cut to 3 value drivers"})
        for off, lbl in (
            (14, "1. Beliggenhet"),
            (76, "2. Standard"),
            (116, "3. Lokal etterspørsel"),
        ):
            cues.append({"file": f"{sfx_dir}/pop.wav", "frame": cursor_frame + off, "volume": 0.38, "label": lbl})
        cues.append({"file": f"{sfx_dir}/brass-stamp.wav", "frame": cursor_frame + 224, "volume": 0.60, "label": "± Hundretusener crest lock"})
    elif scene_num == 7:
        cues.append({"file": f"{sfx_dir}/whoosh-fast.wav", "frame": max(0, cursor_frame - 6), "volume": 0.48, "label": "Dive to 3D smartphone valuation"})
        cues.append({"file": f"{sfx_dir}/ui-tap.wav", "frame": cursor_frame + 262, "volume": 0.54, "label": "Tap valuation CTA"})
        cues.append({"file": f"{sfx_dir}/riser-clean.wav", "frame": cursor_frame + 310, "volume": 0.42, "label": "End card riser"})
    elif scene_num == 8:
        cues.append({"file": f"{sfx_dir}/ui-tap.wav", "frame": cursor_frame + 26, "volume": 0.44, "label": "End card resolve chime"})
    return cues


def main() -> None:
    tl = build_timeline_from_existing_vo(
        source_vo=SOURCE_VO,
        scenes_spec=SCENES_SPEC,
        sfx_cues_builder=build_sfx_cues,
        vo_dir=VO_DIR,
        vo_rel_dir="audio/snittbolig09/vo",
        timeline_out=TIMELINE_OUT,
        voice_label="elevenlabs:VID-09_snittboligen-4-86-mill__VO.mp3:1.00x",
        kit_root=ROOT,
    )
    print(
        f"[snittbolig09-audio] Done! {tl['totalDurationSec']}s "
        f"({tl['totalFrames']} frames @ 60fps), sfxCues={len(tl['sfxCues'])}"
    )


if __name__ == "__main__":
    main()
