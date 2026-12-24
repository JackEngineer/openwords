import { useId } from 'react';
import type { DemoSpec } from '@/schema/term';
import type { DemoRenderProps } from '../DemoStage';
import { pingPong, useDemoProgress } from '../useDemoClock';

type CmfMaterialSpec = Extract<DemoSpec, { engine: 'cmf-material' }>;

/**
 * 15. 建筑空间与工业设计 CMF 材质引擎：22 种真实表面工艺、光学折射与空间构造动态样片。
 */
export function CmfMaterialEngine({
  spec,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: CmfMaterialSpec }) {
  const uid = useId().replace(/:/g, '');
  const progress = useDemoProgress(playing, cycle, 3600, 0.54);
  const pulse = pingPong(progress);
  const [c1, c2] = spec.palette;
  const isDetail = mode === 'detail';
  const cls = isDetail ? 'max-h-[190px] w-full' : 'h-[108px] w-full';
  const gradId = `${uid}-cmf-grad`;
  const sheenId = `${uid}-cmf-sheen`;

  let cat = spec.category;
  switch (spec.variant) {
    case 'anodized-aluminum':
    case 'anisotropic-brushed-metal':
    case 'cnc-chamfer':
    case 'fillet':
    case 'bead-blasted-matte':
    case 'pvd-coating':
    case 'fluted-glass':
    case 'ceramic-celadon-glaze':
    case 'liquid-metal-finish':
    case 'soft-touch-matte-coating':
    case 'architectural-massing':
    case 'cantilever':
    case 'biophilic-design':
    case 'fenestration':
    case 'clerestory':
    case 'spatial-threshold':
    case 'material-honesty-exposed-concrete':
    case 'parametric-design':
    case 'human-scale':
    case 'wabi-sabi-minimalism':
    case 'braun-dieter-rams-functionalism':
    case 'louver-lattice-shadow':
      cat = spec.category;
      break;
  }

  const sweepX = -40 + progress * 280;

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-2xl gap-2.5' : 'h-full justify-center gap-1 px-3 py-2'}`}>
      <svg viewBox="0 0 240 94" className={cls} role="img" aria-label={spec.metric}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={c1} />
            <stop offset="100%" stopColor={c2} />
          </linearGradient>
          <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity={cat === 'matte' ? 0.14 : 0.48} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {cat === 'glass' ? (
          <>
            <rect x="26" y="14" width="188" height="58" rx="8" fill={`url(#${gradId})`} stroke="var(--border-strong)" />
            <circle cx={66 + pulse * 108} cy="43" r="18" fill="#F59E0B" opacity="0.55" />
            {Array.from({ length: 16 }).map((_, i) => (
              <rect
                key={i}
                x={30 + i * 11.4}
                y="14"
                width="6"
                height="58"
                fill="#FFFFFF"
                opacity={(0.12 + ((i + Math.round(progress * 8)) % 3) * 0.08).toFixed(2)}
              />
            ))}
          </>
        ) : cat === 'structure' ? (
          <>
            <rect x="24" y="14" width="192" height="58" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <rect x="44" y="42" width="44" height="30" fill={c2} />
            <rect x="44" y="26" width={118 + pulse * 24} height="16" rx="2" fill={c1} />
            <line x1="162" y1="42" x2="196" y2="42" stroke={c1} strokeDasharray="3 2" strokeWidth="1.2" />
            <line x1="44" y1="72" x2="208" y2="72" stroke="var(--border-strong)" strokeWidth="1.5" />
          </>
        ) : cat === 'light' ? (
          <>
            <rect x="24" y="14" width="192" height="58" rx="8" fill={c2} />
            {Array.from({ length: 7 }).map((_, i) => (
              <polygon
                key={i}
                points={`${40 + i * 24},14 ${52 + i * 24},14 ${68 + i * 24 + pulse * 18},72 ${54 + i * 24 + pulse * 18},72`}
                fill="#FEF3C7"
                opacity={(0.16 + pulse * 0.22).toFixed(2)}
              />
            ))}
          </>
        ) : cat === 'space' ? (
          <>
            <rect x="24" y="14" width="192" height="58" rx="8" fill={`url(#${gradId})`} stroke="var(--border-subtle)" />
            <rect x="44" y="24" width="66" height="40" rx="4" fill="var(--bg-surface)" opacity="0.72" />
            <rect x={126 + pulse * 8} y="32" width="68" height="32" rx="4" fill={c2} opacity="0.58" />
            <circle cx={78 + pulse * 62} cy="48" r="5" fill={c1} stroke="#FFFFFF" strokeWidth="1.2" />
          </>
        ) : (
          <>
            <rect
              x="26"
              y="14"
              width="188"
              height="58"
              rx={spec.variant === 'fillet' ? 22 : spec.variant === 'cnc-chamfer' ? 6 : 12}
              fill={`url(#${gradId})`}
              stroke="var(--border-strong)"
              strokeWidth={spec.variant === 'cnc-chamfer' ? 2.2 : 1.2}
            />
            {cat === 'metal' && Array.from({ length: 12 }).map((_, i) => (
              <line key={i} x1="28" y1={18 + i * 4.6} x2="212" y2={18 + i * 4.6} stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="0.7" />
            ))}
            <rect x={Math.max(26, Math.min(180, sweepX))} y="14" width="38" height="58" fill={`url(#${sheenId})`} />
            {cat === 'ceramic' && (
              <ellipse cx={96 + pulse * 48} cy="34" rx="34" ry="9" fill="#FFFFFF" opacity="0.28" />
            )}
          </>
        )}

        <text x="120" y="86" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
          {spec.finishSpec} · {spec.labels.join(' / ')}
        </text>
      </svg>
      <span className="font-code text-[9.5px] text-[var(--ink-muted)]">{spec.metric}</span>
    </div>
  );
}
