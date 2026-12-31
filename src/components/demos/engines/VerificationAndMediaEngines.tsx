import type { DemoSpec } from '@/schema/term';
import type { DemoRenderProps } from '../DemoStage';
import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';
import {
  ExtendedAudioWaveCanvas,
  ExtendedNarrativeVisual,
  ExtendedProbeInstrument,
} from './SecurityAndGrowthDemos';
import {
  ExtendedMixingAudioCanvas,
  ExtendedRhetoricVisual,
} from './ExtendedDomainVisuals';

type TestProbeSpec = Extract<DemoSpec, { engine: 'test-probe' }>;
type ContextWindowSpec = Extract<DemoSpec, { engine: 'context-window' }>;
type AudioWaveSpec = Extract<DemoSpec, { engine: 'audio-wave' }>;
type NarrativeFunnelSpec = Extract<DemoSpec, { engine: 'narrative-funnel' }>;

/** 9. 测试、评测与验证探针引擎：17 种验证门禁、爬山法、变异测试与大模型评测可视化 */
export function TestProbeEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: TestProbeSpec }) {
  const beat = useDemoStep(playing, cycle, spec.stages.length, 1100, spec.stages.length - 1);
  const progress = useDemoProgress(playing, cycle, 3000, 0.64);
  const pulse = pingPong(progress);
  const isDetail = mode === 'detail';

  const renderProbeInstrument = () => {
    switch (spec.variant) {
      case 'p99-tail':
      case 'cold-start':
      case 'high-cardinality':
      case 'friction-log':
      case 'dogfooding':
        return (
          <ExtendedProbeInstrument
            spec={spec}
            accent={accent}
            playing={playing}
            cycle={cycle}
          />
        );

      case 'hill-climb':
        return (
          <svg viewBox="0 0 240 42" className="h-[40px] w-full" aria-hidden="true">
            <polyline points="20,34 72,24 124,29" fill="none" stroke="var(--accent-danger)" strokeWidth="1.4" strokeDasharray="3 2" opacity="0.7" />
            <polyline points="20,34 72,24 156,15 216,8" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="20" cy="34" r="3" fill="var(--ink-muted)" />
            <circle cx="72" cy="24" r="3.5" fill="var(--accent-ok)" />
            <circle cx="124" cy="29" r="3" fill="var(--accent-danger)" />
            <circle cx="156" cy="15" r="3.5" fill="var(--accent-ok)" />
            <circle cx="216" cy="8" r={3.5 + pulse * 1.5} fill={accent} />
          </svg>
        );

      case 'ttft':
        return (
          <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2.5 py-1 font-code text-[10px]">
            <span className="text-[var(--ink-muted)]">Prefill</span>
            <span className="rounded px-1.5 py-0.2 font-semibold text-white" style={{ backgroundColor: accent }}>
              1st · 180ms
            </span>
            <div className="flex flex-1 gap-1 overflow-hidden">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className="h-2 flex-1 rounded-xs transition-opacity"
                  style={{
                    backgroundColor: accent,
                    opacity: progress * 6 > i ? 0.85 : 0.18,
                  }}
                />
              ))}
            </div>
          </div>
        );

      case 'pass-k':
        return (
          <div className="grid grid-cols-4 gap-1.5">
            {[0, 1, 2, 3].map((k) => (
              <div key={k} className="flex items-center justify-between rounded border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2 py-0.5 font-code text-[9.5px]">
                <span className="text-[var(--ink-muted)]">#{k + 1}</span>
                <span className="text-[var(--accent-ok)]">✓</span>
              </div>
            ))}
          </div>
        );

      case 'shift-left':
        return (
          <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2.5 py-1 font-code text-[9.5px]">
            <span className="font-semibold text-[var(--accent-ok)]">Type 1x ✓</span>
            <span className="text-[var(--ink-muted)]">Unit 3x</span>
            <span className="text-[var(--ink-muted)] opacity-55">Prod 10x</span>
          </div>
        );

      case 'bit-identical':
      case 'golden':
        return (
          <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2.5 py-1 font-code text-[9.5px]">
            <span className="text-[var(--ink-secondary)]">0x9F4A ··· C201</span>
            <span className="font-semibold text-[var(--accent-ok)]">=== 0 diff</span>
            <span className="text-[var(--ink-secondary)]">0x9F4A ··· C201</span>
          </div>
        );

      case 'vacuous':
      case 'tautological':
      case 'reward-hack':
        return (
          <div className="flex items-center justify-between rounded-lg border border-dashed border-[var(--accent-warn)]/60 bg-[var(--bg-stage)] px-2.5 py-1 font-code text-[9.5px]">
            <span className="text-[var(--accent-warn)]">! Fake PASS detected</span>
            <span className="font-semibold text-[var(--accent-ok)]">→ Real Gate</span>
          </div>
        );

      case 'mutation':
        return (
          <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2.5 py-1 font-code text-[9.5px]">
            <span className="text-[var(--accent-danger)]">Mutant: a &gt;= b</span>
            <span className="font-semibold text-[var(--accent-ok)]">Killed ✓ 98%</span>
          </div>
        );

      case 'property':
      case 'metamorphic':
      case 'fuzzing':
        return (
          <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2.5 py-1 font-code text-[9.5px]">
            <span className="text-[var(--ink-secondary)]">
              {spec.variant === 'property'
                ? '∀x: dec(enc(x)) = x'
                : spec.variant === 'fuzzing'
                  ? 'FUZZ: 0xFF.. malformed'
                  : 'f(2x) = 2·f(x)'}
            </span>
            <span style={{ color: accent }}>
              {spec.variant === 'fuzzing'
                ? `${Math.round(4200 + pulse * 1800)} runs`
                : `${Math.round(120 + pulse * 80)} seeds`}
            </span>
          </div>
        );

      case 'empirical':
      case 'deterministic-checks':
      case 'formal-verification':
      case 'oracle':
      case 'characterization':
      case 'hermetic':
      case 'eval-driven':
      case 'llm-judge':
      default: {
        const tag =
          spec.variant === 'empirical'
            ? 'RUN · LOG · VERIFY'
            : spec.variant === 'deterministic-checks'
              ? 'SAME INPUT === SAME VERDICT'
              : spec.variant === 'formal-verification'
                ? '∀PATH: SPEC(s) ✓'
                : spec.variant === 'oracle'
                  ? 'TRUTH REF === SUT'
                  : spec.variant === 'characterization'
                    ? 'BEHAVIOR LOCK ✓'
                    : spec.variant === 'hermetic'
                      ? 'SANDBOX · NO NET · FIXED CLOCK'
                      : spec.variant === 'eval-driven'
                        ? 'EVAL 84% → 93% (+9%)'
                        : 'RUBRIC · 4.8 / 5.0';
        return (
          <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2.5 py-1 font-code text-[9.5px]">
            <span className="font-medium text-[var(--ink-secondary)]">{tag}</span>
            <span className="font-semibold" style={{ color: accent }}>{spec.metric}</span>
          </div>
        );
      }
    }
  };

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-2xl gap-3.5' : 'h-full justify-center gap-1.5 px-3 py-2'}`}>
      {renderProbeInstrument()}

      <div className="flex items-stretch justify-between gap-1.5">
        {spec.stages.map((stage, i) => {
          const active = i <= beat;
          return (
            <div
              key={stage}
              className="flex flex-1 flex-col justify-between rounded-lg border px-2 py-1.5 transition-colors duration-300"
              style={{
                borderColor: active ? accent : 'var(--border-subtle)',
                backgroundColor: active ? `color-mix(in srgb, ${accent} 12%, var(--bg-surface))` : 'var(--bg-surface)',
              }}
            >
              <span className="font-code text-[9px] text-[var(--ink-muted)]">0{i + 1}</span>
              <span className={`${isDetail ? 'text-xs' : 'text-[10px]'} mt-0.5 line-clamp-1 font-medium text-[var(--ink-primary)]`}>
                {stage}
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        <div className="truncate rounded-lg border border-[var(--accent-ok)]/70 bg-[var(--bg-surface)] px-2 py-1 text-[10px] font-medium text-[var(--accent-ok)]">
          ✓ {spec.goodLabel}
        </div>
        <div className="truncate rounded-lg border border-[var(--accent-danger)]/70 bg-[var(--bg-surface)] px-2 py-1 text-[10px] font-medium text-[var(--accent-danger)]">
          ✕ {spec.badLabel}
        </div>
      </div>
    </div>
  );
}

/** 10. 上下文窗口与结构化语义引擎：8 种上下文编排、折叠压缩、Schema 与 AI 索引机制 */
export function ContextWindowEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: ContextWindowSpec }) {
  const beat = useDemoStep(playing, cycle, spec.slots.length, 1200, spec.highlightSlot);
  const progress = useDemoProgress(playing, cycle, 3400, 0.6);
  const pulse = pingPong(progress);
  const isDetail = mode === 'detail';
  const activeIdx = playing ? beat : spec.highlightSlot;

  const headerTag =
    spec.variant === 'compaction'
      ? `TOKENS ${Math.round(92 - pulse * 64)}%`
      : spec.variant === 'structured'
        ? 'JSON SCHEMA'
        : spec.variant === 'harness'
          ? 'AGENT LOOP'
          : spec.variant === 'contextual-rag'
            ? 'CHUNK + CONTEXT'
            : spec.variant === 'llms-txt'
              ? '/llms.txt'
              : spec.variant === 'schema-markup'
                ? 'JSON-LD'
                : spec.variant === 'citation'
                  ? 'SHARE OF VOICE'
                  : spec.variant === 'restate-in-your-own-words'
                    ? 'PARAPHRASE ALIGN'
                    : spec.variant === 'context-eng'
                      ? 'SIGNAL BUDGET'
                      : 'CONTEXT WINDOW';

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-2xl gap-3' : 'h-full justify-center px-3 py-2'}`}>
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[0_1px_0_0_var(--ring-highlight)_inset]">
        <div className="mb-2 flex items-center justify-between font-code text-[10px] text-[var(--ink-muted)]">
          <span className="font-semibold" style={{ color: accent }}>{headerTag}</span>
          <span>{spec.metric}</span>
        </div>

        {/* 容量/信源占比动态指示条 */}
        {spec.variant === 'compaction' && (
          <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-stage)]">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${92 - pulse * 64}%`,
                backgroundColor: pulse > 0.45 ? 'var(--accent-ok)' : 'var(--accent-warn)',
              }}
            />
          </div>
        )}

        <div
          className="grid gap-1.5"
          style={{
            gridTemplateColumns: `repeat(${Math.min(spec.slots.length, isDetail ? 5 : 4)}, minmax(0, 1fr))`,
          }}
        >
          {spec.slots.slice(0, isDetail ? 6 : 4).map((slot, i) => {
            const focused = i === activeIdx;
            const pinned = i === spec.highlightSlot;
            return (
              <div
                key={slot}
                className="rounded-lg border px-2 py-2 text-center transition-all duration-300"
                style={{
                  borderColor: focused
                    ? accent
                    : pinned
                      ? `color-mix(in srgb, ${accent} 52%, var(--border-subtle))`
                      : 'var(--border-subtle)',
                  backgroundColor: focused
                    ? `color-mix(in srgb, ${accent} 16%, var(--bg-surface))`
                    : 'var(--bg-stage)',
                }}
              >
                <div
                  className="mb-1.5 h-1 w-full rounded-full"
                  style={{ backgroundColor: focused || pinned ? accent : 'var(--border-strong)' }}
                />
                <div className={`${isDetail ? 'text-xs' : 'text-[10px]'} truncate font-medium text-[var(--ink-primary)]`}>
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

/** 11. 音频波形与空间声学引擎：5 种声道限流、HRTF 360° 定位、混响尾音、随机微扰与动态叠轨 */
export function AudioWaveEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: AudioWaveSpec }) {
  const beat = useDemoStep(playing, cycle, spec.channels.length, 1100, 0);
  const progress = useDemoProgress(playing, cycle, 3400, 0.42);
  const isDetail = mode === 'detail';

  if (spec.variant === 'foley' || spec.variant === 'diegetic-audio') {
    return (
      <ExtendedAudioWaveCanvas
        spec={spec}
        accent={accent}
        playing={playing}
        cycle={cycle}
        isDetail={isDetail}
      />
    );
  }

  if (
    spec.variant === 'sidechain-compression' ||
    spec.variant === 'reverb-pre-delay' ||
    spec.variant === 'frequency-masking' ||
    spec.variant === 'lfo-low-frequency-oscillator' ||
    spec.variant === 'reference-track-mixing' ||
    spec.variant === 'pitch-shifting' ||
    spec.variant === 'room-tone' ||
    spec.variant === 'lufs' ||
    spec.variant === 'binaural-audio' ||
    spec.variant === 'headroom' ||
    spec.variant === 'transient-shaping' ||
    spec.variant === 'convolution-reverb'
  ) {
    return (
      <ExtendedMixingAudioCanvas
        spec={spec}
        accent={accent}
        playing={playing}
        cycle={cycle}
        isDetail={isDetail}
      />
    );
  }

  if (spec.variant === 'hrtf') {
    const ang = progress * Math.PI * 2;
    const sx = 120 + Math.cos(ang) * 44;
    const sy = 48 + Math.sin(ang) * 28;
    const rightBias = (Math.cos(ang) + 1) / 2; // 0 left .. 1 right
    return (
      <div className={`flex w-full flex-col ${isDetail ? 'max-w-2xl gap-3' : 'h-full justify-center px-3 py-2'}`}>
        <svg viewBox="0 0 240 100" className={`w-full ${isDetail ? 'max-h-[190px]' : 'h-[116px]'}`} role="img" aria-label={spec.metric}>
          <ellipse cx="120" cy="48" rx="44" ry="28" fill="none" stroke="var(--border-strong)" strokeDasharray="3 3" />
          {/* 双耳与听者头部 */}
          <circle cx="107" cy="48" r="4" fill={accent} opacity={0.35 + (1 - rightBias) * 0.65} />
          <circle cx="133" cy="48" r="4" fill={accent} opacity={0.35 + rightBias * 0.65} />
          <circle cx="120" cy="48" r="12" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.6" />
          {/* 360° 空间旋转声源 */}
          <circle cx={sx} cy={sy} r="5.5" fill={accent} />
          <line x1={sx} y1={sy} x2="107" y2="48" stroke={accent} strokeWidth="1" opacity="0.45" />
          <line x1={sx} y1={sy} x2="133" y2="48" stroke={accent} strokeWidth="1" opacity="0.45" />
          {/* 左右耳实时强度条 */}
          <rect x="18" y={58 - (1 - rightBias) * 28} width="10" height={12 + (1 - rightBias) * 28} rx="3" fill={accent} />
          <rect x="212" y={58 - rightBias * 28} width="10" height={12 + rightBias * 28} rx="3" fill={accent} />
          <text x="23" y="84" textAnchor="middle" fontSize="7.5" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">L</text>
          <text x="217" y="84" textAnchor="middle" fontSize="7.5" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">R</text>
          <text x="120" y="94" textAnchor="middle" fontSize="7.2" fill="var(--ink-muted)">
            {isDetail ? spec.note : spec.metric}
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-2xl gap-2.5' : 'h-full justify-center px-3 py-2'}`}>
      <div className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[0_1px_0_0_var(--ring-highlight)_inset]">
        {spec.channels.map((ch, i) => {
          const culled = spec.variant === 'prioritize' && i === spec.channels.length - 1;
          const layered = spec.variant === 'adaptive' ? i <= beat : i === beat;
          const active = !culled && layered;

          return (
            <div key={ch} className="flex items-center gap-2">
              <span
                className={`${isDetail ? 'w-32 text-[11px]' : 'w-21 text-[9.5px]'} truncate font-medium ${
                  culled ? 'line-through text-[var(--ink-muted)] opacity-60' : 'text-[var(--ink-secondary)]'
                }`}
              >
                {ch}
              </span>
              <div className="flex h-4.5 flex-1 items-end gap-0.5">
                {Array.from({ length: 14 }).map((_, bi) => {
                  const decay =
                    spec.variant === 'reverb'
                      ? Math.pow(1 - bi / 15, i === 0 ? 3.2 : i === 1 ? 1.5 : 0.45) * 100
                      : spec.variant === 'variation'
                        ? 38 + ((bi * 37 + i * 23) % 58)
                        : 32 + ((bi * 29 + i * 17) % 64);
                  return (
                    <span
                      key={bi}
                      className={`ow-anim-bar flex-1 rounded-xs ${active ? '' : 'opacity-35'}`}
                      style={{
                        height: `${Math.max(16, Math.min(100, culled ? 18 : decay))}%`,
                        backgroundColor: culled
                          ? 'var(--accent-danger)'
                          : active
                            ? accent
                            : 'var(--ink-muted)',
                        animationDelay: `${bi * 75}ms`,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-center font-code text-[10px] text-[var(--ink-muted)]">
        {isDetail ? spec.note : spec.metric}
      </p>
    </div>
  );
}

/** 12. 叙事张力、转化漏斗、金字塔与结构矩阵引擎：15 种完整几何形态 */
export function NarrativeFunnelEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: NarrativeFunnelSpec }) {
  const beat = useDemoStep(playing, cycle, spec.steps.length, 1200, 0);
  const progress = useDemoProgress(playing, cycle, 3200, 0.62);
  const isDetail = mode === 'detail';

  switch (spec.variant) {
    case 'scarcity':
    case 'reciprocity':
    case 'decoy-effect':
    case 'anchoring-bias':
    case 'loss-aversion':
    case 'jtbd':
    case 'kano-model':
    case 'low-floor-high-ceiling':
    case 'time-to-value':
      return (
        <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-lg gap-2.5' : 'h-full justify-center gap-1.5 px-3 py-2'}`}>
          <ExtendedNarrativeVisual
            spec={spec}
            accent={accent}
            playing={playing}
            cycle={cycle}
            isDetail={isDetail}
          />
        </div>
      );
    case 'anaphora':
    case 'epistrophe':
    case 'chiasmus':
    case 'antimetabole':
    case 'anadiplosis':
    case 'tricolon':
    case 'hypophora':
    case 'structural-de-ai-ification':
      return (
        <ExtendedRhetoricVisual
          spec={spec}
          accent={accent}
          playing={playing}
          cycle={cycle}
          isDetail={isDetail}
        />
      );
    default:
      break;
  }

  // 1. 矩阵与内容支柱形态（修复此前漏实现的 matrix 分支）
  if (spec.shape === 'matrix') {
    const isPillars = spec.variant === 'pillars';
    const matrixPrefix =
      spec.variant === 'swipe'
        ? 'S'
        : spec.variant === 'task-analysis'
          ? 'T'
          : spec.variant === 'topic-authoring'
            ? 'M'
            : '0';
    return (
      <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-lg gap-2.5' : 'h-full justify-center gap-1.5 px-3 py-2'}`}>
        {isPillars ? (
          <div className="w-full space-y-1.5">
            <div className="h-2 w-full rounded-full" style={{ backgroundColor: accent, opacity: 0.85 }} />
            <div className="grid grid-cols-4 gap-1.5">
              {spec.steps.map((stepLabel, i) => {
                const active = i === beat;
                return (
                  <div
                    key={stepLabel}
                    className="flex h-16 items-center justify-center rounded-lg border px-1 text-center transition-all duration-300"
                    style={{
                      borderColor: active ? accent : 'var(--border-subtle)',
                      backgroundColor: active ? `color-mix(in srgb, ${accent} 16%, var(--bg-surface))` : 'var(--bg-surface)',
                    }}
                  >
                    <span className={`${isDetail ? 'text-xs' : 'text-[9.5px]'} font-medium text-[var(--ink-primary)]`}>
                      {stepLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid w-full grid-cols-2 gap-1.5">
            {spec.steps.map((stepLabel, i) => {
              const active = i === beat;
              return (
                <div
                  key={stepLabel}
                  className="flex items-center gap-1.5 rounded-lg border px-2.5 py-2 transition-all duration-300"
                  style={{
                    borderColor: active ? accent : 'var(--border-subtle)',
                    backgroundColor: active ? `color-mix(in srgb, ${accent} 15%, var(--bg-surface))` : 'var(--bg-surface)',
                  }}
                >
                  <span className="font-code text-[9.5px]" style={{ color: active ? accent : 'var(--ink-muted)' }}>
                    {matrixPrefix}{i + 1}
                  </span>
                  <span className={`${isDetail ? 'text-xs' : 'text-[10px]'} truncate font-medium text-[var(--ink-primary)]`}>
                    {stepLabel}
                  </span>
                </div>
              );
            })}
          </div>
        )}
        <span className="font-code text-[10px] text-[var(--ink-muted)]">{spec.metric}</span>
      </div>
    );
  }

  // 2. 漏斗、正金字塔（信息增量）与倒金字塔（结论先行 / 极简文档）
  if (
    spec.shape === 'funnel' ||
    spec.shape === 'pyramid' ||
    spec.variant === 'icp' ||
    spec.variant === 'lead-magnet' ||
    spec.variant === 'info-gain' ||
    spec.variant === 'inverted-pyramid' ||
    spec.variant === 'minimalism'
  ) {
    const count = spec.steps.length;
    const isUprightPyramid = spec.variant === 'info-gain';
    const orderedSteps = isUprightPyramid ? [...spec.steps].reverse() : spec.steps;

    return (
      <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-lg gap-2' : 'h-full justify-center gap-1 px-4 py-2'}`}>
        {orderedSteps.map((stepLabel, i) => {
          const widthPct = isUprightPyramid
            ? 52 + i * Math.floor(48 / Math.max(count - 1, 1))
            : 100 - i * Math.floor(44 / Math.max(count - 1, 1));
          const active = isUprightPyramid ? count - 1 - i === beat : i === beat;
          return (
            <div
              key={stepLabel}
              className="rounded-lg border py-1.5 text-center transition-all duration-300"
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

  // 3. 悬念闭环与叙事张力曲线（open-loop / curiosity / but-therefore / re-hook / ste）
  const curvePath =
    spec.shape === 'loop' || spec.variant === 'open-loop'
      ? 'M 32 52 C 74 12, 166 12, 208 52 C 166 84, 74 84, 32 52'
      : spec.variant === 're-hook'
        ? 'M 28 32 Q 72 28 112 66 L 146 24 Q 182 20 212 18'
        : spec.variant === 'but-therefore'
          ? 'M 28 70 L 88 54 L 148 36 L 212 18'
          : spec.variant === 'ste'
            ? 'M 28 46 L 212 46'
            : spec.shape === 'curve'
              ? 'M 28 66 Q 76 62 104 46 M 142 32 Q 176 20 212 20'
              : 'M 28 66 Q 76 62 104 46 M 142 32 Q 176 20 212 20';

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-2xl gap-2.5' : 'h-full justify-center px-3 py-2'}`}>
      <svg viewBox="0 0 240 94" className={`w-full ${isDetail ? 'max-h-[184px]' : 'h-[104px]'}`} role="img" aria-label={spec.metric}>
        {spec.variant === 'but-therefore' && (
          <line x1="28" y1="70" x2="212" y2="70" stroke="var(--ink-muted)" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.5" />
        )}
        {spec.variant === 'ste' && (
          <path d="M 28 46 C 58 14, 86 78, 118 22 C 148 74, 178 18, 212 46" fill="none" stroke="var(--ink-muted)" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.45" />
        )}
        {spec.variant === 'curiosity' && (
          <line x1="104" y1="46" x2="142" y2="32" stroke={accent} strokeWidth="2.2" className="ow-anim-dash" />
        )}
        <path d={curvePath} fill="none" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        {spec.steps.map((s, i) => {
          const x = 32 + (i / Math.max(spec.steps.length - 1, 1)) * 176;
          const y =
            spec.shape === 'loop' || spec.variant === 'open-loop'
              ? i % 2 === 0
                ? 50
                : 24
              : spec.variant === 're-hook'
                ? [32, 64, 26, 18][i % 4] ?? 32
                : spec.variant === 'but-therefore'
                  ? 70 - i * 17
                  : spec.variant === 'ste'
                    ? 46
                    : [64, 42, 20][i % 3] ?? 36;
          const active = i === beat;
          return (
            <g key={s}>
              <circle
                cx={x}
                cy={y}
                r={active ? 5.5 : 3.5}
                fill={active ? accent : 'var(--bg-surface)'}
                stroke={accent}
                strokeWidth="1.8"
              />
              <text
                x={x}
                y="87"
                textAnchor="middle"
                fontSize={isDetail ? '7.8' : '6.8'}
                fill={active ? 'var(--ink-primary)' : 'var(--ink-muted)'}
                fontWeight={active ? '600' : '400'}
              >
                {s.length > 6 && !isDetail ? `${s.slice(0, 5)}…` : s}
              </text>
            </g>
          );
        })}

        {/* 连续扫描指示微粒 */}
        <circle cx={32 + progress * 176} cy="12" r="2.2" fill={accent} opacity="0.65" />
      </svg>
      <span className="text-center font-code text-[10px] text-[var(--ink-muted)]">{spec.metric}</span>
    </div>
  );
}
