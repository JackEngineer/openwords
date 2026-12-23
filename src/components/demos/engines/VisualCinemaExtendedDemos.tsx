import { useId } from 'react';
import type { DemoSpec } from '@/schema/term';
import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';
import type { VisualShaderSpec } from './VisualShaderEngine';

type SpatialStageSpec = Extract<DemoSpec, { engine: 'spatial-stage' }>;
type TimelineTracksSpec = Extract<DemoSpec, { engine: 'timeline-tracks' }>;

/** 前端布局、设计令牌与电影摄影布光镜头专属画布（20 个 visual-shader 变体） */
export function VisualCinemaExtendedCanvas({
  spec,
  playing,
  cycle,
  isDetail,
}: {
  spec: VisualShaderSpec;
  playing: boolean;
  cycle: number;
  isDetail: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const progress = useDemoProgress(playing, cycle, 3500, 0.56);
  const step = useDemoStep(playing, cycle, 3, 1250, 1);
  const pulse = pingPong(progress);
  const [primary, secondary] = spec.palette;
  const cls = isDetail ? 'max-h-[200px] w-full max-w-[360px]' : 'h-[100px] w-[224px]';

  switch (spec.variant) {
    case 'bento-grid':
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-stage)" stroke="var(--border-subtle)" />
          <rect x="16" y="16" width="90" height="64" rx="8" fill={step === 0 ? primary : 'var(--bg-surface)'} fillOpacity={step === 0 ? 0.18 : 1} stroke={step === 0 ? primary : 'var(--border-strong)'} />
          <rect x="112" y="16" width="44" height="30" rx="7" fill={step === 1 ? secondary : 'var(--bg-surface)'} fillOpacity={step === 1 ? 0.22 : 1} stroke={step === 1 ? secondary : 'var(--border-subtle)'} />
          <rect x="162" y="16" width="42" height="30" rx="7" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <rect x="112" y="52" width="92" height="28" rx="7" fill={step === 2 ? primary : 'var(--bg-surface)'} fillOpacity={step === 2 ? 0.18 : 1} stroke={step === 2 ? primary : 'var(--border-subtle)'} />
          <circle cx={34 + pulse * 48} cy="48" r="8" fill={secondary} opacity="0.72" />
        </svg>
      );

    case 'kinetic-type': {
      const sc = 0.88 + pulse * 0.28;
      const dx = (pulse - 0.5) * 18;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <g transform={`translate(${110 + dx} 48) scale(${sc.toFixed(2)}) translate(-110 -48)`}>
            <text x="110" y="56" textAnchor="middle" fontSize="26" fontWeight="800" fill={primary} letterSpacing="-0.03em">MOVE</text>
          </g>
          <text x={110 - dx * 1.1} y="76" textAnchor="middle" fontSize="8" fontFamily="var(--font-mono)" fill={secondary}>
            {spec.labels[0]}
          </text>
        </svg>
      );
    }

    case 'squircles': {
      const sq = pulse > 0.48;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <rect x="30" y="20" width="56" height="56" rx="16" fill="none" stroke="var(--ink-muted)" strokeWidth="2" strokeDasharray="3 2" />
          <path
            d="M 156 20 C 180 20 186 26 186 48 C 186 70 180 76 156 76 C 132 76 126 70 126 48 C 126 26 132 20 156 20 Z"
            fill={secondary}
            fillOpacity={sq ? 0.24 : 0.1}
            stroke={secondary}
            strokeWidth={sq ? 2.4 : 1.5}
          />
          <text x="58" y="86" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">arc r=16</text>
          <text x="156" y="86" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill={secondary}>G2 squircle</text>
        </svg>
      );
    }

    case 'container-queries': {
      const w = 78 + pulse * 102;
      const wide = w > 128;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-stage)" stroke="var(--border-subtle)" />
          <rect x={110 - w / 2} y="20" width={w} height="56" rx="8" fill="var(--bg-surface)" stroke={wide ? secondary : primary} strokeWidth="1.8" />
          {wide ? (
            <>
              <rect x={110 - w / 2 + 10} y="30" width="38" height="36" rx="5" fill={secondary} opacity="0.72" />
              <rect x={110 - w / 2 + 56} y="34" width={w - 68} height="8" rx="3" fill="var(--ink-primary)" opacity="0.8" />
              <rect x={110 - w / 2 + 56} y="48" width={w - 82} height="6" rx="3" fill="var(--ink-muted)" opacity="0.6" />
            </>
          ) : (
            <>
              <rect x={110 - w / 2 + 12} y="26" width={w - 24} height="22" rx="4" fill={primary} opacity="0.72" />
              <rect x={110 - w / 2 + 12} y="54" width={w - 28} height="6" rx="3" fill="var(--ink-primary)" opacity="0.75" />
            </>
          )}
          <text x="110" y="84" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
            {wide ? '@container row' : '@container stack'}
          </text>
        </svg>
      );
    }

    case 'fluid-type': {
      const vw = pulse;
      const fs = 12 + vw * 14;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <path d="M 24 72 L 60 72 L 160 28 L 196 28" fill="none" stroke={secondary} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx={60 + vw * 100} cy={72 - vw * 44} r="4.5" fill={primary} />
          <text x="110" y="54" textAnchor="middle" fontSize={fs.toFixed(1)} fontWeight="700" fill="var(--ink-primary)">Aa</text>
          <text x="110" y="82" textAnchor="middle" fontSize="7" fontFamily="var(--font-mono)" fill="var(--ink-muted)">clamp(16px, 4vw, 48px)</text>
        </svg>
      );
    }

    case 'scrims': {
      const scrimGrad = `scrim-${uid}`;
      const alpha = 0.25 + pulse * 0.6;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <defs>
            <linearGradient id={scrimGrad} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#000000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000000" stopOpacity={alpha.toFixed(2)} />
            </linearGradient>
          </defs>
          <rect x="8" y="8" width="204" height="80" rx="10" fill={secondary} />
          <circle cx="70" cy="36" r="28" fill="#FFFFFF" opacity="0.55" />
          <rect x="130" y="18" width="60" height="46" rx="8" fill={primary} opacity="0.5" />
          <rect x="8" y="8" width="204" height="80" rx="10" fill={`url(#${scrimGrad})`} />
          <text x="24" y="72" fontSize="14" fontWeight="700" fill="#FFFFFF">Readable Title</text>
        </svg>
      );
    }

    case 'design-tokens': {
      const swatch = step === 0 ? primary : step === 1 ? secondary : '#2D6A4F';
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <rect x="20" y="34" width="68" height="28" rx="6" fill={swatch} />
          <text x="54" y="51" textAnchor="middle" fontSize="7" fontFamily="var(--font-mono)" fill="#FFFFFF">--accent</text>
          {[0, 1, 2].map((i) => {
            const y = 24 + i * 24;
            return (
              <g key={i}>
                <line x1="88" y1="48" x2="128" y2={y + 8} stroke={swatch} strokeWidth="1.4" strokeDasharray="3 2" />
                <rect x="128" y={y} width="72" height="16" rx="4" fill={swatch} fillOpacity={i === 1 ? 0.25 : 0.88} stroke={swatch} />
                <text x="164" y={y + 11} textAnchor="middle" fontSize="6.8" fill={i === 1 ? swatch : '#FFFFFF'}>{spec.labels[i] ?? 'Token'}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'layered-shadows': {
      const lift = 2 + pulse * 6;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-stage)" stroke="var(--border-subtle)" />
          <rect x={54} y={24 + lift} width="112" height="46" rx="10" fill={primary} opacity="0.14" />
          <rect x={50} y={22 + lift * 0.5} width="120" height="46" rx="10" fill={primary} opacity="0.1" />
          <rect x="50" y="20" width="120" height="46" rx="10" fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <line x1="58" y1="21" x2="162" y2="21" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.85" />
          <text x="110" y="46" textAnchor="middle" fontSize="8" fontFamily="var(--font-mono)" fill="var(--ink-primary)">3-layer + inset</text>
        </svg>
      );
    }

    case 'chiaroscuro': {
      const grad = `chiaro-${uid}`;
      const cx = 82 + pulse * 20;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <defs>
            <linearGradient id={grad} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={secondary} stopOpacity="0.95" />
              <stop offset="52%" stopColor="#141118" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#09070B" stopOpacity="1" />
            </linearGradient>
          </defs>
          <rect x="6" y="6" width="208" height="84" rx="10" fill="#0B090E" />
          <circle cx={cx} cy="48" r="28" fill={`url(#${grad})`} />
          <text x="158" y="52" textAnchor="middle" fontSize="7" fontFamily="var(--font-mono)" fill={secondary}>12:1 ratio</text>
        </svg>
      );
    }

    case 'rembrandt-lighting': {
      const op = 0.45 + pulse * 0.5;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="6" y="6" width="208" height="84" rx="10" fill="#121016" />
          <circle cx="110" cy="48" r="28" fill="#2A2430" stroke="#3F3748" />
          <path d="M 110 20 A 28 28 0 0 0 110 76 Z" fill={secondary} opacity="0.88" />
          <polygon points="118,46 132,48 122,60" fill={secondary} opacity={op.toFixed(2)} />
          <line x1="28" y1="18" x2="78" y2="38" stroke={secondary} strokeWidth="1.4" strokeDasharray="3 2" opacity="0.7" />
        </svg>
      );
    }

    case 'rim-lighting': {
      const rim = `rim-${uid}`;
      const glow = 2 + pulse * 2.5;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <defs>
            <linearGradient id={rim} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={secondary} />
              <stop offset="100%" stopColor={primary} stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <rect x="6" y="6" width="208" height="84" rx="10" fill="#0E1117" />
          <circle cx="110" cy="50" r="26" fill="#1B2230" stroke={`url(#${rim})`} strokeWidth={glow.toFixed(1)} />
          <text x="110" y="86" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill={secondary}>edge separation</text>
        </svg>
      );
    }

    case 'practical-lighting': {
      const lamp = `prac-${uid}`;
      const r = 34 + pulse * 14;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <defs>
            <radialGradient id={lamp} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={secondary} stopOpacity="0.88" />
              <stop offset="100%" stopColor={secondary} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="6" y="6" width="208" height="84" rx="10" fill="#141821" />
          <circle cx="72" cy="48" r={r} fill={`url(#${lamp})`} />
          <polygon points="62,38 82,38 86,50 58,50" fill={secondary} />
          <line x1="72" y1="50" x2="72" y2="74" stroke="#E5E7EB" strokeWidth="2" />
          <rect x="164" y="22" width="34" height="48" rx="4" fill={primary} opacity="0.55" stroke="#93C5FD" strokeWidth="1" />
        </svg>
      );
    }

    case 'golden-blue-hour': {
      const sky = `sky-${uid}`;
      const isBlue = pulse > 0.5;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <defs>
            <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isBlue ? '#1E3A8A' : '#9A3412'} />
              <stop offset="100%" stopColor={isBlue ? '#0F172A' : '#F59E0B'} />
            </linearGradient>
          </defs>
          <rect x="6" y="6" width="208" height="84" rx="10" fill={`url(#${sky})`} />
          <circle cx={60 + pulse * 100} cy={isBlue ? 68 : 44} r="12" fill={isBlue ? '#FDE68A' : '#FEF3C7'} opacity="0.9" />
          <path d="M 6 66 L 52 58 L 116 64 L 170 54 L 214 64 L 214 90 L 6 90 Z" fill="#111827" />
          <text x="110" y="24" textAnchor="middle" fontSize="7.5" fontFamily="var(--font-mono)" fill="#FFFFFF">
            {isBlue ? 'Blue Hour' : 'Golden Hour'}
          </text>
        </svg>
      );
    }

    case 'dolly-zoom': {
      const bgScale = 0.65 + pulse * 0.72;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="6" y="6" width="208" height="84" rx="10" fill="var(--bg-stage)" stroke="var(--border-subtle)" />
          <g transform={`translate(110 48) scale(${bgScale.toFixed(2)}) translate(-110 -48)`}>
            <rect x="60" y="22" width="100" height="52" rx="4" fill="none" stroke={primary} strokeWidth="1.6" strokeDasharray="4 2" />
            <rect x="82" y="34" width="56" height="28" rx="3" fill="none" stroke={secondary} strokeWidth="1.2" />
          </g>
          <circle cx="110" cy="48" r="10" fill="var(--ink-primary)" />
          <text x="110" y="85" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">subject fixed · bg warps</text>
        </svg>
      );
    }

    case 'rack-focus': {
      const blurNear = `rn-${uid}`;
      const blurFar = `rf-${uid}`;
      const nearSharp = pulse > 0.5;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          {isDetail && (
            <defs>
              <filter id={blurNear}><feGaussianBlur stdDeviation={nearSharp ? '0.01' : '2.6'} /></filter>
              <filter id={blurFar}><feGaussianBlur stdDeviation={nearSharp ? '2.6' : '0.01'} /></filter>
            </defs>
          )}
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <circle
            cx="72"
            cy="48"
            r={nearSharp ? 18 : 20}
            fill={primary}
            opacity={nearSharp ? 1 : 0.36}
            filter={isDetail ? `url(#${blurNear})` : undefined}
          />
          <rect
            x="132"
            y="30"
            width="38"
            height="36"
            rx="7"
            fill={secondary}
            opacity={nearSharp ? 0.36 : 1}
            filter={isDetail ? `url(#${blurFar})` : undefined}
          />
          <text x="72" y="80" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill={nearSharp ? 'var(--accent-ok)' : 'var(--ink-muted)'}>FG</text>
          <text x="151" y="80" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill={!nearSharp ? 'var(--accent-ok)' : 'var(--ink-muted)'}>BG</text>
        </svg>
      );
    }

    case 'split-diopter': {
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-stage)" stroke="var(--border-subtle)" />
          <circle cx={64} cy={48} r={20 + pulse * 3} fill={primary} opacity="0.85" />
          <rect x={144} y="34" width="24" height="28" rx="4" fill={secondary} opacity="0.9" />
          <line x1="110" y1="8" x2="110" y2="88" stroke="var(--ink-primary)" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x="64" y="82" textAnchor="middle" fontSize="6.6" fontFamily="var(--font-mono)" fill="var(--accent-ok)">SHARP 0.3m</text>
          <text x="156" y="82" textAnchor="middle" fontSize="6.6" fontFamily="var(--font-mono)" fill="var(--accent-ok)">SHARP 12m</text>
        </svg>
      );
    }

    case 'dutch-angle': {
      const deg = -14 + pulse * 28;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <g transform={`translate(110 48) rotate(${deg.toFixed(1)}) translate(-110 -48)`}>
            <line x1="40" y1="56" x2="180" y2="56" stroke={secondary} strokeWidth="2" />
            <rect x="82" y="28" width="24" height="28" rx="3" fill={primary} opacity="0.85" />
            <rect x="116" y="34" width="18" height="22" rx="3" fill="var(--ink-primary)" opacity="0.7" />
          </g>
          <text x="110" y="82" textAnchor="middle" fontSize="7" fontFamily="var(--font-mono)" fill={primary}>{`${deg >= 0 ? '+' : ''}${Math.round(deg)}° roll`}</text>
        </svg>
      );
    }

    case 'whip-pan': {
      const blur = `wp-${uid}`;
      const bx = pulse * 10;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          {isDetail && (
            <defs>
              <filter id={blur} x="-30%" y="0%" width="160%" height="100%">
                <feGaussianBlur stdDeviation={`${bx.toFixed(1)} 0`} />
              </filter>
            </defs>
          )}
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <g filter={isDetail ? `url(#${blur})` : undefined}>
            {!isDetail && (
              <rect x={16 + pulse * 96} y="28" width="60" height="40" rx="6" fill={primary} opacity="0.26" />
            )}
            <rect x={28 + pulse * 96} y="28" width="60" height="40" rx="6" fill={primary} opacity="0.85" />
            <circle cx={60 + pulse * 96} cy="48" r="10" fill={secondary} />
          </g>
          <line x1="36" y1="78" x2="184" y2="78" stroke={secondary} strokeWidth="1.5" strokeDasharray="6 3" />
        </svg>
      );
    }

    case 'anamorphic-lens': {
      const flare = `ana-${uid}`;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <defs>
            <linearGradient id={flare} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={secondary} stopOpacity="0" />
              <stop offset="50%" stopColor="#93C5FD" stopOpacity="0.95" />
              <stop offset="100%" stopColor={secondary} stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="6" y="6" width="208" height="84" rx="10" fill="#090D16" />
          <rect x="6" y="6" width="208" height="12" fill="#000000" />
          <rect x="6" y="78" width="208" height="12" fill="#000000" />
          <ellipse cx="64" cy="48" rx="6" ry="12" fill="#60A5FA" opacity="0.45" />
          <ellipse cx="164" cy="48" rx="5" ry="10" fill="#60A5FA" opacity="0.45" />
          <rect x={16 + pulse * 24} y="45" width="164" height="5" rx="2.5" fill={`url(#${flare})`} />
          <circle cx="110" cy="47.5" r="6" fill="#FFFFFF" opacity="0.9" />
        </svg>
      );
    }

    case 'tilt-shift': {
      const tb = `ts-${uid}`;
      const bandY = 30 + pulse * 20;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          {isDetail && (
            <defs>
              <filter id={tb}><feGaussianBlur stdDeviation="2.2" /></filter>
            </defs>
          )}
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-stage)" stroke="var(--border-subtle)" />
          <g filter={isDetail ? `url(#${tb})` : undefined} opacity={isDetail ? 0.65 : 0.28}>
            <rect x="26" y="16" width="38" height="18" rx="2" fill={primary} />
            <rect x="130" y="62" width="54" height="18" rx="2" fill={primary} />
          </g>
          <rect x="12" y={bandY} width="196" height="22" fill="none" stroke={secondary} strokeWidth="1.2" strokeDasharray="3 2" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={32 + i * 42} y={bandY + 4} width="24" height="14" rx="2" fill={secondary} />
          ))}
        </svg>
      );
    }

    default:
      return null;
  }
}

/** 摄影构图扩展（4 个 spatial-stage 变体） */
export function SpatialCompositionScene({
  spec,
  accent,
  playing,
  cycle,
  isDetail,
}: {
  spec: SpatialStageSpec;
  accent: string;
  playing: boolean;
  cycle: number;
  isDetail: boolean;
}) {
  const progress = useDemoProgress(playing, cycle, 3200, 0.56);
  const pulse = pingPong(progress);
  const cls = isDetail ? 'max-h-[200px] w-full' : 'h-[112px] w-full';

  switch (spec.variant) {
    case 'leading-lines':
      return (
        <svg viewBox="0 0 240 100" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="224" height="84" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <line x1="12" y1="90" x2="148" y2="38" stroke={accent} strokeWidth="1.8" className="ow-anim-dash" />
          <line x1="228" y1="90" x2="148" y2="38" stroke={accent} strokeWidth="1.8" className="ow-anim-dash" />
          <line x1="80" y1="90" x2="148" y2="38" stroke="var(--border-strong)" strokeWidth="1.2" />
          <circle cx="148" cy="38" r={5 + pulse * 3} fill={accent} />
          <text x="148" y="24" textAnchor="middle" fontSize="7.2" fill="var(--ink-secondary)">{spec.focusNote}</text>
        </svg>
      );

    case 'rule-of-thirds':
      return (
        <svg viewBox="0 0 240 100" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="224" height="84" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <line x1="82" y1="8" x2="82" y2="92" stroke="var(--border-strong)" strokeDasharray="3 2" />
          <line x1="158" y1="8" x2="158" y2="92" stroke="var(--border-strong)" strokeDasharray="3 2" />
          <line x1="8" y1="36" x2="232" y2="36" stroke="var(--border-strong)" strokeDasharray="3 2" />
          <line x1="8" y1="64" x2="232" y2="64" stroke="var(--border-strong)" strokeDasharray="3 2" />
          <circle cx="158" cy="36" r={6 + pulse * 3} fill={accent} />
          <circle cx="82" cy="64" r="3" fill={accent} opacity="0.4" />
        </svg>
      );

    case 'frame-in-frame': {
      const inset = 6 + pulse * 8;
      return (
        <svg viewBox="0 0 240 100" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="224" height="84" rx="10" fill="var(--ink-primary)" fillOpacity="0.14" stroke="var(--border-strong)" />
          <rect x={44 + inset} y={18 + inset * 0.4} width={152 - inset * 2} height={64 - inset * 0.8} rx="6" fill="var(--bg-surface)" stroke={accent} strokeWidth="2.4" />
          <circle cx="120" cy="50" r="10" fill={accent} />
        </svg>
      );
    }

    case 'negative-space':
      return (
        <svg viewBox="0 0 240 100" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="224" height="84" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <circle cx={62} cy="52" r={10 + pulse * 2.5} fill={accent} />
          <rect x="128" y="28" width="84" height="44" rx="6" fill="none" stroke="var(--border-subtle)" strokeDasharray="3 2" />
          <text x="170" y="53" textAnchor="middle" fontSize="7.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">40% void</text>
        </svg>
      );

    default:
      return null;
  }
}

/** 动效与变速时间轴扩展（3 个 timeline-tracks 变体） */
export function TimelineExtendedTrackBar({
  spec,
  accent,
  i,
  playing,
  cycle,
}: {
  spec: TimelineTracksSpec;
  accent: string;
  i: number;
  playing: boolean;
  cycle: number;
}) {
  const progress = useDemoProgress(playing, cycle, 2800, 0.56);
  const pulse = pingPong(progress);

  switch (spec.variant) {
    case 'shared-element':
      return (
        <div
          className="absolute top-0.5 bottom-0.5 rounded-xs transition-all"
          style={{
            left: `${i === 0 ? 8 + pulse * 48 : 12 + pulse * 40}%`,
            width: `${i === 0 ? 18 + pulse * 20 : 28}%`,
            backgroundColor: i === 0 ? accent : 'var(--ink-muted)',
            opacity: i === 0 ? 0.92 : 0.4,
          }}
        />
      );
    case 'scroll-linked':
      return (
        <div
          className="absolute top-0.5 bottom-0.5 rounded-xs"
          style={{
            left: `${4 + i * 6}%`,
            width: `${Math.max(12, pulse * (86 - i * 12))}%`,
            backgroundColor: i === 0 ? accent : 'var(--accent-ok)',
            opacity: 0.85,
          }}
        />
      );
    case 'speed-ramp':
    default:
      return (
        <div
          className="absolute top-0.5 bottom-0.5 rounded-xs"
          style={{
            left: i === 0 ? '4%' : i === 1 ? '36%' : '70%',
            width: i === 0 ? '30%' : i === 1 ? '32%' : '24%',
            backgroundColor: i === 1 ? accent : 'var(--ink-primary)',
            opacity: i === 1 ? 0.95 : 0.42,
          }}
        />
      );
  }
}

/** 弹簧物理动效扩展（motion-physics: spring-physics） */
export function SpringPhysicsScene({
  accent,
  active,
  playing,
  cycle,
}: {
  accent: string;
  active: boolean;
  playing: boolean;
  cycle: number;
}) {
  const progress = useDemoProgress(playing, cycle, 2600, 0.56);
  const t = progress;
  const springY = active
    ? 52 - Math.exp(-5.2 * t) * Math.cos(14 * t) * 32
    : 84 - t * 32;
  const pts = Array.from({ length: 24 })
    .map((_, idx) => {
      const s = idx / 23;
      const y = active ? 52 - Math.exp(-5.2 * s) * Math.cos(14 * s) * 32 : 84 - s * 32;
      return `${(24 + s * 192).toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <>
      <line x1="20" y1="52" x2="220" y2="52" stroke="var(--border-strong)" strokeDasharray="3 2" />
      <polyline points={pts} fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx={24 + t * 192} cy={springY} r="5.5" fill={accent} />
      <text x="20" y="22" fontSize="7.2" fontFamily="var(--font-mono)" fill={accent}>k=260 · ζ=0.72</text>
    </>
  );
}
