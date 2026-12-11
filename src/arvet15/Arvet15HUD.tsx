import React from "react";
import type { TimelineData } from "../theme";
import {
  EditorialEndCard,
  EditorialHudCard,
  getActiveScene,
  MONO_FONT,
  PhoneFooterStrip,
  SANS_FONT,
  SERIF_FONT,
  SITE_PALETTE,
} from "../kit";

export interface Arvet15HUDProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

export const Arvet15HUD: React.FC<Arvet15HUDProps> = ({ frame, timeline }) => {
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
                ARVET BOLIG · SØSKEN
              </div>
              <div style={{ fontFamily: SERIF_FONT, fontSize: 38, fontWeight: 700, color: SITE_PALETTE.inkBlack }}>
                Arvet sammen med søsken?
              </div>
            </div>
            <div style={{ backgroundColor: SITE_PALETTE.sageLight, border: `2px solid ${SITE_PALETTE.logoEmerald}`, padding: "12px 20px", textAlign: "right" }}>
              <div style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 700, color: SITE_PALETTE.pineDeep }}>
                ARVINGER
              </div>
              <div style={{ fontSize: 40, fontWeight: 800, color: SITE_PALETTE.logoForest }}>3 søsken</div>
            </div>
          </div>
        </EditorialHudCard>
      )}

      {sceneIdx === 1 && (
        <EditorialHudCard localFrame={localFrame} leftAccentColor={SITE_PALETTE.logoEmerald}>
          <div style={{ fontFamily: MONO_FONT, fontSize: 17, fontWeight: 700, color: SITE_PALETTE.pineDeep, marginBottom: 6 }}>
            FØR DERE LEGGER UT FOR SALG
          </div>
          <div style={{ fontFamily: SERIF_FONT, fontSize: 38, fontWeight: 700, color: SITE_PALETTE.inkBlack }}>
            3 punkter som sikrer oppgjøret
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginTop: 14 }}>
            {["1. Inngangsverdi", "2. Fradrag", "3. Netto deling"].map((lbl, i) => (
              <div
                key={lbl}
                style={{
                  backgroundColor: localFrame >= 24 + i * 48 ? SITE_PALETTE.sageLight : SITE_PALETTE.neutralLight,
                  border: `1.5px solid ${localFrame >= 24 + i * 48 ? SITE_PALETTE.logoEmerald : SITE_PALETTE.sageMid}`,
                  padding: "10px 12px",
                  fontSize: 20,
                  fontWeight: 700,
                  color: SITE_PALETTE.logoForest,
                  textAlign: "center",
                }}
              >
                {lbl}
              </div>
            ))}
          </div>
        </EditorialHudCard>
      )}

      {sceneIdx === 2 && (
        <EditorialHudCard
          localFrame={localFrame}
          borderColor={localFrame >= 108 ? SITE_PALETTE.logoEmerald : SITE_PALETTE.pineDeep}
          leftAccentColor={SITE_PALETTE.logoEmerald}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: MONO_FONT, fontSize: 17, fontWeight: 700, color: SITE_PALETTE.logoEmerald, marginBottom: 6 }}>
                VIKTIGST FØR SALG · § 9-7
              </div>
              <div style={{ fontFamily: SERIF_FONT, fontSize: 42, fontWeight: 700, color: SITE_PALETTE.inkBlack }}>
                Avklar inngangsverdien
              </div>
            </div>
            <div style={{ backgroundColor: SITE_PALETTE.sageLight, border: `2px solid ${SITE_PALETTE.logoEmerald}`, padding: "12px 20px", textAlign: "right" }}>
              <div style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 700, color: SITE_PALETTE.logoEmerald }}>
                SKATT
              </div>
              <div style={{ fontSize: 42, fontWeight: 800, color: SITE_PALETTE.logoEmerald }}>0 %</div>
            </div>
          </div>
        </EditorialHudCard>
      )}

      {sceneIdx === 3 && (
        <EditorialHudCard localFrame={localFrame} borderColor={SITE_PALETTE.logoEmerald}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <div>
              <div style={{ fontFamily: MONO_FONT, fontSize: 17, fontWeight: 700, color: SITE_PALETTE.logoEmerald, marginBottom: 4 }}>
                HVIS AVDØDE KUNNE SOLGT SKATTEFRITT
              </div>
              <div style={{ fontFamily: SERIF_FONT, fontSize: 36, fontWeight: 700, color: SITE_PALETTE.inkBlack }}>
                Markedsverdi ved dødsfallet
              </div>
              <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
                Normalt 0 kr i gevinstskatt ved raskt salg
              </div>
            </div>
            <div style={{ backgroundColor: SITE_PALETTE.sageLight, border: `2px solid ${SITE_PALETTE.logoEmerald}`, padding: "14px 20px", textAlign: "right", minWidth: 210 }}>
              <div style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 700, color: SITE_PALETTE.logoEmerald }}>
                GEVINSTSKATT
              </div>
              <div style={{ fontSize: 44, fontWeight: 800, color: SITE_PALETTE.logoEmerald }}>0 kr</div>
            </div>
          </div>
        </EditorialHudCard>
      )}

      {sceneIdx === 4 && (
        <EditorialHudCard localFrame={localFrame} leftAccentColor={SITE_PALETTE.terracotta}>
          <div style={{ fontFamily: MONO_FONT, fontSize: 17, fontWeight: 700, color: SITE_PALETTE.terracotta, marginBottom: 6 }}>
            TREKKES FRA FØR OVERSKUDDET DELES
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
            {[
              { lbl: "Takst", at: 112 },
              { lbl: "Rydding", at: 160 },
              { lbl: "Styling", at: 196 },
              { lbl: "Megler", at: 234 },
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
                    fontSize: 22,
                    fontWeight: 800,
                    color: active ? SITE_PALETTE.terracotta : SITE_PALETTE.inkMuted,
                  }}
                >
                  − {item.lbl}
                </div>
              );
            })}
          </div>
        </EditorialHudCard>
      )}

      {sceneIdx === 5 && (
        <PhoneFooterStrip
          localFrame={localFrame}
          url="vurderboligen.no/verktoy/arvet-bolig"
          subtitle="Gratis · Full oversikt over nettoutbetaling per arving"
        />
      )}

      {sceneIdx === 6 && (
        <EditorialEndCard
          localFrame={localFrame}
          eyebrow="ARVET BOLIG & SØSKEN · 2026"
          headline="Se netto utbetaling per arving"
          subtitle="Avklar inngangsverdi, trekk fra utgifter til takst, rydding, styling og megler, og fordel riktig"
          ctaLabel="Beregn arveoppgjøret gratis →"
          url="vurderboligen.no"
          trustTiles={[
            { top: "0 kr", bottom: "Under 60 sek" },
            { top: "Ingen e-post", bottom: "Kun navn & mobil" },
            { top: "0 % skatt", bottom: "Ved raskt salg (§ 9-7)" },
          ]}
        />
      )}
    </div>
  );
};
