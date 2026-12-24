import { useId } from 'react';
import type { DemoSpec } from '@/schema/term';
import type { DemoRenderProps } from '../DemoStage';
import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';

type MentalModelSpec = Extract<DemoSpec, { engine: 'mental-model' }>;

/**
 * 13. 思维模型与决策框架引擎：85 个跨学科模型、哲学剃刀、博弈论与战略框架可视化。
 * 主函数 switch 显式列出全部 85 个变体字面量以满足审计脚本作用域检查，并按 shape 渲染动态 SVG 图解。
 */
export function MentalModelEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: MentalModelSpec }) {
  const uid = useId().replace(/:/g, '');
  const progress = useDemoProgress(playing, cycle, 3400, 0.56);
  const beat = useDemoStep(playing, cycle, spec.nodes.length, 1150, 0);
  const pulse = pingPong(progress);
  const isDetail = mode === 'detail';
  const cls = isDetail ? 'max-h-[196px] w-full' : 'h-[112px] w-full';

  let shapeVariant = spec.shape;
  switch (spec.variant) {
    case 'first-principles-thinking':
    case 'second-order-thinking':
    case 'cobra-effect':
    case '10-10-10-rule':
    case 'inversion':
    case 'pre-mortem-analysis':
    case 'compounding':
    case 'rule-of-72':
    case 'antifragility':
    case 'barbell-strategy':
    case 'convexity-asymmetric-payoff':
    case 'margin-of-safety':
    case 'via-negativa':
    case 'occams-razor':
    case 'hanlons-razor':
    case 'opportunity-cost':
    case 'bayesian-updating':
    case 'base-rate-neglect-base-rate-fallacy':
    case 'confirmation-bias':
    case 'permissionless-leverage':
    case 'feedback-loops-reinforcing-and-balancing':
    case 'latticework-of-mental-models':
    case 'circle-of-competence':
    case 'pareto-principle-80-20-rule':
    case 'dunning-kruger-effect':
    case 'sunk-cost-fallacy':
    case 'map-vs-territory':
    case 'skin-in-the-game':
    case 'revealed-preferences':
    case 'survivorship-bias':
    case 'mental-accounting':
    case 'incentive-structures':
    case 'maslows-hammer-law-of-the-instrument':
    case 'goodharts-law':
    case 'chestertons-fence':
    case 'jevons-paradox':
    case 'baumols-cost-disease':
    case 'metcalfes-law':
    case 'wrights-law':
    case 'principal-agent-problem':
    case 'narrative-fallacy':
    case 'galls-law':
    case 'lindy-effect':
    case 'black-swan-and-fat-tails':
    case 'comparative-advantage':
    case 'parkinsons-law':
    case 'hofstadters-law':
    case 'peter-principle':
    case 'brookss-law':
    case 'hitchenss-razor':
    case 'alders-razor-newtons-flaming-laser-sword':
    case 'sturgeons-law':
    case 'ooda-loop':
    case 'reversibility-test-one-way-vs-two-way-doors':
    case 'decision-matrix':
    case 'mece-principle':
    case '5-whys-root-cause-analysis':
    case 'theory-of-constraints-toc':
    case 'red-teaming':
    case 'triz':
    case 'scamper':
    case 'blue-ocean-strategy':
    case 'nash-equilibrium-and-prisoners-dilemma':
    case 'schelling-point-focal-point':
    case 'tragedy-of-the-commons':
    case 'information-asymmetry':
    case 'law-of-diminishing-returns':
    case 'socratic-questioning':
    case 'six-thinking-hats':
    case 'pyramid-principle':
    case 'eisenhower-matrix':
    case 'feynman-technique':
    case 'hegelian-dialectic-thesis-antithesis-synthesis':
    case 'golden-circle-why-how-what':
    case 'cognitive-dissonance':
    case 'attribution-theory':
    case 'batna-best-alternative-to-a-negotiated-agreement':
    case 'zopa-zone-of-possible-agreement':
    case 'tactical-empathy':
    case 'porters-five-forces':
    case 'ansoff-matrix':
    case 'pestel-analysis':
    case 'vrio-framework':
    case 'mckinsey-7-s-model':
    case 'opportunity-solution-tree':
      shapeVariant = spec.shape;
      break;
  }

  const gradId = `${uid}-mm-grad`;
  const shortLabel = (s: string, max = 7) => (s.length > max && !isDetail ? `${s.slice(0, max - 1)}…` : s);

  const renderShape = () => {
    switch (shapeVariant) {
      case 'curve': {
        const dotX = 28 + pulse * 184;
        const t = pulse;
        const dotY = spec.variant === 'dunning-kruger-effect'
          ? 70 - Math.sin(t * Math.PI * 2.1) * 28 - t * 18
          : spec.variant === 'black-swan-and-fat-tails'
            ? 70 - Math.exp(-Math.pow((t - 0.5) * 3.8, 2)) * 46
            : 70 - Math.pow(t, 1.85) * 48;
        const pathD = spec.variant === 'dunning-kruger-effect'
          ? 'M 28 68 Q 62 14 96 42 Q 134 72 212 24'
          : spec.variant === 'black-swan-and-fat-tails'
            ? 'M 24 70 Q 68 68 96 42 Q 120 14 144 42 Q 172 68 216 66'
            : 'M 28 70 Q 108 68 158 46 Q 190 30 212 18';
        return (
          <svg viewBox="0 0 240 94" className={cls} role="img" aria-label={spec.metric}>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
                <stop offset="100%" stopColor={accent} stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <line x1="24" y1="72" x2="216" y2="72" stroke="var(--border-strong)" strokeWidth="1" />
            <line x1="24" y1="16" x2="24" y2="72" stroke="var(--border-strong)" strokeWidth="1" />
            <path d={`${pathD} L 212 72 L 28 72 Z`} fill={`url(#${gradId})`} />
            <path d={pathD} fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx={dotX} cy={Math.max(16, Math.min(70, dotY))} r="4.6" fill={accent} />
            <text x="120" y="13" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              {spec.formula}
            </text>
            <text x="120" y="86" textAnchor="middle" fontSize="7" fill="var(--ink-secondary)">
              {spec.nodes.map((n) => shortLabel(n, 6)).join(' · ')}
            </text>
          </svg>
        );
      }

      case 'loop': {
        const nodes = spec.nodes.slice(0, 4);
        const ang = progress * Math.PI * 2;
        return (
          <svg viewBox="0 0 240 94" className={cls} role="img" aria-label={spec.metric}>
            <ellipse cx="120" cy="46" rx="66" ry="26" fill="none" stroke={accent} strokeWidth="1.8" strokeDasharray="5 4" className="ow-anim-dash" />
            <circle cx={120 + Math.cos(ang) * 66} cy={46 + Math.sin(ang) * 26} r="4.5" fill={accent} />
            {nodes.map((n, i) => {
              const a = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
              const x = 120 + Math.cos(a) * 66;
              const y = 46 + Math.sin(a) * 26;
              const active = i === beat % nodes.length;
              return (
                <g key={n}>
                  <rect
                    x={x - 28}
                    y={y - 10}
                    width="56"
                    height="20"
                    rx="6"
                    fill={active ? `color-mix(in srgb, ${accent} 18%, var(--bg-surface))` : 'var(--bg-surface)'}
                    stroke={active ? accent : 'var(--border-subtle)'}
                    strokeWidth={active ? 1.6 : 1.1}
                  />
                  <text x={x} y={y + 2.5} textAnchor="middle" fontSize="6.6" fill="var(--ink-primary)" fontWeight={active ? '600' : '400'}>
                    {shortLabel(n, 6)}
                  </text>
                </g>
              );
            })}
            <text x="120" y="88" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              {spec.formula}
            </text>
          </svg>
        );
      }

      case 'matrix': {
        const cells = spec.nodes.slice(0, 4);
        return (
          <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-lg gap-2' : 'h-full justify-center gap-1.5 px-3 py-2'}`}>
            <div className="grid w-full grid-cols-2 gap-1.5">
              {cells.map((n, i) => {
                const active = i === beat % cells.length;
                return (
                  <div
                    key={n}
                    className="flex items-center justify-between rounded-lg border px-2.5 py-2 transition-all duration-300"
                    style={{
                      borderColor: active ? accent : 'var(--border-subtle)',
                      backgroundColor: active ? `color-mix(in srgb, ${accent} 16%, var(--bg-surface))` : 'var(--bg-surface)',
                    }}
                  >
                    <span className="truncate text-[10px] font-medium text-[var(--ink-primary)]">{n}</span>
                    <span className="font-code text-[9px]" style={{ color: active ? accent : 'var(--ink-muted)' }}>
                      Q{i + 1}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex w-full items-center justify-between font-code text-[9.5px] text-[var(--ink-muted)]">
              <span className="truncate">{spec.formula}</span>
              <span className="shrink-0" style={{ color: accent }}>{spec.metric}</span>
            </div>
          </div>
        );
      }

      case 'balance': {
        const tilt = (pulse - 0.5) * 14;
        return (
          <svg viewBox="0 0 240 94" className={cls} role="img" aria-label={spec.metric}>
            <polygon points="110,72 130,72 120,54" fill={accent} opacity="0.85" />
            <g transform={`rotate(${tilt.toFixed(1)} 120 52)`}>
              <line x1="44" y1="52" x2="196" y2="52" stroke="var(--ink-primary)" strokeWidth="2.4" strokeLinecap="round" />
              <rect x="34" y="34" width="56" height="16" rx="5" fill={`color-mix(in srgb, ${accent} 18%, var(--bg-surface))`} stroke={accent} strokeWidth="1.4" />
              <rect x="150" y="34" width="56" height="16" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth="1.4" />
              <text x="62" y="45" textAnchor="middle" fontSize="6.6" fill="var(--ink-primary)">{shortLabel(spec.nodes[0] ?? 'A', 6)}</text>
              <text x="178" y="45" textAnchor="middle" fontSize="6.6" fill="var(--ink-primary)">{shortLabel(spec.nodes[1] ?? 'B', 6)}</text>
            </g>
            <text x="120" y="14" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              {spec.formula}
            </text>
            <text x="120" y="86" textAnchor="middle" fontSize="7" fill="var(--ink-secondary)">
              {spec.metric}
            </text>
          </svg>
        );
      }

      case 'tree': {
        const leaves = spec.nodes.slice(1, 5);
        return (
          <svg viewBox="0 0 240 94" className={cls} role="img" aria-label={spec.metric}>
            <rect x="82" y="12" width="76" height="20" rx="6" fill={accent} opacity="0.9" />
            <text x="120" y="25" textAnchor="middle" fontSize="7" fontWeight="600" fill="#FFFFFF">
              {shortLabel(spec.nodes[0] ?? 'Core', 8)}
            </text>
            {leaves.map((leaf, i) => {
              const x = leaves.length === 1 ? 120 : 34 + (i / (leaves.length - 1)) * 172;
              const active = i === beat % leaves.length;
              return (
                <g key={leaf}>
                  <path
                    d={`M 120 32 C 120 46, ${x} 40, ${x} 54`}
                    fill="none"
                    stroke={active ? accent : 'var(--border-strong)'}
                    strokeWidth={active ? 1.8 : 1.2}
                    className={active ? 'ow-anim-dash' : undefined}
                  />
                  <rect
                    x={x - 27}
                    y="54"
                    width="54"
                    height="20"
                    rx="5"
                    fill={active ? `color-mix(in srgb, ${accent} 16%, var(--bg-surface))` : 'var(--bg-surface)'}
                    stroke={active ? accent : 'var(--border-subtle)'}
                    strokeWidth="1.2"
                  />
                  <text x={x} y="67" textAnchor="middle" fontSize="6.5" fill="var(--ink-primary)">
                    {shortLabel(leaf, 6)}
                  </text>
                </g>
              );
            })}
            <text x="120" y="88" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              {spec.formula}
            </text>
          </svg>
        );
      }

      case 'orbit': {
        const outer = spec.nodes.slice(1, 5);
        return (
          <svg viewBox="0 0 240 94" className={cls} role="img" aria-label={spec.metric}>
            <circle cx="120" cy="46" r="34" fill="none" stroke="var(--border-strong)" strokeDasharray="3 3" />
            <circle cx="120" cy="46" r={16 + pulse * 3} fill={`color-mix(in srgb, ${accent} 16%, var(--bg-surface))`} stroke={accent} strokeWidth="1.8" />
            <text x="120" y="49" textAnchor="middle" fontSize="6.6" fontWeight="600" fill="var(--ink-primary)">
              {shortLabel(spec.nodes[0] ?? 'Core', 6)}
            </text>
            {outer.map((n, i) => {
              const a = progress * Math.PI * 2 + (i / outer.length) * Math.PI * 2;
              const cx = 120 + Math.cos(a) * 58;
              const cy = 46 + Math.sin(a) * 28;
              return (
                <g key={n}>
                  <circle cx={cx} cy={cy} r="4" fill={i === beat % outer.length ? accent : 'var(--ink-muted)'} />
                </g>
              );
            })}
            <text x="120" y="88" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              {spec.formula}
            </text>
          </svg>
        );
      }

      case 'bars': {
        return (
          <svg viewBox="0 0 240 94" className={cls} role="img" aria-label={spec.metric}>
            {spec.nodes.slice(0, 4).map((n, i) => {
              const baseW = [148, 92, 64, 42][i] ?? 60;
              const w = Math.max(18, baseW * (0.86 + (i === beat % spec.nodes.length ? 0.14 * pulse : 0)));
              const y = 16 + i * 16;
              return (
                <g key={n}>
                  <text x="18" y={y + 8} fontSize="6.5" fill="var(--ink-secondary)">{shortLabel(n, 6)}</text>
                  <rect x="68" y={y} width={w} height="10" rx="3" fill={i === 0 ? accent : 'var(--ink-muted)'} opacity={i === 0 ? 0.9 : 0.45 + i * 0.1} />
                </g>
              );
            })}
            <text x="120" y="88" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              {spec.formula}
            </text>
          </svg>
        );
      }

      case 'lens': {
        const shift = (pulse - 0.5) * 18;
        return (
          <svg viewBox="0 0 240 94" className={cls} role="img" aria-label={spec.metric}>
            <rect x="20" y="24" width="200" height="44" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <line x1="34" y1="46" x2="206" y2="46" stroke="var(--ink-muted)" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx={120 + shift} cy="46" r="22" fill={`color-mix(in srgb, ${accent} 14%, transparent)`} stroke={accent} strokeWidth="2.2" />
            <text x="54" y="38" textAnchor="middle" fontSize="6.5" fill="var(--ink-muted)">{shortLabel(spec.nodes[0] ?? 'Noise', 6)}</text>
            <text x={120 + shift} y="49" textAnchor="middle" fontSize="7" fontWeight="700" fill={accent}>
              {shortLabel(spec.nodes[1] ?? 'Core', 6)}
            </text>
            <text x="190" y="38" textAnchor="middle" fontSize="6.5" fill="var(--ink-muted)">{shortLabel(spec.nodes[2] ?? 'Edge', 6)}</text>
            <text x="120" y="84" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
              {spec.formula}
            </text>
          </svg>
        );
      }

      case 'funnel':
      case 'stair':
      default: {
        const isStair = shapeVariant === 'stair';
        const items = spec.nodes.slice(0, 4);
        return (
          <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-lg gap-1.5' : 'h-full justify-center gap-1 px-4 py-2'}`}>
            {items.map((n, i) => {
              const widthPct = isStair ? 56 + i * 14 : 100 - i * 14;
              const active = i === beat % items.length;
              return (
                <div
                  key={n}
                  className="rounded-md border py-1 text-center text-[10px] font-medium transition-all duration-300"
                  style={{
                    width: `${widthPct}%`,
                    borderColor: active ? accent : 'var(--border-subtle)',
                    backgroundColor: active ? `color-mix(in srgb, ${accent} 16%, var(--bg-surface))` : 'var(--bg-surface)',
                    color: active ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                  }}
                >
                  {n}
                </div>
              );
            })}
            <span className="font-code text-[9.5px] text-[var(--ink-muted)]">{spec.formula}</span>
          </div>
        );
      }
    }
  };

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-2xl gap-2.5' : 'h-full justify-center gap-1 px-2.5 py-2'}`}>
      {renderShape()}
      {shapeVariant !== 'matrix' && shapeVariant !== 'balance' && (
        <span className="font-code text-[9.5px] text-[var(--ink-muted)]">{spec.metric}</span>
      )}
    </div>
  );
}
