import { useId } from 'react';
import type { DemoSpec } from '@/schema/term';
import type { DemoRenderProps } from '../DemoStage';
import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';
import { TypographyColorCanvas } from './TypographyAndColorDemos';
import { VisualCinemaExtendedCanvas } from './VisualCinemaExtendedDemos';
import { ExtendedDataVizCanvas } from './ExtendedDomainVisuals';

export type VisualShaderSpec = Extract<DemoSpec, { engine: 'visual-shader' }>;

/** 5. 视觉风格与光学着色器引擎：56 种独立光学、材质、排版、色彩与摄影动态画布 */
export function VisualShaderEngine({
  spec,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: VisualShaderSpec }) {
  const uid = useId().replace(/:/g, '');
  const step = useDemoStep(playing, cycle, 3, 1450, 1);
  const progress = useDemoProgress(playing, cycle, 3600, 0.58);
  const pulse = pingPong(progress);
  const [primary, secondary] = spec.palette;
  const isDetail = mode === 'detail';

  const renderCanvas = () => {
    switch (spec.variant) {
      case 'mask-reveal':
        return (
          <div className="flex flex-col items-center gap-1.5 px-4">
            {spec.labels.map((lbl, idx) => (
              <div
                key={lbl}
                className="overflow-hidden border-b border-[var(--border-strong)]/60 px-3 pb-0.5"
              >
                <div
                  className="ow-anim-mask font-editorial text-lg font-semibold text-[var(--ink-primary)]"
                  style={{ animationDelay: `${idx * 190}ms` }}
                >
                  {lbl}
                </div>
              </div>
            ))}
          </div>
        );

      case 'stagger':
        return (
          <div className="grid w-full max-w-[268px] grid-cols-4 gap-2 px-3">
            {spec.labels.map((lbl, i) => (
              <div
                key={lbl}
                className="ow-anim-stagger rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-3.5 text-center text-[10px] font-medium text-[var(--ink-secondary)] shadow-2xs"
                style={{
                  animationDelay: `${i * 95}ms`,
                  borderTopColor: secondary,
                  borderTopWidth: 2,
                }}
              >
                {lbl}
              </div>
            ))}
          </div>
        );

      case 'chromatic': {
        const shift = 1.4 + pulse * 2.4;
        return (
          <div className="relative flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-7 py-4 font-editorial text-3xl font-bold tracking-tight select-none">
            <span
              className="pointer-events-none absolute"
              style={{
                color: primary,
                transform: `translate(${-shift}px, ${-shift * 0.25}px)`,
                opacity: 0.72,
              }}
            >
              OPTIC
            </span>
            <span
              className="pointer-events-none absolute"
              style={{
                color: secondary,
                transform: `translate(${shift}px, ${shift * 0.25}px)`,
                opacity: 0.72,
              }}
            >
              OPTIC
            </span>
            <span className="relative text-[var(--ink-primary)]">OPTIC</span>
          </div>
        );
      }

      case 'anisotropic': {
        const blurX = Math.round((1.5 + pulse * 9) * 2) / 2;
        const filterId = `aniso-${uid}`;
        return (
          <svg viewBox="0 0 220 96" className="h-[98px] w-[220px]" aria-hidden="true">
            {isDetail && (
              <defs>
                <filter id={filterId} x="-30%" y="-20%" width="160%" height="140%">
                  <feGaussianBlur stdDeviation={`${blurX.toFixed(1)} 0`} />
                </filter>
              </defs>
            )}
            <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            {/* 水平定向拉丝模糊流光 vs 垂直锐利基准线 */}
            <g filter={isDetail ? `url(#${filterId})` : undefined}>
              <rect x={44 + pulse * 36} y="34" width="96" height="12" rx="6" fill={secondary} opacity={isDetail ? 0.88 : 0.45} />
              <circle cx={72 + pulse * 66} cy="58" r="10" fill={primary} opacity={isDetail ? 0.75 : 0.55} />
            </g>
            <line x1="110" y1="18" x2="110" y2="78" stroke="var(--ink-primary)" strokeWidth="1.5" />
            <text x="52" y="25" fontSize="7.5" fill="var(--ink-secondary)">{spec.labels[0]}</text>
            <text x="168" y="25" textAnchor="end" fontSize="7.5" fill="var(--ink-secondary)">{spec.labels[1]}</text>
          </svg>
        );
      }

      case 'displace': {
        const filterId = `disp-${uid}`;
        const scale = Math.round((3 + pulse * 9) * 2) / 2;
        return (
          <svg viewBox="0 0 220 96" className="h-[98px] w-[220px]" aria-hidden="true">
            {isDetail && (
              <defs>
                <filter id={filterId} x="-15%" y="-20%" width="130%" height="140%">
                  <feTurbulence type="turbulence" baseFrequency="0.035 0.08" numOctaves="2" seed="3" result="noise" />
                  <feDisplacementMap in="SourceGraphic" in2="noise" scale={scale} xChannelSelector="R" yChannelSelector="G" />
                </filter>
              </defs>
            )}
            <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <text
              x="110"
              y={isDetail ? 56 : 56 + (pulse - 0.5) * 4}
              textAnchor="middle"
              fontSize="24"
              fontWeight="700"
              fontFamily="var(--font-serif)"
              fill="var(--ink-primary)"
              filter={isDetail ? `url(#${filterId})` : undefined}
            >
              RIPPLE
            </text>
            <line x1="28" y1="70" x2="192" y2="70" stroke={secondary} strokeWidth="1.4" opacity="0.65" />
          </svg>
        );
      }

      case 'volumetric': {
        const rayGrad = `vol-${uid}`;
        return (
          <svg viewBox="0 0 220 96" className="h-[98px] w-[220px]" aria-hidden="true">
            <defs>
              <linearGradient id={rayGrad} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={secondary} stopOpacity="0.52" />
                <stop offset="100%" stopColor={secondary} stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="212" height="88" rx="10" fill={primary} />
            <polygon points={`${82 - pulse * 6},4 ${138 + pulse * 6},4 186,92 34,92`} fill={`url(#${rayGrad})`} />
            <circle cx={96 + pulse * 14} cy="42" r="2" fill={secondary} opacity="0.75" />
            <circle cx={128 - pulse * 12} cy="60" r="1.8" fill={secondary} opacity="0.6" />
            <circle cx="110" cy="30" r="2.2" fill="#FFFFFF" opacity="0.8" />
          </svg>
        );
      }

      case 'godrays': {
        const beamGrad = `god-${uid}`;
        const sway = pulse * 10;
        return (
          <svg viewBox="0 0 220 96" className="h-[98px] w-[220px]" aria-hidden="true">
            <defs>
              <linearGradient id={beamGrad} x1="0" y1="0" x2="0.4" y2="1">
                <stop offset="0%" stopColor={secondary} stopOpacity="0.48" />
                <stop offset="100%" stopColor={secondary} stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="212" height="88" rx="10" fill={primary} />
            {/* 遮挡云隙与多束穿透光柱 */}
            <polygon points={`38,4 64,4 ${118 + sway},92 ${78 + sway},92`} fill={`url(#${beamGrad})`} />
            <polygon points={`82,4 106,4 ${166 + sway},92 ${130 + sway},92`} fill={`url(#${beamGrad})`} />
            <polygon points={`122,4 140,4 ${202 + sway},92 ${176 + sway},92`} fill={`url(#${beamGrad})`} />
            <rect x="24" y="4" width="172" height="7" rx="3" fill="#000000" opacity="0.4" />
          </svg>
        );
      }

      case 'editorial':
        return (
          <svg viewBox="0 0 220 96" className="h-[98px] w-[220px]" aria-hidden="true">
            <rect x="12" y="8" width="196" height="80" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            {/* 杂志报头细线 + 巨幅衬线标题 + 双栏网格 */}
            <line x1="26" y1="20" x2="194" y2="20" stroke={secondary} strokeWidth="1.5" />
            <text x="26" y="42" fontSize="17" fontWeight="700" fontFamily="var(--font-serif)" fill="var(--ink-primary)">
              Issue No.09
            </text>
            <line x1="26" y1="50" x2="194" y2="50" stroke="var(--border-strong)" strokeWidth="0.8" />
            <line x1="110" y1="54" x2="110" y2="80" stroke="var(--border-subtle)" strokeWidth="0.8" />
            {[58, 65, 72].map((y, i) => (
              <g key={y}>
                <rect x="26" y={y} width={i === 2 ? 54 : 74} height="3" rx="1.5" fill={step === 1 ? 'var(--ink-primary)' : 'var(--ink-muted)'} opacity="0.55" />
                <rect x="118" y={y} width={i === 2 ? 48 : 72} height="3" rx="1.5" fill="var(--ink-muted)" opacity="0.4" />
              </g>
            ))}
          </svg>
        );

      case 'bauhaus': {
        const offset = pulse * 6;
        return (
          <svg viewBox="0 0 200 96" className="h-[96px] w-[200px]" aria-hidden="true">
            <line x1="20" y1="78" x2="180" y2="78" stroke="var(--ink-primary)" strokeWidth="2" />
            <circle cx={52 + offset} cy="48" r="23" fill={primary} opacity="0.92" />
            <polygon points={`100,${22 + offset * 0.4} 130,76 70,76`} fill="#EAB308" opacity="0.9" />
            <rect x={128 - offset} y="26" width="42" height="50" fill={secondary} opacity="0.9" />
          </svg>
        );
      }

      case 'risograph': {
        const dx = 1.5 + pulse * 4.5;
        const dotPat = `riso-dots-${uid}`;
        return (
          <svg viewBox="0 0 200 96" className="h-[96px] w-[200px]" aria-hidden="true">
            <defs>
              <pattern id={dotPat} width="4" height="4" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="0.85" fill="var(--ink-primary)" opacity="0.18" />
              </pattern>
            </defs>
            <rect x="14" y="10" width="172" height="76" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <circle cx={88 - dx} cy="48" r="25" fill={primary} opacity="0.74" />
            <circle cx={112 + dx} cy="48" r="25" fill={secondary} opacity="0.72" />
            <rect x="14" y="10" width="172" height="76" rx="8" fill={`url(#${dotPat})`} />
          </svg>
        );
      }

      case 'duotone': {
        const duoGrad = `duo-${uid}`;
        const splitX = 42 + pulse * 136;
        const clipId = `duo-clip-${uid}`;
        return (
          <svg viewBox="0 0 220 96" className="h-[96px] w-[220px]" aria-hidden="true">
            <defs>
              <linearGradient id={duoGrad} x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor={primary} />
                <stop offset="100%" stopColor={secondary} />
              </linearGradient>
              <clipPath id={clipId}>
                <rect x={splitX} y="10" width={206 - splitX} height="76" rx="8" />
              </clipPath>
            </defs>
            {/* 左侧灰阶原图 */}
            <rect x="14" y="10" width="192" height="76" rx="8" fill="#27272A" />
            <circle cx="154" cy="34" r="11" fill="#D4D4D8" />
            <polygon points="24,86 78,40 128,86" fill="#71717A" />
            <polygon points="94,86 146,48 198,86" fill="#52525B" />
            {/* 右侧双色调映射层 */}
            <g clipPath={`url(#${clipId})`}>
              <rect x="14" y="10" width="192" height="76" rx="8" fill={primary} />
              <circle cx="154" cy="34" r="11" fill={secondary} />
              <polygon points="24,86 78,40 128,86" fill={`url(#${duoGrad})`} />
              <polygon points="94,86 146,48 198,86" fill={secondary} opacity="0.65" />
            </g>
            <line x1={splitX} y1="8" x2={splitX} y2="88" stroke="#FFFFFF" strokeWidth="1.6" />
          </svg>
        );
      }

      case 'etching': {
        const lightAng = progress * Math.PI * 2;
        const lx = Math.cos(lightAng);
        const dots: { x: number; y: number; r: number }[] = [];
        for (let gx = -5; gx <= 5; gx++) {
          for (let gy = -5; gy <= 5; gy++) {
            const nx = gx / 5;
            const ny = gy / 5;
            if (nx * nx + ny * ny <= 0.96) {
              const shade = Math.max(0.12, (1 - (nx * lx - ny * 0.45)) * 0.55);
              dots.push({ x: 110 + gx * 5.2, y: 48 + gy * 5.2, r: 0.55 + shade * 1.35 });
            }
          }
        }
        return (
          <svg viewBox="0 0 220 96" className="h-[96px] w-[220px]" aria-hidden="true">
            <rect x="12" y="8" width="196" height="80" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <circle cx="110" cy="48" r="29" fill="none" stroke="var(--ink-primary)" strokeWidth="0.9" opacity="0.45" />
            {dots.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="var(--ink-primary)" />
            ))}
          </svg>
        );
      }

      case 'isometric': {
        const lift = pulse * 8;
        return (
          <svg viewBox="0 0 200 100" className="h-[98px] w-[200px]" aria-hidden="true">
            {/* 底部 30° 轴测基准层 */}
            <polygon points="100,44 148,66 100,88 52,66" fill="none" stroke="var(--border-strong)" strokeWidth="1.2" strokeDasharray="3 2" />
            {/* 悬浮等距立体晶块 */}
            <g transform={`translate(0 ${-lift})`}>
              <polygon points="100,16 144,38 100,60 56,38" fill={secondary} opacity="0.9" />
              <polygon points="56,38 100,60 100,84 56,62" fill={primary} opacity="0.9" />
              <polygon points="144,38 144,62 100,84 100,60" fill={secondary} opacity="0.58" />
            </g>
          </svg>
        );
      }

      case 'polish': {
        const wipeX = 28 + pulse * 164;
        const clipId = `polish-${uid}`;
        return (
          <svg viewBox="0 0 220 96" className="h-[96px] w-[220px]" aria-hidden="true">
            <defs>
              <clipPath id={clipId}>
                <rect x="16" y="10" width={wipeX - 16} height="76" />
              </clipPath>
            </defs>
            {/* 底层粗糙线框毛坯 */}
            <rect x="20" y="14" width="180" height="68" fill="var(--bg-stage)" stroke="var(--ink-muted)" strokeDasharray="4 3" />
            <rect x="32" y="28" width="66" height="10" fill="var(--ink-muted)" opacity="0.35" />
            <rect x="32" y="48" width="136" height="18" fill="var(--ink-muted)" opacity="0.2" />
            {/* 顶层精装 Rice UI */}
            <g clipPath={`url(#${clipId})`}>
              <rect x="20" y="14" width="180" height="68" rx="10" fill={primary} stroke={secondary} strokeWidth="1.2" />
              <circle cx="34" cy="28" r="3" fill={secondary} />
              <rect x="44" y="25" width="54" height="6" rx="3" fill="#FFFFFF" opacity="0.9" />
              <rect x="32" y="44" width="156" height="24" rx="6" fill="#FFFFFF" fillOpacity="0.08" stroke="#FFFFFF" strokeOpacity="0.16" />
              <text x="42" y="59" fontSize="8.5" fontFamily="var(--font-mono)" fill={secondary}>CPU 12% · 0.4ms</text>
            </g>
            <line x1={wipeX} y1="10" x2={wipeX} y2="86" stroke={secondary} strokeWidth="1.8" />
          </svg>
        );
      }

      case 'pbr': {
        const roughId = `pbr-r-${uid}`;
        const midId = `pbr-m-${uid}`;
        const metalId = `pbr-s-${uid}`;
        const lx = 32 + pulse * 24;
        return (
          <svg viewBox="0 0 220 96" className="h-[96px] w-[220px]" aria-hidden="true">
            <defs>
              <radialGradient id={roughId} cx={`${lx}%`} cy="34%" r="72%">
                <stop offset="0%" stopColor="#94A3B8" />
                <stop offset="100%" stopColor="#1E293B" />
              </radialGradient>
              <radialGradient id={midId} cx={`${lx}%`} cy="32%" r="60%">
                <stop offset="0%" stopColor="#E2E8F0" />
                <stop offset="40%" stopColor={secondary} />
                <stop offset="100%" stopColor="#0F172A" />
              </radialGradient>
              <radialGradient id={metalId} cx={`${lx}%`} cy="28%" r="48%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="18%" stopColor={secondary} />
                <stop offset="75%" stopColor="#090D16" />
                <stop offset="100%" stopColor={secondary} stopOpacity="0.7" />
              </radialGradient>
            </defs>
            <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <circle cx="52" cy="46" r="21" fill={`url(#${roughId})`} />
            <circle cx="110" cy="46" r="21" fill={`url(#${midId})`} />
            <circle cx="168" cy="46" r="21" fill={`url(#${metalId})`} />
            {spec.labels.slice(0, 3).map((lbl, i) => (
              <text key={lbl} x={52 + i * 58} y="80" textAnchor="middle" fontSize="7" fill="var(--ink-secondary)">
                {lbl}
              </text>
            ))}
          </svg>
        );
      }

      case 'gi': {
        const giGrad = `gi-${uid}`;
        const bounce = 0.35 + pulse * 0.55;
        return (
          <svg viewBox="0 0 220 96" className="h-[96px] w-[220px]" aria-hidden="true">
            <defs>
              <radialGradient id={giGrad} cx="72%" cy="55%" r="68%">
                <stop offset="0%" stopColor={secondary} stopOpacity={bounce} />
                <stop offset="55%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0F172A" />
              </radialGradient>
            </defs>
            {/* 康奈尔盒：右侧暖色反弹墙 + 二次漫反射照亮球体背光面 */}
            <rect x="24" y="10" width="172" height="76" rx="6" fill={primary} />
            <rect x="186" y="10" width="10" height="76" rx="2" fill={secondary} />
            {/* 直射光 -> 撞墙反弹路径 */}
            <path d="M 104 12 L 186 48 L 132 52" fill="none" stroke={secondary} strokeWidth="1.5" className="ow-anim-dash" />
            <circle cx="110" cy="52" r="22" fill={`url(#${giGrad})`} />
          </svg>
        );
      }

      case 'ao': {
        const aoAlpha = 0.12 + pulse * 0.58;
        const aoGrad = `ao-${uid}`;
        return (
          <svg viewBox="0 0 220 96" className="h-[96px] w-[220px]" aria-hidden="true">
            <defs>
              <radialGradient id={aoGrad} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#000000" stopOpacity={aoAlpha} />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect x="16" y="10" width="188" height="76" rx="8" fill="#E2E8F0" />
            <line x1="16" y1="66" x2="204" y2="66" stroke="#94A3B8" strokeWidth="1" />
            {/* 接触环境光遮蔽暗影 vs 悬浮无阴影 */}
            <ellipse cx="72" cy="67" rx="20" ry="4" fill="#000000" opacity="0.04" />
            <circle cx="72" cy="46" r="19" fill="#F8FAFC" stroke="#CBD5E1" />
            <ellipse cx="148" cy="67" rx="24" ry="7" fill={`url(#${aoGrad})`} />
            <circle cx="148" cy="46" r="19" fill="#F8FAFC" stroke="#94A3B8" />
          </svg>
        );
      }

      case 'sss': {
        const sssGrad = `sss-${uid}`;
        const lightX = 82 + pulse * 56;
        return (
          <svg viewBox="0 0 220 96" className="h-[96px] w-[220px]" aria-hidden="true">
            <defs>
              <radialGradient id={sssGrad} cx={`${35 + pulse * 30}%`} cy="45%" r="58%">
                <stop offset="0%" stopColor="#FFE4E6" />
                <stop offset="48%" stopColor={secondary} />
                <stop offset="100%" stopColor={primary} />
              </radialGradient>
            </defs>
            <rect x="12" y="8" width="196" height="80" rx="10" fill="#0C0A09" />
            {/* 背光光源穿透半透明球体产生暖红散射 */}
            <circle cx={lightX} cy="48" r="12" fill="#FFF1F2" opacity="0.55" />
            <circle cx="110" cy="48" r="25" fill={`url(#${sssGrad})`} stroke={secondary} strokeWidth="1.5" strokeOpacity="0.7" />
          </svg>
        );
      }

      case 'tonemap': {
        const acGrad = `tm-${uid}`;
        const curveX = 94 + pulse * 32;
        const norm = (curveX - 94) / 32;
        const sVal = norm * norm * (3 - 2 * norm);
        const curveY = 68 - sVal * 40;
        return (
          <svg viewBox="0 0 220 96" className="h-[96px] w-[220px]" aria-hidden="true">
            <defs>
              <radialGradient id={acGrad} cx={`${34 + pulse * 10}%`} cy="36%" r={`${56 + pulse * 12}%`}>
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="45%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#18181B" />
              </radialGradient>
            </defs>
            <rect x="10" y="8" width="200" height="80" rx="10" fill="#09090B" />
            {/* 左侧过曝死白 vs 中间 S 型 ACES 动态采样点 vs 右侧柔和滚降 */}
            <circle cx="50" cy="48" r={18 + pulse * 2.5} fill="#FFFFFF" />
            <line x1="92" y1="68" x2="128" y2="28" stroke="#52525B" strokeWidth="1" strokeDasharray="2 2" />
            <path d="M 92 68 C 106 68, 110 28, 128 28" fill="none" stroke={secondary} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx={curveX} cy={curveY} r="3.2" fill="#FFFFFF" stroke={secondary} strokeWidth="1.2" />
            <circle cx="170" cy="48" r="20" fill={`url(#${acGrad})`} />
          </svg>
        );
      }

      case 'bokeh': {
        const rScale = 0.85 + pulse * 0.35;
        return (
          <svg viewBox="0 0 220 96" className="h-[96px] w-[220px]" aria-hidden="true">
            <rect x="6" y="6" width="208" height="84" rx="10" fill={primary} />
            {/* 焦外弥散大光斑 */}
            <circle cx={48 + pulse * 8} cy="38" r={20 * rScale} fill={secondary} opacity="0.22" />
            <circle cx={166 - pulse * 10} cy="34" r={17 * rScale} fill={secondary} opacity="0.28" />
            <circle cx="144" cy="66" r={14 * rScale} fill="#FFFFFF" opacity="0.16" />
            {/* 焦点内锐利主体 */}
            <rect x="98" y="36" width="24" height="24" rx="6" fill="none" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="110" cy="48" r="5" fill={secondary} />
          </svg>
        );
      }

      case 'bloom': {
        const glowId = `bloom-${uid}`;
        const dev = Math.round((2.5 + pulse * 5) * 2) / 2;
        return (
          <svg viewBox="0 0 220 96" className="h-[96px] w-[220px]" aria-hidden="true">
            {isDetail && (
              <defs>
                <filter id={glowId} x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation={dev} result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
            )}
            <rect x="6" y="6" width="208" height="84" rx="10" fill={primary} />
            <g filter={isDetail ? `url(#${glowId})` : undefined} opacity={isDetail ? 1 : 0.72 + pulse * 0.28}>
              {!isDetail && (
                <rect x="60" y="34" width="100" height="28" rx="14" fill={secondary} opacity="0.28" />
              )}
              <rect x="68" y="42" width="84" height="12" rx="6" fill={secondary} />
              <rect x="76" y="45" width="68" height="6" rx="3" fill="#FFF7ED" />
            </g>
          </svg>
        );
      }

      case 'kerning':
      case 'tracking':
      case 'leading':
      case 'type-scale':
      case 'measure':
      case 'tabular-nums':
      case 'optical-sizing':
      case 'variable-fonts':
      case 'text-wrap-balance':
      case 'widows-orphans':
      case 'oklch-color':
      case 'color-rule-603010':
      case 'tinted-neutrals':
      case 'vertical-rhythm':
      case 'x-height':
      case 'small-caps':
      case 'font-pairing':
      case 'weight-contrast':
      case 'ragged-right':
      case 'ligature':
      case 'overshoot':
      case 'counter-typography':
      case 'ascender-and-descender':
        return <TypographyColorCanvas spec={spec} playing={playing} cycle={cycle} isDetail={isDetail} />;

      case 'bento-grid':
      case 'kinetic-type':
      case 'squircles':
      case 'container-queries':
      case 'fluid-type':
      case 'scrims':
      case 'design-tokens':
      case 'layered-shadows':
      case 'chiaroscuro':
      case 'rembrandt-lighting':
      case 'rim-lighting':
      case 'practical-lighting':
      case 'golden-blue-hour':
      case 'dolly-zoom':
      case 'rack-focus':
      case 'split-diopter':
      case 'dutch-angle':
      case 'whip-pan':
      case 'anamorphic-lens':
      case 'tilt-shift':
        return <VisualCinemaExtendedCanvas spec={spec} playing={playing} cycle={cycle} isDetail={isDetail} />;

      case 'data-ink-ratio':
      case 'chartjunk':
      case 'small-multiples':
      case 'sparkline':
      case 'sankey-diagram':
      case 'hue-shifting':
      case 'teal-and-orange-grading':
      case 'dark-mode-elevation':
        return <ExtendedDataVizCanvas spec={spec} playing={playing} cycle={cycle} isDetail={isDetail} />;

      case 'lut':
      default: {
        const splitX = 38 + pulse * 144;
        const clipId = `lut-${uid}`;
        return (
          <svg viewBox="0 0 220 96" className="h-[96px] w-[220px]" aria-hidden="true">
            <defs>
              <clipPath id={clipId}>
                <rect x={splitX} y="8" width={212 - splitX} height="80" />
              </clipPath>
            </defs>
            {/* 左侧灰片 Log 原色 */}
            <rect x="10" y="8" width="200" height="80" rx="10" fill="#52525B" />
            <circle cx="148" cy="36" r="14" fill="#A1A1AA" />
            <path d="M 10 64 Q 84 46 210 68 L 210 88 L 10 88 Z" fill="#3F3F46" />
            {/* 右侧 3D LUT 青橙电影调色 */}
            <g clipPath={`url(#${clipId})`}>
              <rect x="10" y="8" width="200" height="80" rx="10" fill={primary} />
              <circle cx="148" cy="36" r="14" fill={secondary} />
              <path d="M 10 64 Q 84 46 210 68 L 210 88 L 10 88 Z" fill="#082F49" />
            </g>
            <line x1={splitX} y1="6" x2={splitX} y2="90" stroke="#FFFFFF" strokeWidth="1.6" />
          </svg>
        );
      }
    }
  };

  return (
    <div className={`flex w-full flex-col items-center justify-center ${isDetail ? 'gap-4' : 'h-full gap-1.5'}`}>
      {renderCanvas()}
      <span className="font-code text-[10px] text-[var(--ink-muted)]">{spec.metric}</span>
    </div>
  );
}
