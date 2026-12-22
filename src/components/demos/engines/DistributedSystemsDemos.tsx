import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';
import type { DemoSpec } from '@/schema/term';

type NetworkFlowSpec = Extract<DemoSpec, { engine: 'network-flow' }>;

interface DistributedProps {
  spec: NetworkFlowSpec;
  accent: string;
  playing: boolean;
  cycle: number;
  isDetail: boolean;
}

/** 分布式系统、缓存预加载与流量治理拓扑（15 个变体） */
export function DistributedSystemsTopology({ spec, accent, playing, cycle, isDetail }: DistributedProps) {
  const progress = useDemoProgress(playing, cycle, 3000, 0.56);
  const step = useDemoStep(playing, cycle, Math.max(2, spec.nodes.length), 1000, 1);
  const pulse = pingPong(progress);
  const label = (idx: number, fallback: string) => {
    const raw = spec.nodes[idx] ?? fallback;
    return !isDetail && raw.length > 8 ? `${raw.slice(0, 7)}…` : raw;
  };

  switch (spec.variant) {
    case 'swr': {
      const fastX = 48 + Math.min(1, progress * 2.2) * 70;
      const syncX = 128 + progress * 90;
      return (
        <>
          <rect x="16" y="38" width="52" height="26" rx="6" fill="var(--bg-surface)" stroke="var(--accent-ok)" strokeWidth="1.6" />
          <text x="42" y="54" textAnchor="middle" fontSize="6.8" fill="var(--ink-primary)">{label(0, 'UI')}</text>
          <rect x="102" y="24" width="56" height="24" rx="6" fill="color-mix(in srgb, var(--accent-ok) 15%, var(--bg-surface))" stroke="var(--accent-ok)" strokeWidth="1.5" />
          <text x="130" y="39" textAnchor="middle" fontSize="6.8" fontWeight="600" fill="var(--accent-ok)">STALE</text>
          <rect x="190" y="52" width="54" height="26" rx="6" fill="var(--bg-surface)" stroke={accent} strokeWidth="1.5" />
          <text x="217" y="68" textAnchor="middle" fontSize="6.8" fill="var(--ink-primary)">{label(2, 'Origin')}</text>
          <path d="M 68 44 Q 84 34 102 36" fill="none" stroke="var(--accent-ok)" strokeWidth="1.8" className="ow-anim-dash" />
          <circle cx={fastX} cy="38" r="3" fill="var(--accent-ok)" />
          <path d="M 68 58 Q 130 76 190 64" fill="none" stroke={accent} strokeWidth="1.4" strokeDasharray="3 2" />
          <circle cx={syncX} cy="66" r="2.8" fill={accent} />
        </>
      );
    }

    case 'prefetch-intent': {
      const preX = 68 + pulse * 124;
      return (
        <>
          <rect x="18" y="38" width="50" height="26" rx="6" fill="var(--bg-surface)" stroke={accent} strokeWidth="1.6" />
          <text x="43" y="54" textAnchor="middle" fontSize="6.8" fill="var(--ink-primary)">{label(0, 'Hover')}</text>
          <line x1="68" y1="51" x2="192" y2="51" stroke={accent} strokeWidth="1.6" className="ow-anim-dash" />
          <circle cx={preX} cy="51" r="4" fill={accent} />
          <rect x="192" y="38" width="52" height="26" rx="6" fill="color-mix(in srgb, var(--accent-ok) 15%, var(--bg-surface))" stroke="var(--accent-ok)" strokeWidth="1.6" />
          <text x="218" y="54" textAnchor="middle" fontSize="6.8" fontWeight="600" fill="var(--accent-ok)">0ms HIT</text>
          <text x="130" y="76" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">prefetch +80ms</text>
        </>
      );
    }

    case 'backpressure': {
      const fill = 28 + pulse * 58;
      const choked = fill > 66;
      return (
        <>
          <rect x="18" y="38" width="48" height="26" rx="6" fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <text x="42" y="54" textAnchor="middle" fontSize="6.8" fill="var(--ink-primary)">{label(0, 'Prod')}</text>
          <rect x="92" y="32" width="76" height="38" rx="6" fill="var(--bg-stage)" stroke={choked ? 'var(--accent-danger)' : accent} strokeWidth="1.6" />
          <rect x="96" y="36" width={Math.min(68, fill * 0.78)} height="30" rx="4" fill={choked ? 'var(--accent-danger)' : accent} opacity="0.72" />
          <rect x="194" y="38" width="48" height="26" rx="6" fill="var(--bg-surface)" stroke="var(--accent-ok)" />
          <text x="218" y="54" textAnchor="middle" fontSize="6.8" fill="var(--ink-primary)">{label(2, 'Cons')}</text>
          <path d="M 102 32 Q 70 16 42 36" fill="none" stroke="var(--accent-danger)" strokeWidth={choked ? 2.2 : 1.1} strokeDasharray="3 2" />
          <text x="72" y="21" textAnchor="middle" fontSize="6.5" fontFamily="var(--font-mono)" fill="var(--accent-danger)">{choked ? '429 SLOW' : 'OK'}</text>
        </>
      );
    }

    case 'circuit-breaker': {
      const state = step % 3 === 0 ? 'CLOSED' : step % 3 === 1 ? 'OPEN' : 'HALF';
      const tone = state === 'CLOSED' ? 'var(--accent-ok)' : state === 'OPEN' ? 'var(--accent-danger)' : 'var(--accent-warn)';
      return (
        <>
          <rect x="18" y="40" width="52" height="24" rx="6" fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <text x="44" y="55" textAnchor="middle" fontSize="6.8" fill="var(--ink-primary)">{label(0, 'Caller')}</text>
          <line x1="70" y1="52" x2="108" y2="52" stroke={tone} strokeWidth="2" />
          <line x1="108" y1="52" x2="146" y2={state === 'OPEN' ? 32 : state === 'HALF' ? 42 : 52} stroke={tone} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="108" cy="52" r="3.5" fill={tone} />
          <circle cx="148" cy="52" r="3.5" fill={tone} />
          <line x1="148" y1="52" x2="188" y2="52" stroke={tone} strokeWidth="2" />
          <rect x="188" y="40" width="54" height="24" rx="6" fill="var(--bg-surface)" stroke={tone} strokeWidth="1.5" />
          <text x="215" y="55" textAnchor="middle" fontSize="6.6" fontWeight="600" fill={tone}>{state}</text>
          <path d="M 70 58 Q 128 84 188 70" fill="none" stroke="var(--accent-ok)" strokeWidth="1.3" strokeDasharray="3 2" opacity={state === 'OPEN' ? 0.9 : 0.25} />
          <text x="128" y="84" textAnchor="middle" fontSize="6.5" fill="var(--ink-muted)">fallback</text>
        </>
      );
    }

    case 'bulkhead': {
      const cells = [0, 1, 2];
      return (
        <>
          {cells.map((idx) => {
            const x = 26 + idx * 74;
            const fault = idx === 1;
            return (
              <g key={idx}>
                <rect x={x} y="24" width="60" height="54" rx="7" fill={fault ? 'color-mix(in srgb, var(--accent-danger) 12%, var(--bg-surface))' : 'var(--bg-surface)'} stroke={fault ? 'var(--accent-danger)' : 'var(--accent-ok)'} strokeWidth="1.6" />
                <text x={x + 30} y="42" textAnchor="middle" fontSize="6.8" fontWeight="600" fill={fault ? 'var(--accent-danger)' : 'var(--accent-ok)'}>
                  {fault ? 'FAULT' : 'HEALTHY'}
                </text>
                <rect x={x + 12} y={54 - (fault ? 0 : pulse * 8)} width="36" height="12" rx="3" fill={fault ? 'var(--accent-danger)' : accent} opacity={fault ? 0.45 : 0.78} />
                {idx < 2 && <line x1={x + 67} y1="22" x2={x + 67} y2="82" stroke="var(--ink-primary)" strokeWidth="2.4" />}
              </g>
            );
          })}
        </>
      );
    }

    case 'outbox': {
      const txActive = progress < 0.55;
      return (
        <>
          <rect x="20" y="24" width="96" height="56" rx="8" fill={`color-mix(in srgb, ${accent} 10%, var(--bg-surface))`} stroke={accent} strokeWidth="1.6" />
          <rect x="28" y="34" width="36" height="34" rx="5" fill="var(--bg-surface)" stroke={txActive ? 'var(--accent-ok)' : 'var(--border-subtle)'} />
          <text x="46" y="54" textAnchor="middle" fontSize="6.6" fill="var(--ink-primary)">DB</text>
          <rect x="72" y="34" width="36" height="34" rx="5" fill="var(--bg-surface)" stroke={txActive ? accent : 'var(--border-subtle)'} />
          <text x="90" y="54" textAnchor="middle" fontSize="6.2" fill={accent}>OUTBOX</text>
          <line x1="116" y1="51" x2="184" y2="51" stroke={accent} strokeWidth="1.8" className="ow-anim-dash" />
          <circle cx={120 + progress * 60} cy="51" r="3.6" fill={accent} />
          <rect x="184" y="34" width="58" height="34" rx="7" fill="var(--bg-surface)" stroke="var(--accent-ok)" strokeWidth="1.6" />
          <text x="213" y="54" textAnchor="middle" fontSize="6.8" fill="var(--accent-ok)">{label(3, 'Broker')}</text>
        </>
      );
    }

    case 'saga': {
      const rollback = progress > 0.56;
      const sx = rollback ? 186 - ((progress - 0.56) / 0.44) * 140 : 46 + (progress / 0.56) * 140;
      return (
        <>
          {[0, 1, 2].map((i) => {
            const x = 32 + i * 74;
            return (
              <g key={i}>
                <rect x={x} y="32" width="48" height="28" rx="6" fill="var(--bg-surface)" stroke={rollback && i === 2 ? 'var(--accent-danger)' : 'var(--accent-ok)'} strokeWidth="1.5" />
                <text x={x + 24} y="49" textAnchor="middle" fontSize="6.6" fill="var(--ink-primary)">{label(i, `T${i + 1}`)}</text>
              </g>
            );
          })}
          <path d="M 196 66 Q 130 88 56 66" fill="none" stroke="var(--accent-danger)" strokeWidth="1.6" strokeDasharray="3 2" opacity={rollback ? 0.95 : 0.3} />
          <circle cx={sx} cy={rollback ? 72 : 46} r="4" fill={rollback ? 'var(--accent-danger)' : 'var(--accent-ok)'} />
        </>
      );
    }

    case 'dlq': {
      const badX = 112 + pulse * 68;
      return (
        <>
          <rect x="18" y="28" width="54" height="22" rx="5" fill="var(--bg-surface)" stroke="var(--accent-ok)" />
          <text x="45" y="42" textAnchor="middle" fontSize="6.5" fill="var(--ink-primary)">{label(0, 'Queue')}</text>
          <line x1="72" y1="39" x2="188" y2="39" stroke="var(--accent-ok)" strokeWidth="1.6" className="ow-anim-dash" />
          <rect x="188" y="28" width="54" height="22" rx="5" fill="var(--bg-surface)" stroke="var(--accent-ok)" />
          <text x="215" y="42" textAnchor="middle" fontSize="6.5" fill="var(--accent-ok)">OK</text>
          <path d="M 110 39 L 110 68 L 188 68" fill="none" stroke="var(--accent-danger)" strokeWidth="1.6" strokeDasharray="3 2" />
          <circle cx={badX} cy="68" r="3.4" fill="var(--accent-danger)" />
          <rect x="188" y="58" width="54" height="22" rx="5" fill="color-mix(in srgb, var(--accent-danger) 14%, var(--bg-surface))" stroke="var(--accent-danger)" strokeWidth="1.5" />
          <text x="215" y="72" textAnchor="middle" fontSize="6.8" fontWeight="700" fill="var(--accent-danger)">DLQ</text>
        </>
      );
    }

    case 'consistent-hashing': {
      const ang = progress * Math.PI * 2;
      const kx = 130 + Math.cos(ang) * 32;
      const ky = 52 + Math.sin(ang) * 32;
      return (
        <>
          <circle cx="130" cy="52" r="32" fill="none" stroke="var(--border-strong)" strokeWidth="2" />
          {[0, 2.05, 4.1].map((a, idx) => (
            <circle key={idx} cx={130 + Math.cos(a) * 32} cy={52 + Math.sin(a) * 32} r="5.5" fill={idx === step % 3 ? accent : 'var(--bg-surface)'} stroke={accent} strokeWidth="1.8" />
          ))}
          <circle cx={kx} cy={ky} r="3.2" fill="var(--accent-ok)" />
          <text x="130" y="55" textAnchor="middle" fontSize="7" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">Ring</text>
        </>
      );
    }

    case 'crdts': {
      const merge = easeBlend(progress);
      return (
        <>
          <rect x={28 + merge * 54} y="30" width="56" height="24" rx="6" fill="var(--bg-surface)" stroke={accent} strokeWidth="1.6" />
          <text x={56 + merge * 54} y="45" textAnchor="middle" fontSize="6.6" fill="var(--ink-primary)">A: +x</text>
          <rect x={176 - merge * 54} y="54" width="56" height="24" rx="6" fill="var(--bg-surface)" stroke="var(--accent-ok)" strokeWidth="1.6" />
          <text x={204 - merge * 54} y="69" textAnchor="middle" fontSize="6.6" fill="var(--ink-primary)">B: +y</text>
          <text x="130" y="88" textAnchor="middle" fontSize="7" fontFamily="var(--font-mono)" fill={merge > 0.7 ? 'var(--accent-ok)' : 'var(--ink-muted)'}>
            {merge > 0.7 ? '{x, y} CONVERGED' : 'offline edits'}
          </text>
        </>
      );
    }

    case 'delivery-semantics': {
      const dedupX = 48 + progress * 156;
      return (
        <>
          <line x1="28" y1="42" x2="232" y2="42" stroke={accent} strokeWidth="1.5" className="ow-anim-dash" />
          <circle cx={Math.min(130, dedupX)} cy="42" r="3.6" fill={accent} />
          <circle cx={Math.min(130, Math.max(28, dedupX - 18))} cy="42" r="3.6" fill="var(--accent-warn)" />
          <rect x="108" y="28" width="52" height="28" rx="6" fill={`color-mix(in srgb, ${accent} 16%, var(--bg-surface))`} stroke={accent} strokeWidth="1.6" />
          <text x="134" y="45" textAnchor="middle" fontSize="6.6" fontWeight="600" fill={accent}>DEDUP</text>
          <rect x="188" y="28" width="50" height="28" rx="6" fill="var(--bg-surface)" stroke="var(--accent-ok)" strokeWidth="1.6" />
          <text x="213" y="45" textAnchor="middle" fontSize="6.6" fill="var(--accent-ok)">ONCE</text>
          <text x="130" y="76" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">at-least-once + idempotent</text>
        </>
      );
    }

    case 'sharding-partitioning': {
      const pIdx = step % 3;
      return (
        <>
          <rect x="20" y="24" width="90" height="58" rx="7" fill="var(--bg-surface)" stroke="var(--border-strong)" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x="28" y={32 + i * 16} width="74" height="12" rx="3" fill={i === pIdx ? accent : 'var(--bg-subtle)'} opacity={i === pIdx ? 0.85 : 0.7} />
          ))}
          <text x="65" y="90" textAnchor="middle" fontSize="6.5" fill="var(--ink-muted)">Partition (1 DB)</text>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={136 + i * 38} y="30" width="32" height="46" rx="6" fill="var(--bg-surface)" stroke={i === pIdx ? 'var(--accent-ok)' : accent} strokeWidth="1.6" />
              <text x={152 + i * 38} y="56" textAnchor="middle" fontSize="6.4" fontFamily="var(--font-mono)" fill="var(--ink-primary)">{`S${i + 1}`}</text>
            </g>
          ))}
          <text x="190" y="90" textAnchor="middle" fontSize="6.5" fill="var(--ink-muted)">Shard (N Nodes)</text>
        </>
      );
    }

    case 'canary-deploy': {
      const pct = Math.round(5 + pulse * 45);
      return (
        <>
          <rect x="18" y="38" width="52" height="24" rx="6" fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <text x="44" y="53" textAnchor="middle" fontSize="6.8" fill="var(--ink-primary)">LB</text>
          <path d="M 70 46 Q 124 28 178 32" fill="none" stroke="var(--ink-muted)" strokeWidth="2.4" />
          <path d="M 70 54 Q 124 72 178 68" fill="none" stroke="var(--accent-ok)" strokeWidth={1.2 + (pct / 50) * 2.2} className="ow-anim-dash" />
          <rect x="178" y="20" width="64" height="24" rx="6" fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <text x="210" y="35" textAnchor="middle" fontSize="6.6" fill="var(--ink-secondary)">{`v1 · ${100 - pct}%`}</text>
          <rect x="178" y="56" width="64" height="24" rx="6" fill="color-mix(in srgb, var(--accent-ok) 16%, var(--bg-surface))" stroke="var(--accent-ok)" strokeWidth="1.6" />
          <text x="210" y="71" textAnchor="middle" fontSize="6.6" fontWeight="700" fill="var(--accent-ok)">{`v2 · ${pct}%`}</text>
        </>
      );
    }

    case 'cqrs': {
      return (
        <>
          <rect x="20" y="22" width="64" height="24" rx="6" fill="var(--bg-surface)" stroke={accent} strokeWidth="1.6" />
          <text x="52" y="37" textAnchor="middle" fontSize="6.8" fontWeight="600" fill={accent}>CMD Write</text>
          <line x1="84" y1="34" x2="180" y2="34" stroke={accent} strokeWidth="1.8" className="ow-anim-dash" />
          <rect x="180" y="22" width="60" height="24" rx="6" fill={`color-mix(in srgb, ${accent} 14%, var(--bg-surface))`} stroke={accent} />
          <text x="210" y="37" textAnchor="middle" fontSize="6.6" fill="var(--ink-primary)">Write DB</text>
          <line x1="210" y1="46" x2="210" y2="60" stroke="var(--ink-muted)" strokeWidth="1.3" strokeDasharray="2 2" />
          <rect x="20" y="60" width="64" height="24" rx="6" fill="var(--bg-surface)" stroke="var(--accent-ok)" strokeWidth="1.6" />
          <text x="52" y="75" textAnchor="middle" fontSize="6.8" fontWeight="600" fill="var(--accent-ok)">QRY Read</text>
          <line x1="84" y1="72" x2="180" y2="72" stroke="var(--accent-ok)" strokeWidth="1.8" className="ow-anim-dash" />
          <rect x="180" y="60" width="60" height="24" rx="6" fill="color-mix(in srgb, var(--accent-ok) 14%, var(--bg-surface))" stroke="var(--accent-ok)" />
          <text x="210" y="75" textAnchor="middle" fontSize="6.6" fill="var(--ink-primary)">Read View</text>
          <circle cx={90 + pulse * 86} cy="34" r="2.8" fill={accent} />
        </>
      );
    }

    case 'rate-limit-bucket': {
      const level = 22 + pulse * 26;
      return (
        <>
          <rect x="44" y="26" width="52" height="50" rx="6" fill="var(--bg-stage)" stroke={accent} strokeWidth="1.8" />
          <rect x="48" y={72 - level} width="44" height={level} rx="3" fill={accent} opacity="0.78" />
          <text x="70" y="88" textAnchor="middle" fontSize="6.6" fill="var(--ink-muted)">Token</text>
          <rect x="164" y="26" width="52" height="50" rx="6" fill="var(--bg-stage)" stroke="var(--accent-ok)" strokeWidth="1.8" />
          <rect x="168" y="44" width="44" height="28" rx="3" fill="var(--accent-ok)" opacity="0.65" />
          <circle cx="190" cy={76 + pulse * 10} r="2.6" fill="var(--accent-ok)" />
          <text x="190" y="88" textAnchor="middle" fontSize="6.6" fill="var(--ink-muted)">Leaky</text>
        </>
      );
    }

    default:
      return null;
  }
}

function easeBlend(t: number): number {
  const c = Math.max(0, Math.min(1, t < 0.5 ? t * 2 : (1 - t) * 2));
  return c * c * (3 - 2 * c);
}
