import { useState } from 'react';
import type { DemoSpec } from '@/schema/term';
import type { DemoRenderProps } from '../DemoStage';
import { DemoControlBar, DemoSwitch } from '../primitives';
import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';

type BiasLensSpec = Extract<DemoSpec, { engine: 'bias-lens' }>;

/**
 * 14. 逻辑谬误与认知偏误引擎：35 种偏误扭曲 vs 理性校准双轨对比可视化。
 */
export function BiasLensEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
  locale,
}: DemoRenderProps & { spec: BiasLensSpec }) {
  const [view, setView] = useState<'bias' | 'calibrated'>('bias');
  const tick = useDemoStep(playing, cycle, 2, 1850, 0);
  const progress = useDemoProgress(playing, cycle, 3000, 0.52);
  const pulse = pingPong(progress);
  const isDetail = mode === 'detail';
  const activeMode = isDetail ? view : tick === 0 ? 'bias' : 'calibrated';
  const isBias = activeMode === 'bias';

  let pattern = spec.pattern;
  switch (spec.variant) {
    case 'strawman-fallacy':
    case 'steelman-argument':
    case 'ad-hominem':
    case 'slippery-slope-fallacy':
    case 'false-dichotomy-false-dilemma':
    case 'appeal-to-authority':
    case 'red-herring':
    case 'circular-reasoning':
    case 'post-hoc-ergo-propter-hoc':
    case 'cherry-picking':
    case 'whataboutism-tu-quoque':
    case 'bandwagon-fallacy':
    case 'hasty-generalization':
    case 'equivocation':
    case 'burden-of-proof-fallacy':
    case 'genetic-fallacy':
    case 'gamblers-fallacy':
    case 'nirvana-fallacy':
    case 'appeal-to-emotion':
    case 'availability-heuristic':
    case 'framing-effect':
    case 'status-quo-bias':
    case 'halo-effect':
    case 'endowment-effect':
    case 'hindsight-bias':
    case 'negativity-bias':
    case 'recency-bias':
    case 'overconfidence-bias':
    case 'false-consensus-effect':
    case 'self-serving-bias':
    case 'representative-heuristic':
    case 'prospect-theory':
    case 'fundamental-attribution-error':
    case 'barnum-effect':
    case 'disposition-effect':
      pattern = spec.pattern;
      break;
  }

  const tone = isBias ? 'var(--accent-danger)' : 'var(--accent-ok)';
  const skew = isBias ? 8 + pulse * 10 : 0;

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-2xl gap-3' : 'h-full justify-center gap-1.5 px-3 py-2'}`}>
      <svg viewBox="0 0 240 82" className={`w-full ${isDetail ? 'max-h-[168px]' : 'h-[82px]'}`} role="img" aria-label={spec.metric}>
        <rect x="8" y="8" width="224" height="66" rx="10" fill="var(--bg-surface)" stroke={isBias ? 'color-mix(in srgb, var(--accent-danger) 40%, var(--border-subtle))' : 'color-mix(in srgb, var(--accent-ok) 45%, var(--border-subtle))'} />
        {pattern === 'split' && (
          <>
            <line x1="36" y1="41" x2="108" y2="41" stroke="var(--ink-muted)" strokeWidth="1.8" />
            <line x1="108" y1="41" x2="196" y2={isBias ? 22 : 41} stroke={tone} strokeWidth="2.2" className="ow-anim-dash" />
            <line x1="108" y1="41" x2="196" y2={isBias ? 60 : 41} stroke={isBias ? 'var(--accent-danger)' : accent} strokeWidth="1.6" strokeDasharray={isBias ? '3 2' : undefined} />
          </>
        )}
        {pattern === 'loop' && (
          <ellipse cx="120" cy="41" rx={isBias ? 42 : 66} ry={isBias ? 18 : 12} fill="none" stroke={tone} strokeWidth="2" strokeDasharray="5 3" className="ow-anim-dash" />
        )}
        {pattern === 'filter' && (
          <>
            {[0, 1, 2, 3, 4].map((i) => {
              const dropped = isBias && i % 2 === 1;
              return (
                <circle
                  key={i}
                  cx={46 + i * 36}
                  cy={dropped ? 58 : 34 + Math.sin(progress * Math.PI * 2 + i) * 4}
                  r={dropped ? 4 : 6}
                  fill={dropped ? 'var(--ink-muted)' : tone}
                  opacity={dropped ? 0.35 : 0.9}
                />
              );
            })}
          </>
        )}
        {pattern === 'scale' && (
          <g transform={`rotate(${(isBias ? (pulse - 0.5) * 16 + 7 : 0).toFixed(1)} 120 42)`}>
            <line x1="48" y1="42" x2="192" y2="42" stroke={tone} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="62" cy="34" r={isBias ? 9 : 6} fill="var(--accent-danger)" opacity={isBias ? 0.85 : 0.35} />
            <circle cx="178" cy="34" r={isBias ? 4.5 : 6} fill="var(--accent-ok)" />
          </g>
        )}
        {(pattern === 'distortion' || pattern === 'shift') && (
          <>
            <path
              d={`M 28 41 Q 120 ${(41 - skew).toFixed(1)} 212 41`}
              fill="none"
              stroke={tone}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx={28 + progress * 184} cy={41 - Math.sin(progress * Math.PI) * skew} r="4.2" fill={tone} />
          </>
        )}
        <text x="120" y="22" textAnchor="middle" fontSize="7.4" fontWeight="600" fill={tone}>
          {isBias ? `⚠ ${spec.claimLabel}` : `✓ ${spec.rebutLabel}`}
        </text>
        <text x="120" y="67" textAnchor="middle" fontSize="6.6" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
          {spec.cues.join(' · ')}
        </text>
      </svg>

      {isDetail ? (
        <DemoControlBar>
          <DemoSwitch
            accent={accent}
            value={view}
            onChange={setView}
            options={[
              { value: 'bias', label: locale === 'zh' ? '偏误路径' : 'Biased path', tone: 'danger' },
              { value: 'calibrated', label: locale === 'zh' ? '理性校准' : 'Calibrated', tone: 'ok' },
            ]}
          />
          <span className="font-code text-xs text-[var(--ink-muted)]">{spec.metric}</span>
        </DemoControlBar>
      ) : (
        <span className="font-code text-[9.5px] text-[var(--ink-muted)]">{spec.metric}</span>
      )}
    </div>
  );
}
