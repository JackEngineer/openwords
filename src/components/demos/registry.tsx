import type { ComponentType } from 'react';
import type { CustomLabId, Term } from '@/schema/term';
import { DemoStage, type DemoMode, type DemoRenderProps } from './DemoStage';
import {
  BulletMagnetismLab,
  CoyoteTimeLab,
  HitstopLab,
  ImpactFrameLab,
  InputBufferingLab,
  ScreenShakeLab,
  SquashStretchLab,
} from './labs/GameFeelLabs';
import {
  DebounceThrottleLab,
  FittsLawLab,
  HicksLawLab,
  OptimisticUiLab,
  ProgressiveDisclosureLab,
  SafeTriangleLab,
  SkeletonScreenLab,
} from './labs/UiUxLabs';
import {
  BlueGreenLab,
  DeadlockLab,
  GlassmorphismLab,
  LinearizabilityLab,
  NinePatchLab,
  SwissGridLab,
} from './labs/VisualAndSystemsLabs';
import {
  AudioDuckingLab,
  ContextRotLab,
  FresnelLab,
  HybridSearchLab,
  JCutLCutLab,
  SoundOcclusionLab,
} from './labs/AiMediaLabs';
import {
  GameLoopEngine,
  MotionPhysicsEngine,
  SpatialStageEngine,
  UiCompareEngine,
} from './engines/MotionAndLoopEngines';
import {
  NetworkFlowEngine,
  StateGuardEngine,
  TimelineTracksEngine,
  VisualShaderEngine,
} from './engines/VisualAndTimelineEngines';
import {
  AudioWaveEngine,
  ContextWindowEngine,
  NarrativeFunnelEngine,
  TestProbeEngine,
} from './engines/VerificationAndMediaEngines';
import { MentalModelEngine } from './engines/MentalModelEngine';
import { BiasLensEngine } from './engines/BiasLensEngine';
import { CmfMaterialEngine } from './engines/CmfMaterialEngine';
import { ArtStyleEngine } from './engines/ArtStyleEngine';
import { StoryArcEngine } from './engines/StoryArcEngine';
import { DataChartEngine } from './engines/DataChartEngine';

/** 26 个专属互动实验室集中注册表 */
export const CUSTOM_LABS: Record<CustomLabId, ComponentType<DemoRenderProps>> = {
  'coyote-time': CoyoteTimeLab,
  hitstop: HitstopLab,
  'impact-frame': ImpactFrameLab,
  'input-buffering': InputBufferingLab,
  'bullet-magnetism': BulletMagnetismLab,
  'squash-stretch': SquashStretchLab,
  'screen-shake': ScreenShakeLab,
  'optimistic-ui': OptimisticUiLab,
  'safe-triangle': SafeTriangleLab,
  'progressive-disclosure': ProgressiveDisclosureLab,
  'skeleton-screen': SkeletonScreenLab,
  'fitts-law': FittsLawLab,
  'hicks-law': HicksLawLab,
  'debounce-throttle': DebounceThrottleLab,
  'nine-patch': NinePatchLab,
  glassmorphism: GlassmorphismLab,
  'swiss-grid': SwissGridLab,
  linearizability: LinearizabilityLab,
  'deadlock-freedom': DeadlockLab,
  'blue-green-deployment': BlueGreenLab,
  'context-rot': ContextRotLab,
  'hybrid-search': HybridSearchLab,
  'fresnel-effect': FresnelLab,
  'j-cut-l-cut': JCutLCutLab,
  'sound-occlusion': SoundOcclusionLab,
  'audio-ducking': AudioDuckingLab,
};

interface TermDemoProps {
  term: Term;
  accent: string;
  mode: DemoMode;
  locale: 'zh' | 'en';
  stageHeight?: number;
}

/** 统一分发渲染任意术语的动画演示 */
export function TermDemo({ term, accent, mode, locale, stageHeight }: TermDemoProps) {
  const { demo } = term;

  return (
    <DemoStage
      mode={mode}
      accent={accent}
      label={locale === 'zh' ? `${term.zh} ${term.en}` : term.en}
      caption={demo.engine === 'custom' ? demo.caption : undefined}
      locale={locale}
      stageHeight={stageHeight}
    >
      {(stageProps) => {
        switch (demo.engine) {
          case 'custom': {
            const Lab = CUSTOM_LABS[demo.labId];
            return <Lab {...stageProps} />;
          }
          case 'motion-physics':
            return <MotionPhysicsEngine {...stageProps} spec={demo} />;
          case 'game-loop':
            return <GameLoopEngine {...stageProps} spec={demo} />;
          case 'spatial-stage':
            return <SpatialStageEngine {...stageProps} spec={demo} />;
          case 'ui-compare':
            return <UiCompareEngine {...stageProps} spec={demo} />;
          case 'visual-shader':
            return <VisualShaderEngine {...stageProps} spec={demo} />;
          case 'timeline-tracks':
            return <TimelineTracksEngine {...stageProps} spec={demo} />;
          case 'network-flow':
            return <NetworkFlowEngine {...stageProps} spec={demo} />;
          case 'state-guard':
            return <StateGuardEngine {...stageProps} spec={demo} />;
          case 'test-probe':
            return <TestProbeEngine {...stageProps} spec={demo} />;
          case 'context-window':
            return <ContextWindowEngine {...stageProps} spec={demo} />;
          case 'audio-wave':
            return <AudioWaveEngine {...stageProps} spec={demo} />;
          case 'narrative-funnel':
            return <NarrativeFunnelEngine {...stageProps} spec={demo} />;
          case 'mental-model':
            return <MentalModelEngine {...stageProps} spec={demo} />;
          case 'bias-lens':
            return <BiasLensEngine {...stageProps} spec={demo} />;
          case 'cmf-material':
            return <CmfMaterialEngine {...stageProps} spec={demo} />;
          case 'art-style':
            return <ArtStyleEngine {...stageProps} spec={demo} />;
          case 'story-arc':
            return <StoryArcEngine {...stageProps} spec={demo} />;
          case 'data-chart':
            return <DataChartEngine {...stageProps} spec={demo} />;
        }
      }}
    </DemoStage>
  );
}
