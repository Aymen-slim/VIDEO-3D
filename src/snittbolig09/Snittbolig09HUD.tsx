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

export interface Snittbolig09HUDProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

/** Deterministic Norwegian decimal counter (`tabular-nums`, comma decimal separator). */
function countDecimalNo(
  localFrame: number,
  range: [number, number],
  from: number,
  to: number,
  decimals: number
): string {
  const v = interpolate(localFrame, range, [from, to], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return v.toFixed(decimals).replace(".", ",");
}

const NUM_STYLE: React.CSSProperties = {
  fontFamily: SANS_FONT,
  fontVariantNumeric: "tabular-nums",
  letterSpacing: "-0.02em",
};

export const Snittbolig09HUD: React.FC<Snittbolig09HUDProps> = ({ frame, timeline }) => {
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
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 17,
                  fontWeight: 700,
                  color: SITE_PALETTE.logoEmerald,
                  marginBottom: 4,
                }}
              >
                BOLIGPRISER · NORGE 2026
              </div>
              <div
                style={{
                  fontFamily: SERIF_FONT,
                  fontSize: 38,
                  fontWeight: 700,
                  color: SITE_PALETTE.inkBlack,
                }}
              >
                Snittboligen i Norge
              </div>
            </div>
            <div
              style={{
                backgroundColor: SITE_PALETTE.sageLight,
                border: `2px solid ${SITE_PALETTE.logoEmerald}`,
                padding: "12px 20px",
                textAlign: "right",
                minWidth: 275,
              }}
            >
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 15,
                  fontWeight: 700,
                  color: SITE_PALETTE.pineDeep,
                }}
              >
                GJENNOMSNITT
              </div>
              <div style={{ ...NUM_STYLE, fontSize: 38, fontWeight: 800, color: SITE_PALETTE.logoForest }}>
                {countDecimalNo(localFrame, [105, 195], 3.35, 4.86, 2)}{" "}
                <span style={{ fontSize: 22, fontWeight: 700 }}>mill. kr</span>
              </div>
            </div>
          </div>
        </EditorialHudCard>
      )}

      {sceneIdx === 1 && (
        <EditorialHudCard localFrame={localFrame} leftAccentColor={SITE_PALETTE.terracotta}>
          <div
            style={{
              fontFamily: MONO_FONT,
              fontSize: 17,
              fontWeight: 700,
              color: SITE_PALETTE.terracotta,
              marginBottom: 6,
            }}
          >
            REGIONAL FORSKJELL · NORGE
          </div>
          <div
            style={{
              fontFamily: SERIF_FONT,
              fontSize: 36,
              fontWeight: 700,
              color: SITE_PALETTE.inkBlack,
            }}
          >
            Enormt sprik fra sted til sted
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 14 }}>
            {[
              { lbl: "Distrikt ~2,6M", at: 16, warn: false, avg: false },
              { lbl: "Storby ~4,4M", at: 40, warn: false, avg: false },
              { lbl: "Snitt 4,86M", at: 64, warn: false, avg: true },
              { lbl: "Oslo ~6,8M+", at: 88, warn: true, avg: false },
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
                        : item.avg
                        ? SITE_PALETTE.logoEmerald
                        : SITE_PALETTE.pineDeep
                    }`,
                    padding: "10px 6px",
                    fontSize: 18,
                    fontWeight: 700,
                    color:
                      item.warn && active
                        ? SITE_PALETTE.terracotta
                        : item.avg && active
                        ? SITE_PALETTE.logoEmerald
                        : SITE_PALETTE.logoForest,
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
          borderColor={SITE_PALETTE.logoEmerald}
          leftAccentColor={SITE_PALETTE.logoEmerald}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <div>
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 17,
                  fontWeight: 700,
                  color: SITE_PALETTE.logoEmerald,
                  marginBottom: 4,
                }}
              >
                EIENDOM NORGE · FERSKE TALL
              </div>
              <div
                style={{
                  fontFamily: SERIF_FONT,
                  fontSize: 36,
                  fontWeight: 700,
                  color: SITE_PALETTE.inkBlack,
                }}
              >
                Boligprisene stiger i år
              </div>
              <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
                Oppgang hittil i år nasjonalt
              </div>
            </div>
            <div
              style={{
                backgroundColor: SITE_PALETTE.sageLight,
                border: `2px solid ${SITE_PALETTE.logoEmerald}`,
                padding: "12px 22px",
                textAlign: "right",
                minWidth: 235,
              }}
            >
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 15,
                  fontWeight: 700,
                  color: SITE_PALETTE.logoEmerald,
                }}
              >
                HITTIL I ÅR
              </div>
              <div style={{ ...NUM_STYLE, fontSize: 42, fontWeight: 800, color: SITE_PALETTE.logoEmerald }}>
                +{countDecimalNo(localFrame, [215, 295], 0.0, 2.4, 1)} %
              </div>
            </div>
          </div>
        </EditorialHudCard>
      )}

      {sceneIdx === 3 && (
        <EditorialHudCard
          localFrame={localFrame}
          borderColor={SITE_PALETTE.logoEmerald}
          leftAccentColor={SITE_PALETTE.logoEmerald}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <div>
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 17,
                  fontWeight: 700,
                  color: SITE_PALETTE.logoEmerald,
                  marginBottom: 4,
                }}
              >
                SSB · 10-ÅRS STATISTIKK
              </div>
              <div
                style={{
                  fontFamily: SERIF_FONT,
                  fontSize: 36,
                  fontWeight: 700,
                  color: SITE_PALETTE.inkBlack,
                }}
              >
                Prisvekst siste 10 år
              </div>
              <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
                Statistisk sentralbyrå · Boligprisindeks
              </div>
            </div>
            <div
              style={{
                backgroundColor: SITE_PALETTE.sageLight,
                border: `2px solid ${SITE_PALETTE.logoEmerald}`,
                padding: "12px 22px",
                textAlign: "right",
                minWidth: 245,
              }}
            >
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 15,
                  fontWeight: 700,
                  color: SITE_PALETTE.logoEmerald,
                }}
              >
                10-ÅRS VEKST
              </div>
              <div style={{ ...NUM_STYLE, fontSize: 42, fontWeight: 800, color: SITE_PALETTE.logoEmerald }}>
                +{countDecimalNo(localFrame, [160, 290], 0.0, 45.1, 1)} %
              </div>
            </div>
          </div>
        </EditorialHudCard>
      )}

      {sceneIdx === 4 && (
        <EditorialHudCard
          localFrame={localFrame}
          borderColor={localFrame >= 165 ? SITE_PALETTE.logoEmerald : SITE_PALETTE.terracotta}
          leftAccentColor={localFrame >= 165 ? SITE_PALETTE.logoEmerald : SITE_PALETTE.terracotta}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <div>
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 17,
                  fontWeight: 700,
                  color: localFrame >= 165 ? SITE_PALETTE.logoEmerald : SITE_PALETTE.terracotta,
                  marginBottom: 4,
                }}
              >
                LANDSSNIT ≠ MARKEDSVERDI
              </div>
              <div
                style={{
                  fontFamily: SERIF_FONT,
                  fontSize: 35,
                  fontWeight: 700,
                  color: SITE_PALETTE.inkBlack,
                }}
              >
                Hva er akkurat din bolig verdt?
              </div>
              <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
                Snittet forteller ikke hva kjøperne betaler for din
              </div>
            </div>
            <div
              style={{
                backgroundColor: localFrame >= 165 ? SITE_PALETTE.sageLight : SITE_PALETTE.terracottaBg,
                border: `2px solid ${localFrame >= 165 ? SITE_PALETTE.logoEmerald : SITE_PALETTE.terracotta}`,
                padding: "12px 18px",
                textAlign: "right",
                minWidth: 235,
              }}
            >
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 15,
                  fontWeight: 700,
                  color: localFrame >= 165 ? SITE_PALETTE.logoEmerald : SITE_PALETTE.terracotta,
                }}
              >
                {localFrame >= 165 ? "DIN BOLIG" : "LANDSSNIT"}
              </div>
              <div
                style={{
                  ...NUM_STYLE,
                  fontSize: 34,
                  fontWeight: 800,
                  color: localFrame >= 165 ? SITE_PALETTE.logoForest : SITE_PALETTE.terracotta,
                }}
              >
                {localFrame >= 165 ? "? kr" : "4,86M"}
              </div>
            </div>
          </div>
        </EditorialHudCard>
      )}

      {sceneIdx === 5 && (
        <EditorialHudCard localFrame={localFrame} leftAccentColor={SITE_PALETTE.logoEmerald}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div
              style={{
                fontFamily: MONO_FONT,
                fontSize: 17,
                fontWeight: 700,
                color: SITE_PALETTE.pineDeep,
              }}
            >
              3 AVGJØRENDE VERDIFAKTORER
            </div>
            <div
              style={{
                fontFamily: MONO_FONT,
                fontSize: 17,
                fontWeight: 700,
                color: localFrame >= 220 ? SITE_PALETTE.logoEmerald : SITE_PALETTE.inkMuted,
              }}
            >
              {localFrame >= 220 ? "± HUNDRETUSENER KR" : "KAN UTGJØRE HUNDRETUSENER"}
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            {[
              { lbl: "1. Beliggenhet", at: 14 },
              { lbl: "2. Standard", at: 76 },
              { lbl: "3. Etterspørsel", at: 116 },
            ].map((item) => {
              const active = localFrame >= item.at;
              return (
                <div
                  key={item.lbl}
                  style={{
                    backgroundColor: active ? SITE_PALETTE.sageLight : SITE_PALETTE.neutralLight,
                    border: `1.5px solid ${active ? SITE_PALETTE.logoEmerald : SITE_PALETTE.sageMid}`,
                    padding: "12px 8px",
                    textAlign: "center",
                    fontSize: 21,
                    fontWeight: 800,
                    color: active ? SITE_PALETTE.logoForest : SITE_PALETTE.inkMuted,
                  }}
                >
                  {item.lbl}
                </div>
              );
            })}
          </div>
          {localFrame >= 220 && (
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
                LOKALT PRISAVVIK I SAMME OMRÅDE
              </div>
              <div style={{ ...NUM_STYLE, fontSize: 32, fontWeight: 800, color: SITE_PALETTE.logoForest }}>
                ± Hundretusener kr
              </div>
            </div>
          )}
        </EditorialHudCard>
      )}

      {sceneIdx === 6 && (
        <PhoneFooterStrip
          localFrame={localFrame}
          url="vurderboligen.no"
          subtitle="Gratis og uforpliktende verdivurdering · Hele Norge"
        />
      )}

      {sceneIdx === 7 && (
        <EditorialEndCard
          localFrame={localFrame}
          eyebrow="BOLIGPRISER · NORGE 2026"
          headline="Hva er din bolig verdt i dag?"
          subtitle="Snittboligen er 4,86 mill. kr — få en gratis og uforpliktende verdivurdering tilpasset din bolig"
          ctaLabel="Få gratis verdivurdering →"
          url="vurderboligen.no"
          trustTiles={[
            { top: "0 kr", bottom: "Under 60 sek" },
            { top: "Ingen e-post", bottom: "Kun navn & mobil" },
            { top: "Uforpliktende", bottom: "Hele Norge" },
          ]}
        />
      )}
    </div>
  );
};
