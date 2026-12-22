import { useEffect, useState } from 'react';
import type { DemoSpec } from '@/schema/term';
import type { DemoRenderProps } from '../DemoStage';

type TestProbeSpec = Extract<DemoSpec, { engine: 'test-probe' }>;
type ContextWindowSpec = Extract<DemoSpec, { engine: 'context-window' }>;
type AudioWaveSpec = Extract<DemoSpec, { engine: 'audio-wave' }>;
type NarrativeFunnelSpec = Extract<DemoSpec, { engine: 'narrative-funnel' }>;

function useBeat(playing: boolean, cycle: number, ms = 1300, mod = 4): number {
  const [idx, setIdx] = useState(0);
  useEffect(() => setIdx(0), [cycle]);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setIdx((v) => (v + 1) % mod), ms);
    return () => window.clearInterval(id);
  }, [playing, ms, mod]);
  return idx;
}

/** 9. 测试、评测与验证探针引擎 */
export function TestProbeEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: TestProbeSpec }) {
  const beat = useBeat(playing, cycle, 1150, spec.stages.length);
  const isDetail = mode === 'detail';

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-4 max-w-2xl' : 'h-full justify-center px-3 py-2'}`}>
      <div className="flex items-stretch justify-between gap-1.5">
        {spec.stages.map((stage, i) => {
          const active = i <= beat;
          return (
            <div
              key={stage}
              className="flex flex-1 flex-col justify-between rounded-md border px-2 py-2 transition-colors duration-300"
              style={{
                borderColor: active ? accent : 'var(--border-subtle)',
                backgroundColor: active ? `color-mix(in srgb, ${accent} 12%, var(--bg-surface))` : 'var(--bg-surface)',
              }}
            >
              <span className="font-code text-[9.5px] text-[var(--ink-muted)]">#{i + 1}</span>
              <span className={`${isDetail ? 'text-xs' : 'text-[10px]'} mt-1 font-medium text-[var(--ink-primary)] line-clamp-2`}>
                {stage}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-1.5 grid grid-cols-2 gap-2">
        <div className="rounded-md border border-[var(--accent-ok)] bg-[var(--bg-surface)] px-2 py-1 text-[10px] text-[var(--accent-ok)] truncate">
          ✓ {spec.goodLabel}
        </div>
        <div className="rounded-md border border-[var(--accent-danger)] bg-[var(--bg-surface)] px-2 py-1 text-[10px] text-[var(--accent-danger)] truncate">
          ✕ {spec.badLabel}
        </div>
      </div>
      {isDetail && (
        <p className="text-center font-code text-xs text-[var(--ink-muted)]">{spec.metric}</p>
      )}
    </div>
  );
}

/** 10. 上下文窗口与 Token 槽位引擎 */
export function ContextWindowEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: ContextWindowSpec }) {
  const beat = useBeat(playing, cycle, 1250, spec.slots.length);
  const isDetail = mode === 'detail';
  const activeIdx = playing ? beat : spec.highlightSlot;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-2xl' : 'h-full justify-center px-3 py-2'}`}>
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
        <div className="mb-2 flex items-center justify-between text-[10px] font-code text-[var(--ink-muted)]">
          <span>WINDOW</span>
          <span>{spec.metric}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {spec.slots.map((slot, i) => {
            const focused = i === activeIdx;
            const pinned = i === spec.highlightSlot;
            return (
              <div
                key={slot}
                className="flex-1 min-w-[68px] rounded-md border px-2 py-2 text-center transition-all duration-300"
                style={{
                  borderColor: focused ? accent : pinned ? `color-mix(in srgb, ${accent} 55%, var(--border-subtle))` : 'var(--border-subtle)',
                  backgroundColor: focused ? `color-mix(in srgb, ${accent} 16%, var(--bg-surface))` : 'var(--bg-stage)',
                }}
              >
                <div className="mb-1 h-1 w-full rounded-full" style={{ backgroundColor: focused || pinned ? accent : 'var(--border-strong)' }} />
                <div className={`${isDetail ? 'text-xs' : 'text-[10px]'} font-medium text-[var(--ink-primary)] truncate`}>
                  {slot}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** 11. 音频波形与声道引擎 */
export function AudioWaveEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: AudioWaveSpec }) {
  const beat = useBeat(playing, cycle, 1100, spec.channels.length);
  const isDetail = mode === 'detail';

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-2xl' : 'h-full justify-center px-3 py-2'}`}>
      <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
        {spec.channels.map((ch, i) => {
          const active = i === beat;
          const baseWidth = Math.max(28, 92 - i * 16);
          return (
            <div key={ch} className="flex items-center gap-2">
              <span className={`${isDetail ? 'w-28 text-[11px]' : 'w-20 text-[9.5px]'} truncate text-[var(--ink-secondary)]`}>
                {ch}
              </span>
              <div className="flex flex-1 items-end gap-0.5 h-5">
                {Array.from({ length: 12 }).map((_, bi) => {
                  const h = 30 + ((bi * 29 + i * 17) % 68);
                  return (
                    <span
                      key={bi}
                      className={`ow-anim-bar flex-1 rounded-xs ${active ? '' : 'opacity-45'}`}
                      style={{
                        height: `${Math.min(100, (h * baseWidth) / 80)}%`,
                        backgroundColor: active ? accent : 'var(--ink-muted)',
                        animationDelay: `${bi * 90}ms`,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-1 text-center text-[10px] font-code text-[var(--ink-muted)]">
        {isDetail ? spec.note : spec.metric}
      </p>
    </div>
  );
}

/** 12. 叙事张力、转化漏斗与文档结构引擎 */
export function NarrativeFunnelEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: NarrativeFunnelSpec }) {
  const beat = useBeat(playing, cycle, 1250, spec.steps.length);
  const isDetail = mode === 'detail';

  if (spec.shape === 'funnel' || spec.shape === 'pyramid') {
    const count = spec.steps.length;
    return (
      <div className={`flex w-full flex-col items-center ${isDetail ? 'gap-2 max-w-lg' : 'h-full justify-center gap-1 px-4 py-2'}`}>
        {spec.steps.map((stepLabel, i) => {
          const widthPct =
            spec.shape === 'funnel'
              ? 100 - i * Math.floor(46 / Math.max(count - 1, 1))
              : 100 - i * Math.floor(40 / Math.max(count - 1, 1));
          const active = i === beat;
          return (
            <div
              key={stepLabel}
              className="rounded-md border py-1.5 text-center transition-all duration-300"
              style={{
                width: `${widthPct}%`,
                borderColor: active ? accent : 'var(--border-subtle)',
                backgroundColor: active ? `color-mix(in srgb, ${accent} 16%, var(--bg-surface))` : 'var(--bg-surface)',
                color: active ? 'var(--ink-primary)' : 'var(--ink-secondary)',
              }}
            >
              <span className={`${isDetail ? 'text-xs' : 'text-[10px]'} font-medium`}>{stepLabel}</span>
            </div>
          );
        })}
        <span className="mt-0.5 font-code text-[10px] text-[var(--ink-muted)]">{spec.metric}</span>
      </div>
    );
  }

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-2xl' : 'h-full justify-center px-3 py-2'}`}>
      <svg viewBox="0 0 240 94" className={`w-full ${isDetail ? 'max-h-[180px]' : 'h-[94px]'}`} role="img" aria-label={spec.metric}>
        <path
          d={
            spec.shape === 'loop'
              ? 'M 32 54 C 74 10, 166 10, 208 54 C 166 86, 74 86, 32 54'
              : 'M 24 72 Q 72 22 120 48 T 216 24'
          }
          fill="none"
          stroke={accent}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {spec.steps.map((s, i) => {
          const x = 32 + (i / Math.max(spec.steps.length - 1, 1)) * 176;
          const y = spec.shape === 'loop' ? (i % 2 === 0 ? 50 : 28) : [66, 38, 46, 26][i % 4] ?? 40;
          const active = i === beat;
          return (
            <g key={s}>
              <circle cx={x} cy={y} r={active ? 5.5 : 3.5} fill={active ? accent : 'var(--bg-surface)'} stroke={accent} strokeWidth="1.8" />
              <text x={x} y="86" textAnchor="middle" fontSize={isDetail ? '8' : '6.8'} fill={active ? 'var(--ink-primary)' : 'var(--ink-muted)'} fontWeight={active ? '600' : '400'}>
                {s.length > 6 && !isDetail ? `${s.slice(0, 5)}…` : s}
              </text>
            </g>
          );
        })}
      </svg>
      <span className="text-center font-code text-[10px] text-[var(--ink-muted)]">{spec.metric}</span>
    </div>
  );
}
