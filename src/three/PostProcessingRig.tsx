import React, { useEffect, useLayoutEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { useDelayRender, useRemotionEnvironment } from "remotion";
import {
  EffectComposer,
  Bloom,
  N8AO,
  DepthOfField,
  Vignette,
  Noise,
  ToneMapping,
} from "@react-three/postprocessing";
import {
  BloomEffect,
  DepthOfFieldEffect,
  EffectComposer as EffectComposerImpl,
  ToneMappingMode,
  BlendFunction,
} from "postprocessing";

export interface PostProcessingRigProps {
  /** Current Remotion frame number */
  frame: number;
  /** World-space focus distance in meters */
  focusDistance: number;
  /** World-space focal depth range in meters */
  focusRange: number;
  /** Depth-of-field bokeh intensity (0 = disabled/sharp, 1.5..4.8 = cinematic bokeh) */
  bokehScale: number;
  /** Bloom intensity multiplier */
  bloomIntensity?: number;
}

/**
 * Studio-grade @react-three/postprocessing pipeline:
 * - N8AO (halfRes) for soft dark architectural contact shadows
 * - HDR Bloom (threshold 0.85, mipmapBlur) for lasers, warm windows, map beacons & phone glow
 * - Dynamic world-space DepthOfField (subtle bokeh on bg trees, creamy bokeh behind 3D phone)
 * - Vignette + subtle cinematic Film Grain (opacity ~0.038) + ACES Filmic ToneMapping
 *
 * CRITICAL PERF & MEMORY INVARIANT:
 * All JSX props on <DepthOfField> and <Bloom> remain CONSTANT so @react-three/postprocessing v3
 * compiles shaders ONCE per tab (zero per-frame EffectPass rebuilds or D3D11 VRAM leaks).
 * Per-frame focus distance, focus range, bokeh scale, and bloom intensity are mutated imperatively
 * via refs right before advance().
 */
export const PostProcessingRig: React.FC<PostProcessingRigProps> = ({
  frame,
  focusDistance,
  focusRange,
  bokehScale,
  bloomIntensity = 1.15,
}) => {
  const composerRef = useRef<EffectComposerImpl | null>(null);
  const dofRef = useRef<DepthOfFieldEffect | null>(null);
  const bloomRef = useRef<BloomEffect | null>(null);
  const { advance } = useThree();
  const { isRendering } = useRemotionEnvironment();
  const { delayRender, continueRender } = useDelayRender();
  const handleRef = useRef<number | null>(null);

  // Imperatively update live DoF & Bloom uniforms (zero shader recompilation!)
  useLayoutEffect(() => {
    const dof = dofRef.current;
    if (dof) {
      dof.cocMaterial.worldFocusDistance = focusDistance;
      dof.cocMaterial.worldFocusRange = focusRange;
      dof.bokehScale = bokehScale;
    }
    const bloom = bloomRef.current;
    if (bloom) {
      bloom.intensity = bloomIntensity;
    }
  }, [focusDistance, focusRange, bokehScale, bloomIntensity]);

  useLayoutEffect(() => {
    if (!isRendering) return;
    handleRef.current = delayRender(`Waiting for EffectComposer frame ${frame}`);
    return () => {
      if (handleRef.current !== null) {
        continueRender(handleRef.current);
        handleRef.current = null;
      }
    };
  }, [frame, isRendering, delayRender, continueRender]);

  useEffect(() => {
    if (!isRendering) return;
    let cancelled = false;
    let attempts = 0;
    let timerId: number | null = null;

    const flush = () => {
      if (cancelled) return;
      const composer = composerRef.current;
      // On initial mount, wait until EffectComposer finishes attaching passes (>= 2).
      // On all subsequent frames, passes are already attached so this runs immediately!
      if ((!composer || composer.passes.length < 2) && attempts < 40) {
        attempts++;
        timerId = window.setTimeout(flush, 10);
        return;
      }
      // Ensure live uniforms are synced before rendering this frame
      const dof = dofRef.current;
      if (dof) {
        dof.cocMaterial.worldFocusDistance = focusDistance;
        dof.cocMaterial.worldFocusRange = focusRange;
        dof.bokehScale = bokehScale;
      }
      const bloom = bloomRef.current;
      if (bloom) {
        bloom.intensity = bloomIntensity;
      }
      advance(performance.now());
      if (handleRef.current !== null) {
        continueRender(handleRef.current);
        handleRef.current = null;
      }
    };

    if (composerRef.current && composerRef.current.passes.length >= 2) {
      flush();
    } else {
      timerId = window.setTimeout(flush, 0);
    }

    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [frame, focusDistance, focusRange, bokehScale, bloomIntensity, advance, isRendering, continueRender]);

  return (
    <EffectComposer ref={composerRef} multisampling={0} enableNormalPass>
      <N8AO
        halfRes
        aoRadius={1.35}
        distanceFalloff={0.85}
        intensity={1.55}
        quality="medium"
        color="#04080d"
      />
      <DepthOfField
        ref={dofRef}
        worldFocusDistance={22}
        worldFocusRange={14}
        bokehScale={1.8}
        height={480}
      />
      <Bloom
        ref={bloomRef}
        mipmapBlur
        luminanceThreshold={0.85}
        luminanceSmoothing={0.22}
        intensity={1.15}
        radius={0.58}
      />
      <Noise opacity={0.038} blendFunction={BlendFunction.OVERLAY} />
      <Vignette eskil={false} offset={0.22} darkness={0.56} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
};
