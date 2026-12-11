import React from "react";
import { interpolate } from "remotion";
import type { TimelineData } from "../theme";
import {
  EditorialEndCard,
  EditorialHudCard,
  getActiveScene,
  MONO_FONT,
  PhoneFooterStrip,
  POWER4_OUT,
  SANS_FONT,
  SERIF_FONT,
  SITE_PALETTE,
} from "../kit";

export interface Samlivsbrudd14HUDProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

/** Deterministic NOK counter (Albert Sans tabular-nums), snapped to `step` kr, with thin-space thousands. */
function countNok(
  localFrame: number,
  range: [number, number],
  from: number,
  to: number,
  step = 10000
): string {
  const v = interpolate(localFrame, range, [from, to], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const snapped = Math.round(v / step) * step;
  return snapped.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F");
}

const NUM_STYLE: React.CSSProperties = {
  fontFamily: SANS_FONT,
  fontVariantNumeric: "tabular-nums",
  letterSpacing: "-0.02em",
};

export const Samlivsbrudd14HUD: React.FC<Samlivsbrudd14HUDProps> = ({ frame, timeline }) => {
  const { sceneIdx, localFrame } = getActiveScene(frame, timeline);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        fontFamily: SANS_FONT,
        zIndex: 30,
      }}
    >
      {sceneIdx === 0 && (
        <EditorialHudCard localFrame={localFrame} borderColor={SITE_PALETTE.logoEmerald}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <div>
              <div style={{ fontFamily: MONO_FONT, fontSize: 17, fontWeight: 700, color: SITE_PALETTE.logoEmerald, marginBottom: 4 }}>
                SAMLIVSBRUDD · FELLES BOLIG
              </div>
              <div style={{ fontFamily: SERIF_FONT, fontSize: 38, fontWeight: 700, color: SITE_PALETTE.inkBlack }}>
                Kjøpe ut den andre?
              </div>
            </div>
            <div style={{ backgroundColor: SITE_PALETTE.sageLight, border: `2px solid ${SITE_PALETTE.logoEmerald}`, padding: "12px 20px", textAlign: "right", minWidth: 235 }}>
              <div style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 700, color: SITE_PALETTE.pineDeep }}>
                EIERANDEL
              </div>
              <div style={{ ...NUM_STYLE, fontSize: 38, fontWeight: 800, color: SITE_PALETTE.logoForest }}>
                {Math.round(
                  interpolate(localFrame, [104, 168], [50, 100], {
                    easing: POWER4_OUT,
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })
                )}{" "}
                %
              </div>
            </div>
          </div>
        </EditorialHudCard>
      )}

      {sceneIdx === 1 && (
        <EditorialHudCard localFrame={localFrame} leftAccentColor={SITE_PALETTE.pineDeep}>
          <div style={{ fontFamily: MONO_FONT, fontSize: 17, fontWeight: 700, color: SITE_PALETTE.pineDeep, marginBottom: 6 }}>
            UTKJØPSFORMELEN · 4 STEG
          </div>
          <div style={{ fontFamily: SERIF_FONT, fontSize: 36, fontWeight: 700, color: SITE_PALETTE.inkBlack }}>
            Formelen som hindrer dyre feil
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 14 }}>
            {[
              { lbl: "1. Verdi", at: 18, warn: false },
              { lbl: "2. − Lån", at: 44, warn: false },
              { lbl: "3. − Salg", at: 70, warn: true },
              { lbl: "4. 0 kr avg.", at: 96, warn: false },
            ].map((item) => {
              const active = localFrame >= item.at;
              return (
                <div
                  key={item.lbl}
                  style={{
                    backgroundColor: !active
                      ? SITE_PALETTE.neutralLight
                      : item.warn
                      ? SITE_PALETTE.terracottaBg
                      : SITE_PALETTE.sageLight,
                    border: `1.5px solid ${
                      !active
                        ? SITE_PALETTE.sageMid
                        : item.warn
                        ? SITE_PALETTE.terracotta
                        : SITE_PALETTE.logoEmerald
                    }`,
                    padding: "10px 8px",
                    fontSize: 19,
                    fontWeight: 700,
                    color: item.warn && active ? SITE_PALETTE.terracotta : SITE_PALETTE.logoForest,
                    textAlign: "center",
                  }}
                >
                  {item.lbl}
                </div>
              );
            })}
          </div>
        </EditorialHudCard>
      )}

      {sceneIdx === 2 && (
        <EditorialHudCard
          localFrame={localFrame}
          borderColor={localFrame >= 300 ? SITE_PALETTE.logoEmerald : SITE_PALETTE.pineDeep}
          leftAccentColor={SITE_PALETTE.logoEmerald}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <div>
              <div style={{ fontFamily: MONO_FONT, fontSize: 17, fontWeight: 700, color: SITE_PALETTE.logoEmerald, marginBottom: 4 }}>
                STEG 1 · 2–3 UAVHENGIGE VURDERINGER
              </div>
              <div style={{ fontFamily: SERIF_FONT, fontSize: 36, fontWeight: 700, color: SITE_PALETTE.inkBlack }}>
                {localFrame >= 245 ? "Gjennomsnittet = markedsverdi" : "Hent inn 2–3 verdivurderinger"}
              </div>
              <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
                (5,85M + 6,00M + 6,15M) ÷ 3
              </div>
            </div>
            <div style={{ backgroundColor: SITE_PALETTE.sageLight, border: `2px solid ${SITE_PALETTE.logoEmerald}`, padding: "12px 20px", textAlign: "right", minWidth: 250 }}>
              <div style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 700, color: SITE_PALETTE.logoEmerald }}>
                {localFrame >= 245 ? "MARKEDSVERDI" : "ANTALL TAKSTER"}
              </div>
              <div style={{ ...NUM_STYLE, fontSize: 40, fontWeight: 800, color: SITE_PALETTE.logoForest }}>
                {localFrame >= 245 ? (
                  <>
                    {countNok(localFrame, [245, 300], 5850000, 6000000)}
                    <span style={{ fontSize: 24, fontWeight: 700, marginLeft: 6 }}>kr</span>
                  </>
                ) : (
                  `${localFrame >= 160 ? 3 : localFrame >= 116 ? 2 : localFrame >= 72 ? 1 : 0} / 3`
                )}
              </div>
            </div>
          </div>
        </EditorialHudCard>
      )}

      {sceneIdx === 3 && (
        <EditorialHudCard localFrame={localFrame} leftAccentColor={SITE_PALETTE.terracotta}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <div>
              <div style={{ fontFamily: MONO_FONT, fontSize: 17, fontWeight: 700, color: SITE_PALETTE.terracotta, marginBottom: 4 }}>
                STEG 2 · FELLES GJELD & BOLIGLÅN
              </div>
              <div style={{ fontFamily: SERIF_FONT, fontSize: 38, fontWeight: 700, color: SITE_PALETTE.inkBlack }}>
                Trekk fra felles boliglån
              </div>
              <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
                6,00 mill. − 3,40 mill. = 2,60 mill. kr
              </div>
            </div>
            <div
              style={{
                backgroundColor: localFrame >= 114 ? SITE_PALETTE.sageLight : SITE_PALETTE.terracottaBg,
                border: `2px solid ${localFrame >= 114 ? SITE_PALETTE.logoEmerald : SITE_PALETTE.terracotta}`,
                padding: "12px 18px",
                textAlign: "right",
                minWidth: 250,
              }}
            >
              <div style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 700, color: localFrame >= 114 ? SITE_PALETTE.logoEmerald : SITE_PALETTE.terracotta }}>
                EGENKAPITAL
              </div>
              <div style={{ ...NUM_STYLE, fontSize: 38, fontWeight: 800, color: localFrame >= 114 ? SITE_PALETTE.logoForest : SITE_PALETTE.terracotta }}>
                {countNok(localFrame, [34, 114], 6000000, 2600000)}
                <span style={{ fontSize: 22, fontWeight: 700, marginLeft: 6 }}>kr</span>
              </div>
            </div>
          </div>
        </EditorialHudCard>
      )}

      {sceneIdx === 4 && (
        <EditorialHudCard localFrame={localFrame} leftAccentColor={SITE_PALETTE.terracotta}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ fontFamily: MONO_FONT, fontSize: 17, fontWeight: 700, color: SITE_PALETTE.terracotta }}>
              STEG 3 · FIKTIVE SALGSKOSTNADER
            </div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 17, fontWeight: 700, color: SITE_PALETTE.logoForest }}>
              {localFrame >= 395 ? "UTKJØP ÷ 2 = 1 230 000 KR" : "KOSTNADER SOM KOMMER VED SALG"}
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            {[
              { lbl: "Meglerhonorar", at: 245 },
              { lbl: "Foto & marked", at: 295 },
              { lbl: "Takst & oppgjør", at: 345 },
            ].map((item) => {
              const active = localFrame >= item.at;
              return (
                <div
                  key={item.lbl}
                  style={{
                    backgroundColor: active ? SITE_PALETTE.terracottaBg : SITE_PALETTE.neutralLight,
                    border: `1.5px solid ${active ? SITE_PALETTE.terracotta : SITE_PALETTE.sageMid}`,
                    padding: "12px 8px",
                    textAlign: "center",
                    fontSize: 21,
                    fontWeight: 800,
                    color: active ? SITE_PALETTE.terracotta : SITE_PALETTE.inkMuted,
                  }}
                >
                  − {item.lbl}
                </div>
              );
            })}
          </div>
          {localFrame >= 395 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 12,
                padding: "10px 16px",
                backgroundColor: SITE_PALETTE.sageLight,
                border: `2px solid ${SITE_PALETTE.logoEmerald}`,
              }}
            >
              <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: SITE_PALETTE.pineDeep }}>
                2 460 000 ÷ 2 = UTKJØPSSUM
              </div>
              <div style={{ ...NUM_STYLE, fontSize: 40, fontWeight: 800, color: SITE_PALETTE.logoForest }}>
                {countNok(localFrame, [395, 440], 0, 1230000)}
                <span style={{ fontSize: 24, fontWeight: 700, marginLeft: 6 }}>kr</span>
              </div>
            </div>
          )}
        </EditorialHudCard>
      )}

      {sceneIdx === 5 && (
        <EditorialHudCard
          localFrame={localFrame}
          borderColor={localFrame >= 342 ? SITE_PALETTE.logoEmerald : SITE_PALETTE.pineDeep}
          leftAccentColor={SITE_PALETTE.logoEmerald}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <div>
              <div style={{ fontFamily: MONO_FONT, fontSize: 17, fontWeight: 700, color: SITE_PALETTE.logoEmerald, marginBottom: 4 }}>
                STEG 4 · DOKUMENTAVGIFT-FRITAK
              </div>
              <div style={{ fontFamily: SERIF_FONT, fontSize: 35, fontWeight: 700, color: SITE_PALETTE.inkBlack }}>
                Ektefeller & samboere
              </div>
              <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
                Over 2 års botid eller felles barn
              </div>
            </div>
            <div style={{ backgroundColor: SITE_PALETTE.sageLight, border: `2px solid ${SITE_PALETTE.logoEmerald}`, padding: "12px 22px", textAlign: "right", minWidth: 230 }}>
              <div style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 700, color: localFrame >= 342 ? SITE_PALETTE.logoEmerald : SITE_PALETTE.terracotta }}>
                DOKUMENTAVGIFT
              </div>
              <div style={{ ...NUM_STYLE, fontSize: 42, fontWeight: 800, color: localFrame >= 342 ? SITE_PALETTE.logoEmerald : SITE_PALETTE.terracotta }}>
                {countNok(localFrame, [318, 342], 75000, 0, 1000)}
                <span style={{ fontSize: 24, fontWeight: 700, marginLeft: 6 }}>kr</span>
              </div>
            </div>
          </div>
        </EditorialHudCard>
      )}

      {sceneIdx === 6 && (
        <PhoneFooterStrip
          localFrame={localFrame}
          url="vurderboligen.no/verktoy/samlivsbrudd"
          subtitle="Gratis kalkulator · Utkjøpssum, lån & dokumentavgift"
        />
      )}

      {sceneIdx === 7 && (
        <EditorialEndCard
          localFrame={localFrame}
          eyebrow="SAMLIVSBRUDD · UTKJØPSSUM"
          headline="Regn ut rettferdig utkjøpssum"
          subtitle="Snitt av 2–3 verdivurderinger, minus felles gjeld og fiktive salgskostnader — gratis på vurderboligen.no"
          ctaLabel="Beregn utkjøpssum gratis →"
          url="vurderboligen.no/verktoy/samlivsbrudd"
          trustTiles={[
            { top: "0 kr", bottom: "Under 60 sek" },
            { top: "Ingen e-post", bottom: "Kun navn & mobil" },
            { top: "0 kr avgift", bottom: "Samboer ≥ 2 år / barn" },
          ]}
        />
      )}
    </div>
  );
};
