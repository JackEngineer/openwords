import { useId } from 'react';
import type { DemoSpec } from '@/schema/term';
import type { DemoRenderProps } from '../DemoStage';
import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';

type StoryArcSpec = Extract<DemoSpec, { engine: 'story-arc' }>;

/**
 * 17. 叙事写作与修辞手法引擎（开放组合轨道）：
 * 由 pattern + beats + turningPoint + metric 驱动故事弧线、悬念倒计时、伏笔回收与潜台词双层透视动画。
 */
export function StoryArcEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: StoryArcSpec }) {
  const uid = useId().replace(/:/g, '');
  const progress = useDemoProgress(playing, cycle, 3500, 0.54);
  const beat = useDemoStep(playing, cycle, spec.beats.length, 1100, 0);
  const pulse = pingPong(progress);
  const isDetail = mode === 'detail';
  const cls = isDetail ? 'max-h-[192px] w-full' : 'h-[110px] w-full';
  const gradId = `${uid}-story-grad`;
  const short = (s: string, max = 7) => (s.length > max && !isDetail ? `${s.slice(0, max - 1)}…` : s);

  const renderScene = () => {
    switch (spec.pattern) {
      case 'hook': {
        const jumpX = 40 + pulse * 140;
        return (
          <>
            <line x1="24" y1="54" x2="216" y2="54" stroke="var(--border-strong)" strokeWidth="1.4" />
            {spec.variant === 'in-medias-res' ? (
              <>
                <path d="M 142 54 Q 90 18 46 50" fill="none" stroke={accent} strokeWidth="1.8" strokeDasharray="4 3" />
                <circle cx={142 - pulse * 96} cy={54 - Math.sin(pulse * Math.PI) * 20} r="4.2" fill={accent} />
                <circle cx="142" cy="54" r="6" fill={accent} />
                <text x="142" y="34" textAnchor="middle" fontSize="6.8" fontWeight="700" fill={accent}>
                  {short(spec.turningPoint, 9)}
                </text>
              </>
            ) : (
              <>
                <rect x="28" y="24" width="184" height="22" rx="6" fill="var(--bg-surface)" stroke={accent} strokeWidth="1.4" />
                <rect x="30" y="26" width={Math.max(24, (jumpX - 28)).toFixed(1)} height="18" rx="5" fill={accent} opacity="0.18" />
                <circle cx={jumpX.toFixed(1)} cy="35" r="4" fill={accent} />
                <text x="120" y="38" textAnchor="middle" fontSize="7" fontWeight="600" fill="var(--ink-primary)">
                  {short(spec.turningPoint, 14)}
                </text>
              </>
            )}
            <text x="120" y="72" textAnchor="middle" fontSize="6.6" fill="var(--ink-secondary)">
              {spec.beats.map((b) => short(b, 6)).join(' → ')}
            </text>
          </>
        );
      }

      case 'tension': {
        const isClock = spec.variant === 'ticking-clock';
        const isCliff = spec.variant === 'cliffhanger';
        const cursorX = isCliff ? 30 + progress * 144 : 28 + progress * 184;
        const tensionY = 64 - (cursorX - 28) * 0.24;
        return (
          <>
            <path d="M 28 66 L 176 24" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            {isCliff ? (
              <>
                <line x1="176" y1="16" x2="176" y2="68" stroke="var(--accent-danger)" strokeWidth="1.6" strokeDasharray="3 2" />
                <text x="196" y="34" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--accent-danger)">?</text>
              </>
            ) : (
              <path d="M 176 24 L 212 32" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            )}
            <circle cx={cursorX.toFixed(1)} cy={Math.max(20, Math.min(66, tensionY)).toFixed(1)} r="4.5" fill={isClock ? 'var(--accent-danger)' : accent} />
            {isClock && (
              <text x="196" y="24" textAnchor="middle" fontSize="7.4" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--accent-danger)">
                {`00:${String(Math.max(1, Math.round(59 - progress * 58))).padStart(2, '0')}`}
              </text>
            )}
            <text x="120" y="77" textAnchor="middle" fontSize="6.6" fill="var(--ink-secondary)">
              {spec.beats.map((b) => short(b, 6)).join(' · ')}
            </text>
          </>
        );
      }

      case 'setup-payoff': {
        const isDeus = spec.variant === 'deus-ex-machina';
        const dotX = 44 + progress * 152;
        const arcY = 56 - Math.sin(progress * Math.PI) * 30;
        return (
          <>
            <line x1="26" y1="58" x2="214" y2="58" stroke="var(--border-strong)" strokeWidth="1.3" />
            {isDeus ? (
              <>
                <line x1="184" y1="14" x2="184" y2={30 + pulse * 24} stroke="var(--accent-danger)" strokeWidth="2" strokeDasharray="3 2" />
                <circle cx="184" cy={30 + pulse * 24} r="4.5" fill="var(--accent-danger)" />
                <text x="184" y="12" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="var(--accent-danger)">
                  {short(spec.turningPoint, 10)}
                </text>
              </>
            ) : (
              <>
                <path d="M 44 58 Q 120 14 196 58" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="4 3" />
                <circle cx={dotX.toFixed(1)} cy={arcY.toFixed(1)} r="4.2" fill={accent} />
                <circle cx="44" cy="58" r="5" fill="var(--bg-surface)" stroke={accent} strokeWidth="1.8" />
                <circle cx="196" cy="58" r="5.5" fill={accent} />
              </>
            )}
            <text x="46" y="72" textAnchor="middle" fontSize="6.5" fill="var(--ink-secondary)">{short(spec.beats[0] ?? 'Setup', 6)}</text>
            <text x="120" y="72" textAnchor="middle" fontSize="6.5" fill="var(--ink-muted)">{short(spec.beats[1] ?? 'Build', 6)}</text>
            <text x="194" y="72" textAnchor="middle" fontSize="6.5" fontWeight="600" fill={isDeus ? 'var(--accent-danger)' : accent}>
              {short(spec.beats[spec.beats.length - 1] ?? 'Payoff', 6)}
            </text>
          </>
        );
      }

      case 'layers': {
        const scanX = 34 + pulse * 172;
        return (
          <>
            <rect x="24" y="16" width="192" height="22" rx="6" fill="var(--bg-surface)" stroke="var(--border-strong)" />
            <text x="120" y="30" textAnchor="middle" fontSize="7" fill="var(--ink-secondary)">
              {short(spec.beats[0] ?? 'Surface', 14)}
            </text>
            <rect x="24" y="44" width="192" height="24" rx="6" fill={`color-mix(in srgb, ${accent} 16%, var(--bg-surface))`} stroke={accent} strokeWidth="1.5" />
            <text x="120" y="59" textAnchor="middle" fontSize="7.2" fontWeight="700" fill={accent}>
              {short(spec.beats[1] ?? spec.turningPoint, 14)}
            </text>
            <line x1={scanX.toFixed(1)} y1="14" x2={scanX.toFixed(1)} y2="70" stroke={accent} strokeWidth="1.8" opacity="0.7" />
          </>
        );
      }

      case 'arc':
      default: {
        const isPyramid = spec.variant === 'freytags-pyramid';
        const isKisho = spec.variant === 'kishotenketsu';
        const pathD = isPyramid
          ? 'M 26 64 L 74 44 L 120 18 L 166 44 L 214 64'
          : isKisho
            ? 'M 26 56 L 80 50 L 144 20 L 214 44'
            : 'M 26 58 Q 72 64 102 36 Q 134 14 168 42 Q 192 56 214 34';
        const count = spec.beats.length;
        return (
          <>
            <path d={`${pathD} L 214 68 L 26 68 Z`} fill={`url(#${gradId})`} />
            <path d={pathD} fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            {spec.beats.map((b, i) => {
              const x = 32 + (i / Math.max(1, count - 1)) * 176;
              const active = i === beat;
              const y = isPyramid
                ? 64 - Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 44
                : 54 - (i === Math.floor(count / 2) ? 28 : i * 6);
              return (
                <g key={b}>
                  <circle cx={x.toFixed(1)} cy={Math.max(18, Math.min(64, y)).toFixed(1)} r={active ? 4.8 : 3} fill={active ? accent : 'var(--bg-surface)'} stroke={accent} strokeWidth="1.5" />
                  <text x={x.toFixed(1)} y="77" textAnchor="middle" fontSize="6.2" fill={active ? 'var(--ink-primary)' : 'var(--ink-muted)'} fontWeight={active ? '600' : '400'}>
                    {short(b, 5)}
                  </text>
                </g>
              );
            })}
          </>
        );
      }
    }
  };

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-2xl gap-2.5' : 'h-full justify-center gap-1 px-3 py-2'}`}>
      <svg viewBox="0 0 240 94" className={cls} role="img" aria-label={spec.metric}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.24" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {renderScene()}
        <text x="120" y="88" textAnchor="middle" fontSize="6.6" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
          {spec.turningPoint}
        </text>
      </svg>
      <span className="font-code text-[9.5px] text-[var(--ink-muted)]">{spec.metric}</span>
    </div>
  );
}
