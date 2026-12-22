import { useEffect, useState } from 'react';
import type { DemoSpec } from '@/schema/term';
import type { DemoRenderProps } from '../DemoStage';

type MotionPhysicsSpec = Extract<DemoSpec, { engine: 'motion-physics' }>;
type GameLoopSpec = Extract<DemoSpec, { engine: 'game-loop' }>;
type SpatialStageSpec = Extract<DemoSpec, { engine: 'spatial-stage' }>;
type UiCompareSpec = Extract<DemoSpec, { engine: 'ui-compare' }>;

function usePhase(playing: boolean, cycle: number, intervalMs = 1500, steps = 4): number {
  const [step, setStep] = useState(0);
  useEffect(() => {
    setStep(0);
  }, [cycle]);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % steps);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [playing, intervalMs, steps]);
  return step;
}

/** 1. 运动与物理引擎：轨迹对比、补偿回溯、边缘修正、取消窗口 */
export function MotionPhysicsEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
  locale,
}: DemoRenderProps & { spec: MotionPhysicsSpec }) {
  const [showAfter, setShowAfter] = useState(true);
  const step = usePhase(playing, cycle, 1250, 3);
  const active = mode === 'detail' ? showAfter : step !== 1;
  const isDetail = mode === 'detail';

  const improvedPath =
    spec.variant === 'compensation'
      ? 'M 28 76 Q 110 24 212 62'
      : spec.variant === 'strafe'
        ? 'M 28 88 C 80 88, 120 26, 212 40'
        : spec.variant === 'wavedash'
          ? 'M 26 88 Q 62 44 96 86 L 208 86'
          : spec.variant === 'correction'
            ? 'M 32 88 L 106 88 Q 126 88 126 56 L 206 34'
            : 'M 26 86 Q 118 14 212 80';

  const naivePath =
    spec.variant === 'correction'
      ? 'M 32 88 L 106 88 L 106 60 L 106 88'
      : 'M 26 86 L 118 42 L 212 94';

  const ballX = [42, 120, 198][step] ?? 120;
  const ballY =
    spec.variant === 'wavedash'
      ? ([86, 56, 86][step] ?? 56)
      : ([78, 36, 68][step] ?? 36);

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-4 max-w-2xl' : 'h-full justify-center px-3 py-2'}`}>
      <svg viewBox="0 0 240 112" className={`w-full ${isDetail ? 'max-h-[200px]' : 'h-[106px]'}`} role="img" aria-label={spec.metric}>
        <line x1="16" y1="92" x2="224" y2="92" stroke="var(--border-strong)" strokeWidth="1.5" />
        {/* 对比基准虚线 */}
        <path d={naivePath} fill="none" stroke="var(--ink-muted)" strokeWidth="1.5" strokeDasharray="4 4" opacity={active ? 0.35 : 0.9} />
        {/* 改进曲线 */}
        <path
          d={improvedPath}
          fill="none"
          stroke={accent}
          strokeWidth={active ? 3 : 1.5}
          opacity={active ? 1 : 0.3}
          strokeLinecap="round"
        />
        {/* 节点标注 */}
        {spec.labels.slice(0, 3).map((lbl, idx) => {
          const x = 36 + idx * 84;
          const y = idx === 1 ? 26 : 82;
          const focused = step === idx;
          return (
            <g key={lbl}>
              <circle cx={x} cy={idx === 1 ? 42 : 76} r={focused ? 4.5 : 3} fill={focused ? accent : 'var(--bg-surface)'} stroke={accent} strokeWidth="1.5" />
              <text
                x={x}
                y={y === 26 ? 20 : 106}
                textAnchor="middle"
                fontSize={isDetail ? '8.5' : '7.5'}
                fill={focused ? 'var(--ink-primary)' : 'var(--ink-muted)'}
                fontWeight={focused ? '600' : '400'}
              >
                {lbl}
              </text>
            </g>
          );
        })}
        {/* 动态运动点 */}
        <circle
          cx={active ? ballX : 108}
          cy={active ? ballY : 58}
          r={6}
          fill={active ? accent : 'var(--ink-muted)'}
          style={{ transition: 'cx 520ms cubic-bezier(0.22,1,0.36,1), cy 520ms cubic-bezier(0.22,1,0.36,1)' }}
        />
        <rect x="16" y="6" width="88" height="16" rx="4" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
        <text x="60" y="17" textAnchor="middle" fontSize="7.5" fill="var(--ink-secondary)">{spec.metric}</text>
      </svg>

      {isDetail && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowAfter(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer border transition-colors ${
                !showAfter
                  ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)]'
                  : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {locale === 'zh' ? '常规做法' : 'Baseline'}
            </button>
            <button
              type="button"
              onClick={() => setShowAfter(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer border transition-colors ${
                showAfter
                  ? 'text-white border-transparent'
                  : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
              }`}
              style={showAfter ? { backgroundColor: accent } : undefined}
            >
              {locale === 'zh' ? '应用该机制' : 'With technique'}
            </button>
          </div>
          <p className="text-xs text-[var(--ink-secondary)]">
            {showAfter ? spec.afterLabel : spec.beforeLabel}
          </p>
        </div>
      )}
    </div>
  );
}

/** 2. 游戏循环与数值曲线引擎：闭环节点、保底阶梯、动态导演波浪 */
export function GameLoopEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: GameLoopSpec }) {
  const step = usePhase(playing, cycle, 1200, spec.nodes.length);
  const isDetail = mode === 'detail';
  const isCurve = spec.variant === 'reward-curve' || spec.variant === 'pity' || spec.variant === 'director' || spec.variant === 'rubber-band';

  if (isCurve) {
    const count = spec.nodes.length;
    const pts = spec.nodes.map((_, i) => {
      const x = 28 + (i / Math.max(count - 1, 1)) * 184;
      const ratio =
        spec.variant === 'pity'
          ? Math.pow(i / Math.max(count - 1, 1), 1.8)
          : spec.variant === 'director'
            ? [0.22, 0.56, 0.92, 0.36, 0.72][i % 5] ?? 0.5
            : spec.variant === 'rubber-band'
              ? [0.85, 0.55, 0.35][i % 3] ?? 0.5
              : [0.18, 0.32, 0.78, 0.45, 0.95][i % 5] ?? 0.5;
      const y = 84 - ratio * 56;
      return { x, y, label: spec.nodes[i] ?? '' };
    });
    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const areaD = `${d} L ${pts[pts.length - 1]?.x ?? 212} 88 L ${pts[0]?.x ?? 28} 88 Z`;

    return (
      <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-2xl' : 'h-full justify-center px-3 py-2'}`}>
        <svg viewBox="0 0 240 112" className={`w-full ${isDetail ? 'max-h-[210px]' : 'h-[112px]'}`} role="img" aria-label={spec.metric}>
          <path d={areaD} fill={accent} opacity="0.12" />
          <path d={d} fill="none" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {pts.map((p, i) => {
            const active = i === step || (i === spec.highlightIndex && !playing);
            return (
              <g key={`${p.label}-${i}`}>
                <line x1={p.x} y1={p.y} x2={p.x} y2="88" stroke="var(--border-subtle)" strokeDasharray="2 2" />
                <circle cx={p.x} cy={p.y} r={active ? 5.5 : 3.5} fill={active ? accent : 'var(--bg-surface)'} stroke={accent} strokeWidth="1.8" />
                <text x={p.x} y="102" textAnchor="middle" fontSize={isDetail ? '7.5' : '6.8'} fill={active ? 'var(--ink-primary)' : 'var(--ink-muted)'} fontWeight={active ? '600' : '400'}>
                  {p.label.length > 6 && !isDetail ? `${p.label.slice(0, 5)}…` : p.label}
                </text>
              </g>
            );
          })}
          <text x="224" y="16" textAnchor="end" fontSize="7.5" fill="var(--ink-secondary)">{spec.metric}</text>
        </svg>
      </div>
    );
  }

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-4 max-w-2xl' : 'h-full justify-center px-3 py-2'}`}>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {spec.nodes.map((node, i) => {
          const active = i === step;
          return (
            <div key={node} className="flex items-center gap-2">
              <div
                className="rounded-lg border px-2.5 py-1.5 text-center transition-all duration-300"
                style={{
                  borderColor: active ? accent : 'var(--border-subtle)',
                  backgroundColor: active ? `color-mix(in srgb, ${accent} 14%, var(--bg-surface))` : 'var(--bg-surface)',
                  color: active ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                  transform: active && playing ? 'scale(1.04)' : 'scale(1)',
                }}
              >
                <div className="text-[10px] font-code text-[var(--ink-muted)]">0{i + 1}</div>
                <div className={`${isDetail ? 'text-xs' : 'text-[11px]'} font-medium whitespace-nowrap`}>{node}</div>
              </div>
              {i < spec.nodes.length - 1 && (
                <span className="text-xs text-[var(--ink-muted)]" aria-hidden="true">→</span>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 text-center text-[11px] font-code text-[var(--ink-muted)]">{spec.metric}</div>
    </div>
  );
}

/** 3. 空间舞台与关卡引导引擎：剪影、地标、视线、LOD、空气透视 */
export function SpatialStageEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: SpatialStageSpec }) {
  const step = usePhase(playing, cycle, 1500, 3);
  const isDetail = mode === 'detail';

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-2xl' : 'h-full justify-center px-3 py-2'}`}>
      <svg viewBox="0 0 240 112" className={`w-full ${isDetail ? 'max-h-[210px]' : 'h-[110px]'}`} role="img" aria-label={spec.metric}>
        {/* 远中近三层空间 */}
        {spec.variant === 'aerial' ? (
          <>
            <path d="M 0 64 Q 60 28 128 52 T 240 42 L 240 112 L 0 112 Z" fill={accent} opacity="0.12" />
            <path d="M 0 74 Q 70 46 146 66 T 240 58 L 240 112 L 0 112 Z" fill={accent} opacity="0.32" />
            <path d="M 0 88 Q 85 70 160 82 T 240 76 L 240 112 L 0 112 Z" fill="var(--ink-primary)" opacity="0.72" />
          </>
        ) : spec.variant === 'silhouette' ? (
          <>
            <rect x="28" y="34" width="38" height="58" rx="6" fill="var(--ink-primary)" opacity={step === 0 ? 1 : 0.72} />
            <circle cx="47" cy="26" r="10" fill="var(--ink-primary)" />
            <path d="M 102 36 L 128 18 L 146 58 L 136 92 L 106 92 Z" fill="var(--ink-primary)" opacity={step === 1 ? 1 : 0.72} />
            <polygon points="184,92 198,28 216,92" fill={accent} opacity={step === 2 ? 1 : 0.85} />
          </>
        ) : spec.variant === 'lod' ? (
          <>
            <polygon points="48,22 76,38 76,72 48,88 20,72 20,38" fill="none" stroke={accent} strokeWidth="2" opacity={step === 0 ? 1 : 0.5} />
            <polygon points="48,22 48,88 20,38 76,72 20,72 76,38" fill="none" stroke={accent} strokeWidth="0.9" opacity="0.45" />
            <polygon points="124,28 148,54 124,80 100,54" fill="none" stroke={accent} strokeWidth="1.8" opacity={step === 1 ? 1 : 0.5} />
            <rect x="184" y="42" width="24" height="24" fill="none" stroke={accent} strokeWidth="1.6" opacity={step === 2 ? 1 : 0.5} />
          </>
        ) : (
          <>
            <line x1="20" y1="88" x2="220" y2="88" stroke="var(--border-strong)" strokeWidth="1.5" />
            {/* 引导视线 */}
            <line x1="36" y1="84" x2="188" y2="30" stroke={accent} strokeWidth="1.5" className="ow-anim-dash" />
            <line x1="36" y1="74" x2="188" y2="30" stroke={accent} strokeWidth="1" opacity="0.35" />
            {/* 玩家锚点 */}
            <circle cx="38" cy="76" r="7" fill="var(--ink-primary)" />
            {/* 高塔地标 */}
            <path d="M 180 88 L 186 24 L 194 24 L 200 88 Z" fill={accent} opacity="0.88" />
            <circle cx="190" cy="20" r={step === 2 ? 9 : 6} fill={accent} opacity="0.24" />
            <circle cx="190" cy="20" r="3.5" fill={accent} />
            {spec.variant === 'camera-lead' && (
              <rect
                x={32 + step * 18}
                y="40"
                width="82"
                height="48"
                rx="4"
                fill="none"
                stroke="var(--ink-primary)"
                strokeWidth="1.4"
                strokeDasharray="4 3"
                style={{ transition: 'x 500ms ease' }}
              />
            )}
          </>
        )}

        {spec.labels.slice(0, 3).map((lbl, idx) => (
          <text
            key={lbl}
            x={42 + idx * 78}
            y="104"
            textAnchor="middle"
            fontSize={isDetail ? '8' : '7'}
            fill={step === idx ? 'var(--ink-primary)' : 'var(--ink-muted)'}
            fontWeight={step === idx ? '600' : '400'}
          >
            {lbl}
          </text>
        ))}
        <text x="16" y="14" fontSize="7.5" fill="var(--ink-secondary)">{spec.metric}</text>
      </svg>

      {isDetail && (
        <p className="text-center text-xs text-[var(--ink-secondary)]">{spec.focusNote}</p>
      )}
    </div>
  );
}

/** 4. UI 对照引擎：常规粗糙方案 vs 应用该术语后的清晰体验 */
export function UiCompareEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
  locale,
}: DemoRenderProps & { spec: UiCompareSpec }) {
  const [selected, setSelected] = useState<'before' | 'after'>('after');
  const step = usePhase(playing, cycle, 2000, 2);
  const active = mode === 'detail' ? selected : step === 0 ? 'after' : 'before';
  const isDetail = mode === 'detail';

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-4 max-w-xl' : 'h-full justify-center px-3 py-2.5'}`}>
      {isDetail && (
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
            <button
              type="button"
              onClick={() => setSelected('before')}
              className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                selected === 'before' ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)]' : 'text-[var(--ink-secondary)]'
              }`}
            >
              {locale === 'zh' ? '改进前' : 'Before'}
            </button>
            <button
              type="button"
              onClick={() => setSelected('after')}
              className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                selected === 'after' ? 'text-white' : 'text-[var(--ink-secondary)]'
              }`}
              style={selected === 'after' ? { backgroundColor: accent } : undefined}
            >
              {locale === 'zh' ? '改进后' : 'After'}
            </button>
          </div>
          <span className="font-code text-xs text-[var(--ink-muted)]">{spec.metric}</span>
        </div>
      )}

      <div
        className="rounded-lg border bg-[var(--bg-surface)] p-3 transition-colors duration-300"
        style={{
          borderColor: active === 'after' ? accent : 'var(--border-strong)',
        }}
      >
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span
            className="inline-block rounded px-1.5 py-0.5 text-[10px] font-medium"
            style={{
              backgroundColor: active === 'after' ? `color-mix(in srgb, ${accent} 14%, transparent)` : 'var(--bg-subtle)',
              color: active === 'after' ? accent : 'var(--ink-muted)',
            }}
          >
            {active === 'after' ? (locale === 'zh' ? '改进后' : 'After') : (locale === 'zh' ? '改进前' : 'Before')}
          </span>
          {!isDetail && <span className="font-code text-[10px] text-[var(--ink-muted)]">{spec.metric}</span>}
        </div>
        <div className={`${isDetail ? 'text-sm' : 'text-xs'} font-semibold text-[var(--ink-primary)]`}>
          {active === 'after' ? spec.afterTitle : spec.beforeTitle}
        </div>
        <p className={`mt-1 ${isDetail ? 'text-xs' : 'text-[11px] line-clamp-2'} text-[var(--ink-secondary)] leading-relaxed`}>
          {active === 'after' ? spec.afterDetail : spec.beforeDetail}
        </p>
      </div>
    </div>
  );
}
