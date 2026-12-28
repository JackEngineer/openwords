import { useId } from 'react';
import type { DemoSpec } from '@/schema/term';
import type { DemoRenderProps } from '../DemoStage';
import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';

type ArtStyleSpec = Extract<DemoSpec, { engine: 'art-style' }>;

/**
 * 16. 画风与视觉美学引擎（开放组合轨道）：
 * 由 medium + variant + labels + palette + strokeSpec + metric 驱动绘画、版画、像素、工艺与复古视觉预览。
 */
export function ArtStyleEngine({
  spec,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: ArtStyleSpec }) {
  const uid = useId().replace(/:/g, '');
  const progress = useDemoProgress(playing, cycle, 3600, 0.52);
  const step = useDemoStep(playing, cycle, 4, 1100, 0);
  const pulse = pingPong(progress);
  const [c1, c2] = spec.palette;
  const isDetail = mode === 'detail';
  const cls = isDetail ? 'max-h-[192px] w-full' : 'h-[110px] w-full';
  const gradId = `${uid}-art-grad`;
  const glowId = `${uid}-art-glow`;
  const v = spec.variant;

  const renderArtwork = () => {
    switch (spec.medium) {
      case 'line': {
        if (v === 'wireframe') {
          const rot = (pulse - 0.5) * 14;
          return (
            <>
              <rect x="20" y="10" width="200" height="62" rx="8" fill={c2} />
              <g transform={`translate(120 41) rotate(${rot.toFixed(1)})`}>
                <polygon points="-34,-16 34,-16 24,18 -24,18" fill="none" stroke={c1} strokeWidth="1.2" />
                <polygon points="-20,-22 44,-8 18,22 -38,6" fill="none" stroke={c1} strokeWidth="1" opacity="0.65" />
                <line x1="-34" y1="-16" x2="24" y2="18" stroke={c1} strokeWidth="0.8" opacity="0.5" />
                <line x1="34" y1="-16" x2="-24" y2="18" stroke={c1} strokeWidth="0.8" opacity="0.5" />
                {[[-34, -16], [34, -16], [24, 18], [-24, 18]].map(([nx, ny], i) => (
                  <circle key={i} cx={nx} cy={ny} r={i === step ? 3.2 : 2} fill={c1} />
                ))}
              </g>
            </>
          );
        }
        if (v === 'cross-hatching' || v === 'copperplate-engraving') {
          const density = v === 'copperplate-engraving' ? 14 : 9;
          return (
            <>
              <rect x="20" y="10" width="200" height="62" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
              <circle cx="120" cy="41" r="24" fill="none" stroke={c1} strokeWidth="1.5" />
              {Array.from({ length: density }).map((_, i) => {
                const off = -20 + (i / (density - 1)) * 40;
                return (
                  <g key={i} opacity={(0.28 + (i / density) * 0.65).toFixed(2)}>
                    <line x1={104 + off * 0.6} y1={22 + i * 1.6} x2={138 + off * 0.35} y2={20 + i * 2.5} stroke={c1} strokeWidth={v === 'copperplate-engraving' ? 0.65 : 1} />
                    {i > density / 3 && (
                      <line x1={108 + off * 0.3} y1={56 - i * 1.4} x2={136 + off * 0.45} y2={26 + i * 1.2} stroke={c2} strokeWidth={v === 'copperplate-engraving' ? 0.6 : 0.9} />
                    )}
                  </g>
                );
              })}
              <circle cx={102 + pulse * 14} cy="32" r="6" fill="var(--bg-surface)" opacity="0.7" />
            </>
          );
        }
        // line-art / continuous-line-drawing
        const dashOffset = ((1 - progress) * 180).toFixed(1);
        return (
          <>
            <rect x="20" y="10" width="200" height="62" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <path
              d={
                v === 'continuous-line-drawing'
                  ? 'M 42 56 C 58 18, 92 16, 102 42 C 110 62, 134 58, 142 30 C 148 14, 178 22, 196 52'
                  : 'M 46 58 L 78 24 L 108 48 L 138 20 L 170 46 L 194 58 Z'
              }
              fill="none"
              stroke={c1}
              strokeWidth={v === 'line-art' ? 2.4 : 1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="240"
              strokeDashoffset={dashOffset}
            />
            <circle cx={44 + progress * 150} cy={40 + Math.sin(progress * Math.PI * 2) * 14} r="3" fill={c2} />
          </>
        );
      }

      case 'pixel': {
        if (v === 'ascii-art') {
          const rows = [
            '  ..::++##@@##++::..  ',
            ' .::++##@@@@@@##++::. ',
            ' ::+##@@%%**%%@@##+:: ',
            '  ..::++##@@##++::..  ',
          ];
          return (
            <>
              <rect x="20" y="10" width="200" height="62" rx="8" fill={c2} />
              {rows.map((row, idx) => (
                <text
                  key={idx}
                  x="120"
                  y={25 + idx * 12}
                  textAnchor="middle"
                  fontSize="7.4"
                  fontFamily="var(--font-mono)"
                  fill={c1}
                  opacity={idx === step ? 1 : 0.72}
                >
                  {row}
                </text>
              ))}
            </>
          );
        }
        if (v === 'voxel-art') {
          const lift = pulse * 4;
          const cubes = [
            { x: 96, y: 44, fill: c1 },
            { x: 120, y: 44, fill: c2 },
            { x: 144, y: 44, fill: c1 },
            { x: 108, y: 31 - lift, fill: c2 },
            { x: 132, y: 31 - lift * 0.6, fill: c1 },
            { x: 120, y: 19 - lift, fill: c1 },
          ];
          return (
            <>
              <rect x="20" y="10" width="200" height="62" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
              {cubes.map((cb, idx) => (
                <g key={idx}>
                  <polygon points={`${cb.x},${cb.y - 7} ${cb.x + 12},${cb.y} ${cb.x},${cb.y + 7} ${cb.x - 12},${cb.y}`} fill={cb.fill} opacity="0.92" />
                  <polygon points={`${cb.x - 12},${cb.y} ${cb.x},${cb.y + 7} ${cb.x},${cb.y + 18} ${cb.x - 12},${cb.y + 11}`} fill={cb.fill} opacity="0.62" />
                  <polygon points={`${cb.x + 12},${cb.y} ${cb.x},${cb.y + 7} ${cb.x},${cb.y + 18} ${cb.x + 12},${cb.y + 11}`} fill={c2} opacity="0.48" />
                </g>
              ))}
            </>
          );
        }
        // pixel-art / cross-stitch / mosaic
        const cols = 10;
        const rows = 4;
        const isStitch = v === 'cross-stitch';
        const isMosaic = v === 'mosaic';
        return (
          <>
            <rect x="20" y="10" width="200" height="62" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            {Array.from({ length: cols * rows }).map((_, idx) => {
              const col = idx % cols;
              const row = Math.floor(idx / cols);
              const x = 44 + col * 15.5;
              const y = 17 + row * 12.5;
              const active = (col + row + step) % 3 === 0;
              const tone = (col + row) % 2 === 0 ? c1 : c2;
              if (isStitch) {
                return (
                  <g key={idx} stroke={tone} strokeWidth={active ? 1.8 : 1.1} opacity={active ? 0.95 : 0.45}>
                    <line x1={x} y1={y} x2={x + 10} y2={y + 8} />
                    <line x1={x + 10} y1={y} x2={x} y2={y + 8} />
                  </g>
                );
              }
              return (
                <rect
                  key={idx}
                  x={x}
                  y={y}
                  width={isMosaic ? 12 : 14}
                  height={isMosaic ? 9.5 : 11}
                  rx={isMosaic ? 2 : 0}
                  fill={tone}
                  opacity={active ? 0.95 : 0.25 + ((col * 7 + row * 11) % 5) * 0.12}
                />
              );
            })}
          </>
        );
      }

      case 'print': {
        if (v === 'op-art') {
          return (
            <>
              <rect x="20" y="10" width="200" height="62" rx="8" fill={c2} />
              {Array.from({ length: 7 }).map((_, i) => (
                <ellipse
                  key={i}
                  cx={120 + (pulse - 0.5) * (i % 2 === 0 ? 8 : -8)}
                  cy="41"
                  rx={12 + i * 12}
                  ry={5 + i * 4.2}
                  fill="none"
                  stroke={c1}
                  strokeWidth={i % 2 === 0 ? 2.4 : 1.2}
                />
              ))}
            </>
          );
        }
        if (v === 'pop-art') {
          const panels = [
            { x: 30, y: 14, bg: c1, fg: c2 },
            { x: 124, y: 14, bg: c2, fg: c1 },
            { x: 30, y: 43, bg: '#FACC15', fg: c1 },
            { x: 124, y: 43, bg: '#0EA5E9', fg: '#FFFFFF' },
          ];
          return (
            <>
              {panels.map((p, i) => (
                <g key={i}>
                  <rect x={p.x} y={p.y} width="86" height="25" rx="3" fill={p.bg} stroke="#111827" strokeWidth="1.6" />
                  <circle cx={p.x + 43} cy={p.y + 12.5} r={i === step ? 8.5 : 6.5} fill={p.fg} stroke="#111827" strokeWidth="1.4" />
                </g>
              ))}
            </>
          );
        }
        if (v === 'ukiyo-e') {
          return (
            <>
              <rect x="20" y="10" width="200" height="62" rx="8" fill="#F5EFE6" stroke="var(--border-subtle)" />
              <circle cx="174" cy="25" r="9" fill="#C84B31" opacity="0.88" />
              <path
                d={`M 24 62 Q 66 ${32 - pulse * 10} 110 46 Q 152 ${58 - pulse * 8} 216 34 L 216 70 L 24 70 Z`}
                fill={c1}
                stroke={c2}
                strokeWidth="1.8"
              />
              <path
                d={`M 24 68 Q 76 ${44 - pulse * 6} 126 56 Q 170 ${64 - pulse * 4} 216 48`}
                fill="none"
                stroke="#F8FAFC"
                strokeWidth="1.6"
              />
            </>
          );
        }
        // halftone / woodcut / rubber-stamp
        const isStamp = v === 'rubber-stamp';
        const isWood = v === 'woodcut';
        return (
          <>
            <rect x="20" y="10" width="200" height="62" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            {isWood ? (
              Array.from({ length: 11 }).map((_, i) => (
                <path
                  key={i}
                  d={`M ${34 + i * 16} 16 Q ${(38 + i * 16 + (i % 2 ? 4 : -4) + (pulse - 0.5) * 3).toFixed(1)} 41 ${32 + i * 16} 66`}
                  fill="none"
                  stroke={c1}
                  strokeWidth={i % 3 === 0 ? 3.2 : 1.6}
                  strokeLinecap="round"
                  opacity={(i === step * 2 || i === step * 2 + 1 ? 1 : 0.72).toFixed(2)}
                />
              ))
            ) : isStamp ? (
              <g transform={`rotate(${(-4 + pulse * 3).toFixed(1)} 120 41)`}>
                <rect x="54" y="21" width="132" height="40" rx="5" fill="none" stroke={c1} strokeWidth="2.8" strokeDasharray="16 2 9 1.5" />
                <text x="120" y="45" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)" fill={c1} opacity="0.86">
                  STAMPED
                </text>
              </g>
            ) : (
              Array.from({ length: 36 }).map((_, idx) => {
                const col = idx % 9;
                const row = Math.floor(idx / 9);
                const r = Math.max(1.2, 4.8 - col * 0.42 + (row === step ? 0.6 : 0));
                return (
                  <circle
                    key={idx}
                    cx={44 + col * 19}
                    cy={21 + row * 13}
                    r={r}
                    fill={c1}
                    opacity={(0.88 - col * 0.06).toFixed(2)}
                  />
                );
              })
            )}
          </>
        );
      }

      case 'paint': {
        if (v === 'pointillism') {
          return (
            <>
              <rect x="20" y="10" width="200" height="62" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
              {Array.from({ length: 42 }).map((_, i) => {
                const col = i % 14;
                const row = Math.floor(i / 14);
                const palette = [c1, c2, '#F59E0B', '#10B981'];
                return (
                  <circle
                    key={i}
                    cx={36 + col * 12.8 + (row % 2 ? 4 : 0)}
                    cy={22 + row * 17 + Math.sin(progress * Math.PI * 2 + col) * 2.5}
                    r={3.2 + (i % 3) * 0.8}
                    fill={palette[i % palette.length]}
                    opacity="0.82"
                  />
                );
              })}
            </>
          );
        }
        if (v === 'cel-shading') {
          return (
            <>
              <rect x="20" y="10" width="200" height="62" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
              <circle cx="120" cy="41" r="24" fill={c1} stroke="#111827" strokeWidth="2.2" />
              <path d="M 120 17 A 24 24 0 0 1 120 65 A 16 24 0 0 0 120 17 Z" fill={c2} />
              <ellipse cx={108 + pulse * 6} cy="31" rx="6" ry="3.5" fill="#FFFFFF" opacity="0.92" />
            </>
          );
        }
        // ink-wash / watercolor / oil-painting / impasto / charcoal / chalk
        const darkBg = v === 'chalk-drawing';
        return (
          <>
            <rect x="20" y="10" width="200" height="62" rx="8" fill={darkBg ? '#1F2937' : 'var(--bg-surface)'} stroke="var(--border-subtle)" />
            <ellipse cx={86 + pulse * 18} cy="41" rx="44" ry="22" fill={`url(#${gradId})`} opacity={v === 'watercolor' || v === 'ink-wash' ? 0.45 : 0.82} />
            <ellipse cx={148 - pulse * 14} cy="44" rx="38" ry="18" fill={c2} opacity={v === 'ink-wash' ? 0.34 : 0.65} />
            <path
              d={`M 48 48 Q 108 ${20 + pulse * 12} 188 38`}
              fill="none"
              stroke={darkBg ? '#F8FAFC' : c1}
              strokeWidth={v === 'impasto' || v === 'oil-painting' ? 7 : 3.2}
              strokeLinecap="round"
              strokeDasharray={v === 'charcoal-drawing' || v === 'chalk-drawing' ? '6 3 2 2' : undefined}
              opacity="0.78"
            />
          </>
        );
      }

      case 'craft': {
        if (v === 'stained-glass') {
          const shards = [
            { pts: '24,14 90,14 74,44 24,42', fill: c1 },
            { pts: '90,14 156,14 134,46 74,44', fill: c2 },
            { pts: '156,14 216,14 216,44 134,46', fill: '#F59E0B' },
            { pts: '24,42 74,44 98,68 24,68', fill: '#10B981' },
            { pts: '74,44 134,46 154,68 98,68', fill: c1 },
            { pts: '134,46 216,44 216,68 154,68', fill: c2 },
          ];
          return (
            <>
              {shards.map((s, i) => (
                <polygon
                  key={i}
                  points={s.pts}
                  fill={s.fill}
                  opacity={(0.65 + (i === step % shards.length ? 0.3 : 0)).toFixed(2)}
                  stroke="#0F172A"
                  strokeWidth="2.4"
                />
              ))}
            </>
          );
        }
        if (v === 'origami' || v === 'paper-cut-art') {
          return (
            <>
              <rect x="20" y="10" width="200" height="62" rx="8" fill={c2} opacity="0.2" stroke="var(--border-subtle)" />
              <polygon points={`34,66 96,${20 + pulse * 6} 152,66`} fill={c1} opacity="0.9" />
              <polygon points={`96,${20 + pulse * 6} 152,66 196,34`} fill={c2} opacity="0.82" />
              <polygon points="56,66 124,38 202,66" fill="#FFFFFF" opacity="0.42" />
            </>
          );
        }
        if (v === 'building-blocks') {
          return (
            <>
              <rect x="20" y="10" width="200" height="62" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(0 ${(i === step % 3 ? -3 * pulse : 0).toFixed(1)})`}>
                  <rect x={44 + i * 54} y="32" width="44" height="28" rx="3" fill={i % 2 === 0 ? c1 : c2} />
                  <rect x={51 + i * 54} y="26" width="10" height="6" rx="1.5" fill={i % 2 === 0 ? c1 : c2} />
                  <rect x={71 + i * 54} y="26" width="10" height="6" rx="1.5" fill={i % 2 === 0 ? c1 : c2} />
                </g>
              ))}
            </>
          );
        }
        // plush / clay-style / knit-texture / embroidery / bas-relief
        return (
          <>
            <rect x="20" y="10" width="200" height="62" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <rect
              x="54"
              y="20"
              width="132"
              height="42"
              rx={v === 'clay-style' || v === 'plush' ? 20 : 8}
              fill={`url(#${gradId})`}
              stroke={c1}
              strokeWidth={v === 'plush' || v === 'embroidery' ? 2 : 1.2}
              strokeDasharray={v === 'embroidery' || v === 'knit-texture' ? '4 2.5' : undefined}
            />
            <ellipse cx={96 + pulse * 44} cy="32" rx="22" ry="6" fill="#FFFFFF" opacity={v === 'bas-relief' ? 0.55 : 0.34} />
          </>
        );
      }

      case 'retro':
      default: {
        if (v === 'glitch-art') {
          const shift = (pulse - 0.5) * 14;
          return (
            <>
              <rect x="20" y="10" width="200" height="62" rx="8" fill="#0F172A" />
              <rect x={58 - shift} y="22" width="124" height="12" fill="#EF4444" opacity="0.65" />
              <rect x={58 + shift} y="36" width="124" height="12" fill="#06B6D4" opacity="0.72" />
              <rect x={58 - shift * 0.6} y="50" width="124" height="10" fill="#A855F7" opacity="0.65" />
            </>
          );
        }
        if (v === 'synthwave' || v === 'vaporwave' || v === 'neon') {
          return (
            <>
              <rect x="20" y="10" width="200" height="62" rx="8" fill="#0F0B26" />
              <circle cx="120" cy="36" r={(16.5 + pulse * 3).toFixed(1)} fill={`url(#${glowId})`} />
              {Array.from({ length: 5 }).map((_, i) => {
                const gy = 46 + ((i + progress * 2) % 5) * 5.4;
                return (
                  <line
                    key={i}
                    x1="20"
                    y1={gy.toFixed(1)}
                    x2="220"
                    y2={gy.toFixed(1)}
                    stroke={c1}
                    strokeWidth="0.9"
                    opacity={(0.32 + ((gy - 46) / 27) * 0.58).toFixed(2)}
                  />
                );
              })}
              {[-64, -32, 0, 32, 64].map((dx, i) => (
                <line key={i} x1={120 + dx * 0.45} y1="46" x2={120 + dx * 1.45} y2="72" stroke={c2} strokeWidth="0.9" opacity="0.55" />
              ))}
            </>
          );
        }
        if (v === 'low-poly' || v === 'cubism') {
          return (
            <>
              <rect x="20" y="10" width="200" height="62" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
              <polygon points="36,64 88,18 122,52" fill={c1} opacity="0.92" />
              <polygon points="88,18 156,22 122,52" fill={c2} opacity="0.86" />
              <polygon points="156,22 204,64 122,52" fill={c1} opacity="0.68" />
              <polygon points={`36,64 122,${52 - pulse * 6} 204,64`} fill={c2} opacity="0.55" />
            </>
          );
        }
        // double-exposure / art-nouveau
        return (
          <>
            <rect x="20" y="10" width="200" height="62" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <circle cx={102 + pulse * 12} cy="41" r="22" fill={c1} opacity="0.55" />
            <circle cx={138 - pulse * 12} cy="41" r="22" fill={c2} opacity="0.55" />
            <path d="M 42 58 Q 120 14 198 58" fill="none" stroke={c1} strokeWidth="1.6" />
          </>
        );
      }
    }
  };

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-2xl gap-2.5' : 'h-full justify-center gap-1 px-3 py-2'}`}>
      <svg viewBox="0 0 240 94" className={cls} role="img" aria-label={spec.metric}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={c1} />
            <stop offset="100%" stopColor={c2} />
          </linearGradient>
          <linearGradient id={glowId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c1} />
            <stop offset="100%" stopColor={c2} />
          </linearGradient>
        </defs>

        {renderArtwork()}

        <text x="120" y="86" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
          {spec.strokeSpec} · {spec.labels.join(' / ')}
        </text>
      </svg>
      <span className="font-code text-[9.5px] text-[var(--ink-muted)]">{spec.metric}</span>
    </div>
  );
}
