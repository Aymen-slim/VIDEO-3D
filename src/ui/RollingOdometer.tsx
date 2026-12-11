import React from "react";
import { INTER_FONT } from "../fonts";

export interface RollingOdometerProps {
  /** Current animated numeric value (smooth float — rolls digits like a real mechanical drum!) */
  value: number;
  /** Minimum integer digit count to stabilize layout width (optional) */
  minDigits?: number;
  prefix?: string;
  suffix?: string;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  letterSpacing?: string;
}

/**
 * Single vertical mechanical digit drum (0..9 -> 0) with continuous smooth wheel interpolation.
 * Never jumps abruptly; digits roll physically through intermediate values with slot-mask depth.
 */
const DigitReel: React.FC<{
  digitFloat: number;
  fontSize: number;
  fontWeight: number;
  color: string;
}> = ({ digitFloat, fontSize, fontWeight, color }) => {
  const cellH = Math.round(fontSize * 1.26);
  const wrapped = ((digitFloat % 10) + 10) % 10;
  const translateY = -wrapped * cellH;

  return (
    <span
      style={{
        display: "inline-block",
        position: "relative",
        height: cellH,
        width: `${Math.round(fontSize * 0.64)}px`,
        overflow: "hidden",
        verticalAlign: "bottom",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, black 9%, black 91%, transparent 100%)",
        maskImage:
          "linear-gradient(to bottom, transparent 0%, black 9%, black 91%, transparent 100%)",
      }}
    >
      <span
        style={{
          display: "flex",
          flexDirection: "column",
          transform: `translateY(${translateY}px)`,
          willChange: "transform",
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, idx) => (
          <span
            key={idx}
            style={{
              height: cellH,
              lineHeight: `${cellH}px`,
              fontSize,
              fontWeight,
              color,
              fontFamily: INTER_FONT,
              fontVariantNumeric: "tabular-nums",
              textAlign: "center",
              display: "block",
            }}
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
};

/**
 * True mechanical rolling odometer for Norwegian kroner figures
 * (e.g. "6 500 000 kr", "400 000+ kr", "11 102 939 kr", "+4 602 939 kr").
 */
export const RollingOdometer: React.FC<RollingOdometerProps> = ({
  value,
  minDigits,
  prefix = "",
  suffix = " kr",
  fontSize = 64,
  fontWeight = 900,
  color = "#f8fafc",
  letterSpacing = "-0.02em",
}) => {
  const rawSafe = Math.max(0, value);
  const isSettled = Math.abs(rawSafe - Math.round(rawSafe)) < 0.05;
  const safeVal = isSettled ? Math.round(rawSafe) : rawSafe;
  const intVal = Math.floor(safeVal);
  const rawStr = intVal.toString();
  const totalDigits = Math.max(rawStr.length, minDigits ?? rawStr.length);
  const cellH = Math.round(fontSize * 1.26);

  // Build place-values from highest to lowest, computing smooth rolling digit floats
  const places: Array<{ type: "digit"; val: number; key: string } | { type: "space"; key: string }> = [];

  for (let p = totalDigits - 1; p >= 0; p--) {
    const placeDiv = Math.pow(10, p);
    const exactUnit = safeVal / placeDiv;
    const baseDigit = Math.floor(exactUnit);
    const frac = exactUnit - baseDigit;

    // Mechanical carry physics: while rolling, higher digits glide smoothly during carry;
    // when settled on an integer target (e.g. 11 102 939), every drum sits dead-center crisp!
    let rollingDigit = baseDigit % 10;
    if (!isSettled) {
      if (p === 0) {
        rollingDigit = (baseDigit % 10) + frac;
      } else if (frac > 0.92) {
        const carryT = (frac - 0.92) / 0.08;
        rollingDigit = (baseDigit % 10) + carryT * carryT * (3 - 2 * carryT);
      }
    }

    places.push({ type: "digit", val: rollingDigit, key: `d-${p}` });
    if (p > 0 && p % 3 === 0) {
      places.push({ type: "space", key: `sp-${p}` });
    }
  }

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        fontFamily: INTER_FONT,
        fontSize,
        fontWeight,
        color,
        letterSpacing,
        lineHeight: `${cellH}px`,
        whiteSpace: "nowrap",
      }}
    >
      {prefix && (
        <span style={{ height: cellH, lineHeight: `${cellH}px`, display: "inline-block" }}>
          {prefix}
        </span>
      )}
      {places.map((item) =>
        item.type === "space" ? (
          <span
            key={item.key}
            style={{
              display: "inline-block",
              width: Math.round(fontSize * 0.25),
              height: cellH,
            }}
          />
        ) : (
          <DigitReel
            key={item.key}
            digitFloat={item.val}
            fontSize={fontSize}
            fontWeight={fontWeight}
            color={color}
          />
        )
      )}
      {suffix && (
        <span
          style={{
            height: cellH,
            lineHeight: `${cellH}px`,
            display: "inline-block",
            fontSize: Math.round(fontSize * 0.68),
            fontWeight: 700,
            opacity: 0.9,
            marginLeft: Math.round(fontSize * 0.2),
          }}
        >
          {suffix}
        </span>
      )}
    </span>
  );
};
