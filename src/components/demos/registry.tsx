import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react';
import type { CustomLabId, Term } from '@/schema/term';
import { DemoStage, type DemoMode, type DemoRenderProps } from './DemoStage';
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

type LabComponent = ComponentType<DemoRenderProps>;
type LabLoader = () => Promise<{ default: LabComponent }>;

/** 已解析实验室的同步缓存，避免二次打开弹窗或重复渲染时触发 Suspense 闪烁 */
const resolvedLabs = new Map<CustomLabId, LabComponent>();

function createLazyLab(
  labId: CustomLabId,
  loader: () => Promise<LabComponent>,
): {
  load: LabLoader;
  LazyComponent: LazyExoticComponent<LabComponent>;
} {
  const load: LabLoader = () =>
    loader().then((Comp) => {
      resolvedLabs.set(labId, Comp);
      return { default: Comp };
    });
  return {
    load,
    LazyComponent: lazy(load),
  };
}

const LAB_ENTRIES: Record<
  CustomLabId,
  { load: LabLoader; LazyComponent: LazyExoticComponent<LabComponent> }
> = {
  // 游戏开发与手感（7）
  'coyote-time': createLazyLab('coyote-time', () =>
    import('./labs/GameFeelLabs').then((m) => m.CoyoteTimeLab),
  ),
  hitstop: createLazyLab('hitstop', () => import('./labs/GameFeelLabs').then((m) => m.HitstopLab)),
  'impact-frame': createLazyLab('impact-frame', () =>
    import('./labs/GameFeelLabs').then((m) => m.ImpactFrameLab),
  ),
  'input-buffering': createLazyLab('input-buffering', () =>
    import('./labs/GameFeelLabs').then((m) => m.InputBufferingLab),
  ),
  'bullet-magnetism': createLazyLab('bullet-magnetism', () =>
    import('./labs/GameFeelLabs').then((m) => m.BulletMagnetismLab),
  ),
  'squash-stretch': createLazyLab('squash-stretch', () =>
    import('./labs/GameFeelLabs').then((m) => m.SquashStretchLab),
  ),
  'screen-shake': createLazyLab('screen-shake', () =>
    import('./labs/GameFeelLabs').then((m) => m.ScreenShakeLab),
  ),

  // UI/UX 与微交互（7）
  'optimistic-ui': createLazyLab('optimistic-ui', () =>
    import('./labs/UiUxLabs').then((m) => m.OptimisticUiLab),
  ),
  'safe-triangle': createLazyLab('safe-triangle', () =>
    import('./labs/UiUxLabs').then((m) => m.SafeTriangleLab),
  ),
  'progressive-disclosure': createLazyLab('progressive-disclosure', () =>
    import('./labs/UiUxLabs').then((m) => m.ProgressiveDisclosureLab),
  ),
  'skeleton-screen': createLazyLab('skeleton-screen', () =>
    import('./labs/UiUxLabs').then((m) => m.SkeletonScreenLab),
  ),
  'fitts-law': createLazyLab('fitts-law', () => import('./labs/UiUxLabs').then((m) => m.FittsLawLab)),
  'hicks-law': createLazyLab('hicks-law', () => import('./labs/UiUxLabs').then((m) => m.HicksLawLab)),
  'debounce-throttle': createLazyLab('debounce-throttle', () =>
    import('./labs/UiUxLabs').then((m) => m.DebounceThrottleLab),
  ),

  // 视觉设计与软件工程（6）
  'nine-patch': createLazyLab('nine-patch', () =>
    import('./labs/VisualAndSystemsLabs').then((m) => m.NinePatchLab),
  ),
  glassmorphism: createLazyLab('glassmorphism', () =>
    import('./labs/VisualAndSystemsLabs').then((m) => m.GlassmorphismLab),
  ),
  'swiss-grid': createLazyLab('swiss-grid', () =>
    import('./labs/VisualAndSystemsLabs').then((m) => m.SwissGridLab),
  ),
  linearizability: createLazyLab('linearizability', () =>
    import('./labs/VisualAndSystemsLabs').then((m) => m.LinearizabilityLab),
  ),
  'deadlock-freedom': createLazyLab('deadlock-freedom', () =>
    import('./labs/VisualAndSystemsLabs').then((m) => m.DeadlockLab),
  ),
  'blue-green-deployment': createLazyLab('blue-green-deployment', () =>
    import('./labs/VisualAndSystemsLabs').then((m) => m.BlueGreenLab),
  ),

  // AI、图形与音频（6）
  'context-rot': createLazyLab('context-rot', () =>
    import('./labs/AiMediaLabs').then((m) => m.ContextRotLab),
  ),
  'hybrid-search': createLazyLab('hybrid-search', () =>
    import('./labs/AiMediaLabs').then((m) => m.HybridSearchLab),
  ),
  'fresnel-effect': createLazyLab('fresnel-effect', () =>
    import('./labs/AiMediaLabs').then((m) => m.FresnelLab),
  ),
  'j-cut-l-cut': createLazyLab('j-cut-l-cut', () =>
    import('./labs/AiMediaLabs').then((m) => m.JCutLCutLab),
  ),
  'sound-occlusion': createLazyLab('sound-occlusion', () =>
    import('./labs/AiMediaLabs').then((m) => m.SoundOcclusionLab),
  ),
  'audio-ducking': createLazyLab('audio-ducking', () =>
    import('./labs/AiMediaLabs').then((m) => m.AudioDuckingLab),
  ),
};

/** 26 个专属互动实验室懒加载注册表 */
export const CUSTOM_LABS: Record<CustomLabId, LazyExoticComponent<LabComponent>> =
  Object.fromEntries(
    Object.entries(LAB_ENTRIES).map(([id, entry]) => [id, entry.LazyComponent]),
  ) as Record<CustomLabId, LazyExoticComponent<LabComponent>>;

/** 预加载全部 26 个定制实验室（供测试环境预热或显式预拉取） */
export async function preloadAllCustomLabs(): Promise<void> {
  await Promise.all(Object.values(LAB_ENTRIES).map((entry) => entry.load()));
}

/** 仅用于单元测试重置实验室同步缓存，以便验证 Suspense 按需加载链路 */
export function __resetCustomLabsForTest(): void {
  resolvedLabs.clear();
}

function LabLoadingFallback({
  accent,
  locale,
  mode,
}: {
  accent: string;
  locale: 'zh' | 'en';
  mode: DemoMode;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-2 text-xs text-[var(--ink-muted)]"
    >
      <svg
        viewBox="0 0 120 64"
        className={mode === 'detail' ? 'h-16 w-30' : 'h-12 w-24'}
        aria-hidden="true"
      >
        <circle
          cx="60"
          cy="32"
          r="14"
          fill="none"
          stroke={accent}
          strokeWidth="2"
          strokeOpacity="0.45"
          className="ow-anim-pulse"
        />
        <circle cx="60" cy="32" r="5" fill={accent} fillOpacity="0.8" />
      </svg>
      <span className="sr-only">
        {locale === 'zh' ? '正在加载交互实验室' : 'Loading interactive lab'}
      </span>
    </div>
  );
}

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
            const ResolvedLab = resolvedLabs.get(demo.labId);
            if (ResolvedLab) {
              return <ResolvedLab {...stageProps} />;
            }
            if (mode === 'card' && stageProps.inView === false) {
              return <LabLoadingFallback accent={accent} locale={locale} mode={mode} />;
            }
            const LazyLab = CUSTOM_LABS[demo.labId];
            return (
              <Suspense
                fallback={<LabLoadingFallback accent={accent} locale={locale} mode={mode} />}
              >
                <LazyLab {...stageProps} />
              </Suspense>
            );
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
