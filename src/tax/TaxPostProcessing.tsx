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

export interface TaxPostProcessingProps {
  frame: number;
  focusDistance: number;
  focusRange: number;
  bokehScale: number;
  bloomIntensity?: number;
  /** MSAA samples for the composer (0 = off, default keeps older videos unchanged). */
  multisampling?: number;
}

/**
 * Daylight Scandinavian Editorial Post-Processing Pipeline:
 * - Constant JSX props on <DepthOfField> and <Bloom> + imperative ref mutations = ZERO shader rebuilds
 *   and ZERO VRAM leaks across all ~2,400 frames!
 * - High bloom threshold (1.2) keeps crisp #FFFFFF / #EDF0E7 editorial studio surfaces spotless
 *   while allowing terracotta tax lasers to softly glow.
 * - Soft N8AO halfRes contact shadows ground every miniature house, cabin, and calendar block.
 */
export const TaxPostProcessing: React.FC<TaxPostProcessingProps> = ({
  frame,
  focusDistance,
  focusRange,
  bokehScale,
  bloomIntensity = 0.55,
  multisampling = 0,
}) => {
  const composerRef = useRef<EffectComposerImpl | null>(null);
  const dofRef = useRef<DepthOfFieldEffect | null>(null);
  const bloomRef = useRef<BloomEffect | null>(null);
  const { advance } = useThree();
  const { isRendering } = useRemotionEnvironment();
  const { delayRender, continueRender } = useDelayRender();
  const handleRef = useRef<number | null>(null);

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
    handleRef.current = delayRender(`Tax EffectComposer frame ${frame}`);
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
      if ((!composer || composer.passes.length < 2) && attempts < 40) {
        attempts++;
        timerId = window.setTimeout(flush, 10);
        return;
      }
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
    <EffectComposer ref={composerRef} multisampling={multisampling} enableNormalPass>
      <N8AO
        halfRes
        aoRadius={1.2}
        distanceFalloff={0.8}
        intensity={1.35}
        quality="medium"
        color="#2a3530"
      />
      <DepthOfField
        ref={dofRef}
        worldFocusDistance={20}
        worldFocusRange={18}
        bokehScale={1.2}
        height={480}
      />
      <Bloom
        ref={bloomRef}
        mipmapBlur
        luminanceThreshold={1.2}
        luminanceSmoothing={0.25}
        intensity={0.55}
        radius={0.45}
      />
      <Noise opacity={0.018} blendFunction={BlendFunction.OVERLAY} />
      <Vignette eskil={false} offset={0.28} darkness={0.24} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
};
