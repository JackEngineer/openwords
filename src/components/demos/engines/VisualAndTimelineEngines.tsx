import { useEffect, useState } from 'react';
import type { DemoSpec } from '@/schema/term';
import type { DemoRenderProps } from '../DemoStage';

type VisualShaderSpec = Extract<DemoSpec, { engine: 'visual-shader' }>;
type TimelineTracksSpec = Extract<DemoSpec, { engine: 'timeline-tracks' }>;
type NetworkFlowSpec = Extract<DemoSpec, { engine: 'network-flow' }>;
type StateGuardSpec = Extract<DemoSpec, { engine: 'state-guard' }>;

function useTick(playing: boolean, cycle: number, ms = 1350, mod = 4): number {
  const [n, setN] = useState(0);
  useEffect(() => setN(0), [cycle]);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setN((v) => (v + 1) % mod), ms);
    return () => window.clearInterval(id);
  }, [playing, ms, mod]);
  return n;
}

/** 5. 视觉风格与光学着色器引擎：排版、滤镜、渲染光影 */
export function VisualShaderEngine({
  spec,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: VisualShaderSpec }) {
  const step = useTick(playing, cycle, 1450, 3);
  const [primary, secondary] = spec.palette;
  const isDetail = mode === 'detail';

  const renderCanvas = () => {
    switch (spec.variant) {
      case 'mask-reveal':
        return (
          <div className="flex flex-col items-center gap-1.5 overflow-hidden px-4">
            {spec.labels.map((lbl, idx) => (
              <div key={lbl} className="overflow-hidden">
                <div
                  className="ow-anim-mask font-editorial text-lg font-semibold text-[var(--ink-primary)]"
                  style={{ animationDelay: `${idx * 180}ms` }}
                >
                  {lbl}
                </div>
              </div>
            ))}
          </div>
        );
      case 'stagger':
        return (
          <div className="grid grid-cols-4 gap-2 w-full max-w-[260px] px-3">
            {spec.labels.map((lbl, i) => (
              <div
                key={lbl}
                className="ow-anim-stagger rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-4 text-center text-[10px] font-medium text-[var(--ink-secondary)]"
                style={{ animationDelay: `${i * 110}ms`, borderTopColor: secondary, borderTopWidth: 2 }}
              >
                {lbl}
              </div>
            ))}
          </div>
        );
      case 'chromatic':
        return (
          <div className="relative flex items-center justify-center font-editorial text-3xl font-bold tracking-tight select-none">
            <span className="absolute" style={{ color: primary, transform: `translate(${step === 1 ? -3 : -1.5}px, 0)`, mixBlendMode: 'multiply', opacity: 0.78 }}>
              OPTIC
            </span>
            <span className="absolute" style={{ color: secondary, transform: `translate(${step === 1 ? 3 : 1.5}px, 0)`, mixBlendMode: 'multiply', opacity: 0.78 }}>
              OPTIC
            </span>
            <span className="relative text-[var(--ink-primary)]">OPTIC</span>
          </div>
        );
      case 'bauhaus':
        return (
          <svg viewBox="0 0 180 96" className="h-[96px] w-[180px]" aria-hidden="true">
            <circle cx="52" cy="48" r="26" fill={primary} opacity="0.9" />
            <polygon points="90,22 124,78 56,78" fill="#EAB308" opacity="0.88" />
            <rect x="112" y="24" width="44" height="52" fill={secondary} opacity="0.9" />
          </svg>
        );
      case 'risograph':
        return (
          <svg viewBox="0 0 180 96" className="h-[96px] w-[180px]" aria-hidden="true">
            <circle cx={78 + step * 2} cy="48" r="28" fill={primary} opacity="0.72" />
            <circle cx={102 - step * 2} cy="48" r="28" fill={secondary} opacity="0.72" />
            <rect x="64" y="42" width="52" height="12" fill="var(--bg-surface)" opacity="0.35" />
          </svg>
        );
      case 'isometric':
        return (
          <svg viewBox="0 0 180 100" className="h-[98px] w-[180px]" aria-hidden="true">
            <polygon points="90,14 138,38 90,62 42,38" fill={secondary} opacity="0.85" />
            <polygon points="42,38 90,62 90,90 42,66" fill={primary} opacity="0.88" />
            <polygon points="138,38 138,66 90,90 90,62" fill={primary} opacity="0.58" />
          </svg>
        );
      case 'bokeh':
      case 'bloom':
      case 'volumetric':
      case 'godrays':
        return (
          <svg viewBox="0 0 220 96" className="h-[96px] w-[220px]" aria-hidden="true">
            <rect x="0" y="0" width="220" height="96" rx="8" fill={primary} />
            {spec.variant === 'godrays' || spec.variant === 'volumetric' ? (
              <>
                <polygon points="74,0 112,0 162,96 98,96" fill={secondary} opacity="0.22" />
                <polygon points="104,0 124,0 188,96 154,96" fill={secondary} opacity="0.16" />
                <circle cx="110" cy="48" r="10" fill={secondary} opacity="0.9" />
              </>
            ) : (
              <>
                <circle cx="62" cy="42" r="22" fill={secondary} opacity="0.25" />
                <circle cx="110" cy="48" r="11" fill={secondary} opacity="0.95" />
                <circle cx="152" cy="36" r="18" fill={secondary} opacity="0.32" />
                <circle cx="136" cy="68" r="14" fill="#ffffff" opacity="0.2" />
              </>
            )}
          </svg>
        );
      case 'duotone':
      case 'lut':
      case 'tonemap':
        return (
          <div className="flex items-center gap-2 px-4 w-full max-w-[260px]">
            <div className="flex-1 rounded-md p-3 text-center text-[10px] font-medium text-white" style={{ background: `linear-gradient(135deg, ${primary}, #71717a)` }}>
              {spec.labels[0]}
            </div>
            <span className="text-xs text-[var(--ink-muted)]">→</span>
            <div className="flex-1 rounded-md p-3 text-center text-[10px] font-medium text-white" style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}>
              {spec.labels[1] ?? spec.labels[0]}
            </div>
          </div>
        );
      default:
        return (
          <svg viewBox="0 0 220 96" className="h-[96px] w-[220px]" aria-hidden="true">
            <defs>
              <radialGradient id={`ow-sph-${spec.variant}`} cx="35%" cy="32%" r="70%">
                <stop offset="0%" stopColor={secondary} stopOpacity="0.95" />
                <stop offset="55%" stopColor={primary} stopOpacity="0.88" />
                <stop offset="100%" stopColor="#09090b" stopOpacity="0.95" />
              </radialGradient>
            </defs>
            <rect x="8" y="8" width="204" height="80" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <circle cx={110} cy={48} r={26} fill={`url(#ow-sph-${spec.variant})`} />
            {spec.labels.slice(0, 2).map((lbl, i) => (
              <text key={lbl} x={i === 0 ? 44 : 176} y="51" textAnchor="middle" fontSize="8" fill="var(--ink-secondary)">
                {lbl}
              </text>
            ))}
          </svg>
        );
    }
  };

  return (
    <div className={`flex w-full flex-col items-center justify-center ${isDetail ? 'gap-4' : 'h-full gap-1.5'}`}>
      {renderCanvas()}
      <span className="font-code text-[10px] text-[var(--ink-muted)]">{spec.metric}</span>
    </div>
  );
}

/** 6. 多轨时间轴引擎：预测、回滚、剪辑、工作流、异步过渡 */
export function TimelineTracksEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: TimelineTracksSpec }) {
  const step = useTick(playing, cycle, 1200, 4);
  const isDetail = mode === 'detail';
  const playheadPct = 18 + step * 22;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-2xl' : 'h-full justify-center px-3 py-2'}`}>
      <div className="relative rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
        {/* 播放头 */}
        <div
          className="pointer-events-none absolute top-2 bottom-2 w-0.5 rounded-full transition-all duration-500"
          style={{ left: `${playheadPct}%`, backgroundColor: accent }}
          aria-hidden="true"
        />
        <div className="space-y-2">
          {spec.tracks.map((track, i) => {
            const left = i === 0 ? 6 : i === 1 ? 22 : 34;
            const width = i === 0 ? 64 : i === 1 ? 58 : 52;
            return (
              <div key={track} className="flex items-center gap-2">
                <span className={`${isDetail ? 'w-28 text-[11px]' : 'w-20 text-[9.5px]'} truncate text-[var(--ink-secondary)]`}>
                  {track}
                </span>
                <div className="relative h-5 flex-1 rounded bg-[var(--bg-subtle)]">
                  <div
                    className="absolute top-0.5 bottom-0.5 rounded-sm opacity-85"
                    style={{
                      left: `${left}%`,
                      width: `${width}%`,
                      backgroundColor: i === 1 ? accent : i === 0 ? 'var(--ink-primary)' : `color-mix(in srgb, ${accent} 58%, var(--ink-muted))`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-2.5 flex items-center justify-between text-[10px] font-code text-[var(--ink-muted)]">
          <span>{spec.marker}</span>
          <span>{spec.metric}</span>
        </div>
      </div>
    </div>
  );
}

/** 7. 网络与拓扑流引擎：多节点数据流动、分流、缓存、仲裁 */
export function NetworkFlowEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: NetworkFlowSpec }) {
  const step = useTick(playing, cycle, 1100, spec.nodes.length);
  const isDetail = mode === 'detail';
  const count = spec.nodes.length;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-2xl' : 'h-full justify-center px-2.5 py-2'}`}>
      <svg viewBox="0 0 260 98" className={`w-full ${isDetail ? 'max-h-[190px]' : 'h-[100px]'}`} role="img" aria-label={spec.edgeLabel}>
        {spec.nodes.map((node, i) => {
          const x = 30 + (i / Math.max(count - 1, 1)) * 200;
          const active = i === step;
          const nextX = 30 + ((i + 1) / Math.max(count - 1, 1)) * 200;
          return (
            <g key={node}>
              {i < count - 1 && (
                <line
                  x1={x + 14}
                  y1="44"
                  x2={nextX - 14}
                  y2="44"
                  stroke={i === step ? accent : 'var(--border-strong)'}
                  strokeWidth={i === step ? 2.2 : 1.4}
                  className="ow-anim-dash"
                />
              )}
              <rect
                x={x - 22}
                y="26"
                width="44"
                height="36"
                rx="8"
                fill={active ? `color-mix(in srgb, ${accent} 16%, var(--bg-surface))` : 'var(--bg-surface)'}
                stroke={active ? accent : 'var(--border-subtle)'}
                strokeWidth={active ? 2 : 1.2}
              />
              <circle cx={x} cy="44" r={active ? 4.5 : 3} fill={active ? accent : 'var(--ink-muted)'} />
              <text
                x={x}
                y="78"
                textAnchor="middle"
                fontSize={isDetail ? '7.5' : '6.8'}
                fill={active ? 'var(--ink-primary)' : 'var(--ink-secondary)'}
                fontWeight={active ? '600' : '400'}
              >
                {node.length > 6 && !isDetail ? `${node.slice(0, 5)}…` : node}
              </text>
            </g>
          );
        })}
        <text x="130" y="14" textAnchor="middle" fontSize="7.5" fill="var(--ink-muted)">
          {spec.edgeLabel} · {spec.metric}
        </text>
      </svg>
    </div>
  );
}

/** 8. 状态与边界守卫引擎：输入经过门禁分为合法放行与拦截拒收 */
export function StateGuardEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
  locale,
}: DemoRenderProps & { spec: StateGuardSpec }) {
  const [phase, setPhase] = useState<'safe' | 'blocked'>('safe');
  const tick = useTick(playing, cycle, 1900, 2);
  const current = mode === 'detail' ? phase : tick === 0 ? 'safe' : 'blocked';
  const isDetail = mode === 'detail';

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-4 max-w-2xl' : 'h-full justify-center px-3 py-2'}`}>
      <div className="grid grid-cols-3 items-center gap-2">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-2.5 text-center">
          <div className="text-[10px] font-code text-[var(--ink-muted)]">INPUT</div>
          <div className={`${isDetail ? 'text-xs' : 'text-[10.5px]'} mt-0.5 font-medium text-[var(--ink-primary)] line-clamp-2`}>
            {spec.inputLabel}
          </div>
        </div>

        <div
          className="rounded-lg border-2 px-2 py-2.5 text-center"
          style={{
            borderColor: accent,
            backgroundColor: `color-mix(in srgb, ${accent} 10%, var(--bg-surface))`,
          }}
        >
          <div className="text-[10px] font-code" style={{ color: accent }}>GATE</div>
          <div className={`${isDetail ? 'text-xs' : 'text-[10.5px]'} mt-0.5 font-semibold text-[var(--ink-primary)] line-clamp-2`}>
            {spec.gateLabel}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div
            className="rounded-md border px-2 py-1.5 text-[10px] font-medium transition-opacity"
            style={{
              borderColor: 'var(--accent-ok)',
              color: 'var(--accent-ok)',
              backgroundColor: 'var(--bg-surface)',
              opacity: current === 'safe' ? 1 : 0.4,
            }}
          >
            ✓ {spec.safeLabel}
          </div>
          <div
            className="rounded-md border px-2 py-1.5 text-[10px] font-medium transition-opacity"
            style={{
              borderColor: 'var(--accent-danger)',
              color: 'var(--accent-danger)',
              backgroundColor: 'var(--bg-surface)',
              opacity: current === 'blocked' ? 1 : 0.4,
            }}
          >
            ✕ {spec.blockedLabel}
          </div>
        </div>
      </div>

      {isDetail && (
        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => setPhase('safe')}
            className="rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors"
            style={{
              borderColor: phase === 'safe' ? 'var(--accent-ok)' : 'var(--border-subtle)',
              color: phase === 'safe' ? 'var(--accent-ok)' : 'var(--ink-secondary)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            {locale === 'zh' ? '模拟合法请求' : 'Simulate valid request'}
          </button>
          <button
            type="button"
            onClick={() => setPhase('blocked')}
            className="rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors"
            style={{
              borderColor: phase === 'blocked' ? 'var(--accent-danger)' : 'var(--border-subtle)',
              color: phase === 'blocked' ? 'var(--accent-danger)' : 'var(--ink-secondary)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            {locale === 'zh' ? '模拟异常输入' : 'Simulate invalid input'}
          </button>
        </div>
      )}
    </div>
  );
}
