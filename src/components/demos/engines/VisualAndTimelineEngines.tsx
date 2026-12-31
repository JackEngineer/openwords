import { useState } from 'react';
import type { DemoSpec } from '@/schema/term';
import type { DemoRenderProps } from '../DemoStage';
import { DemoControlBar, DemoSwitch } from '../primitives';
import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';
import { DistributedSystemsTopology } from './DistributedSystemsDemos';
import { SecurityGuardVisual } from './SecurityAndGrowthDemos';
import { TimelineExtendedTrackBar } from './VisualCinemaExtendedDemos';

export { VisualShaderEngine } from './VisualShaderEngine';

type TimelineTracksSpec = Extract<DemoSpec, { engine: 'timeline-tracks' }>;
type NetworkFlowSpec = Extract<DemoSpec, { engine: 'network-flow' }>;
type StateGuardSpec = Extract<DemoSpec, { engine: 'state-guard' }>;

/** 6. 多轨时间轴引擎：8 种剪辑、预测、回滚、并发过渡与编排时序 */
export function TimelineTracksEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: TimelineTracksSpec }) {
  const progress = useDemoProgress(playing, cycle, 3200, 0.56);
  const isDetail = mode === 'detail';
  const playheadPct =
    spec.variant === 'rollback' && progress > 0.52 && progress < 0.68
      ? 68 - ((progress - 0.52) / 0.16) * 28
      : 10 + progress * 82;

  const renderTrackBar = (i: number) => {
    switch (spec.variant) {
      case 'shared-element':
      case 'scroll-linked':
      case 'speed-ramp':
        return <TimelineExtendedTrackBar spec={spec} accent={accent} i={i} playing={playing} cycle={cycle} />;

      case 'jump-cut':
        if (i === 0) {
          return (
            <>
              <div className="absolute top-0.5 bottom-0.5 left-[4%] w-[28%] rounded-xs bg-[var(--ink-primary)] opacity-80" />
              <div className="absolute top-0.5 bottom-0.5 left-[34%] w-[14%] rounded-xs border border-dashed border-[var(--accent-danger)] opacity-55" />
              <div className="absolute top-0.5 bottom-0.5 left-[50%] w-[36%] rounded-xs bg-[var(--ink-primary)] opacity-80" />
            </>
          );
        }
        return (
          <div
            className="absolute top-0.5 bottom-0.5 rounded-xs"
            style={{
              left: '4%',
              width: i === 1 ? '42%' : '68%',
              backgroundColor: i === 2 ? accent : 'var(--ink-muted)',
              opacity: i === 1 ? 0.45 : 0.9,
            }}
          />
        );

      case 'ab-roll':
        if (i === 1) {
          // 连续不断的音频底轨
          return <div className="absolute top-0.5 bottom-0.5 left-[4%] w-[90%] rounded-xs bg-[var(--accent-ok)] opacity-80" />;
        }
        if (i === 0) {
          return (
            <>
              <div className="absolute top-0.5 bottom-0.5 left-[4%] w-[32%] rounded-xs bg-[var(--ink-primary)] opacity-85" />
              <div className="absolute top-0.5 bottom-0.5 left-[66%] w-[28%] rounded-xs bg-[var(--ink-primary)] opacity-85" />
            </>
          );
        }
        return <div className="absolute top-0.5 bottom-0.5 left-[34%] w-[34%] rounded-xs" style={{ backgroundColor: accent }} />;

      case 'cold-open':
        return (
          <div
            className="absolute top-0.5 bottom-0.5 rounded-xs"
            style={{
              left: i === 1 ? '2%' : i === 0 ? '28%' : '42%',
              width: i === 1 ? '24%' : i === 0 ? '12%' : '52%',
              backgroundColor: i === 1 ? accent : i === 0 ? 'var(--ink-muted)' : 'var(--ink-primary)',
              opacity: i === 0 ? 0.35 : 0.9,
            }}
          />
        );

      case 'prediction':
        return (
          <div
            className="absolute top-0.5 bottom-0.5 rounded-xs"
            style={{
              left: i === 0 ? '6%' : i === 1 ? '8%' : '32%',
              width: i === 0 ? '18%' : '56%',
              backgroundColor: i === 1 ? accent : i === 2 ? 'var(--accent-ok)' : 'var(--ink-primary)',
              opacity: 0.88,
            }}
          />
        );

      case 'rollback':
        return (
          <div
            className="absolute top-0.5 bottom-0.5 rounded-xs"
            style={{
              left: i === 0 ? '6%' : i === 1 ? '44%' : '44%',
              width: i === 0 ? '62%' : i === 1 ? '16%' : '44%',
              backgroundColor: i === 1 ? 'var(--accent-warn)' : i === 2 ? accent : 'var(--ink-primary)',
              opacity: 0.88,
            }}
          />
        );

      case 'async-ui':
        if (i === 0) {
          return (
            <div className="flex h-full items-center gap-3 px-2">
              {[14, 38, 64, 86].map((p) => (
                <span key={p} className="h-2.5 w-2.5 rounded-full bg-[var(--accent-ok)]" />
              ))}
            </div>
          );
        }
        return (
          <div
            className="absolute top-0.5 bottom-0.5 rounded-xs"
            style={{
              left: i === 1 ? '18%' : '4%',
              width: i === 1 ? '54%' : '90%',
              backgroundColor: i === 1 ? accent : 'var(--ink-muted)',
              opacity: i === 1 ? 0.88 : 0.4,
            }}
          />
        );

      case 'match-cut':
        return (
          <div
            className="absolute top-0.5 bottom-0.5 rounded-xs"
            style={{
              left: i === 0 ? '4%' : i === 1 ? '46%' : '50%',
              width: i === 0 ? '46%' : i === 1 ? '8%' : '46%',
              backgroundColor: i === 1 ? 'var(--accent-ok)' : i === 2 ? accent : 'var(--ink-primary)',
              opacity: 0.88,
            }}
          />
        );

      case 'workflow':
      default:
        return (
          <div
            className="absolute top-0.5 bottom-0.5 rounded-xs"
            style={{
              left: i === 0 ? '6%' : i === 1 ? '34%' : '56%',
              width: i === 0 ? '28%' : i === 1 ? '28%' : '34%',
              backgroundColor: i === 2 ? 'var(--accent-warn)' : i === 1 ? accent : 'var(--accent-ok)',
              opacity: 0.88,
            }}
          />
        );
    }
  };

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-2xl gap-3' : 'h-full justify-center px-3 py-2'}`}>
      <div className="relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[0_1px_0_0_var(--ring-highlight)_inset]">
        {/* 平滑流光播放头 */}
        <div
          className="pointer-events-none absolute top-2 bottom-2 z-10 w-0.5 rounded-full"
          style={{ left: `${playheadPct}%`, backgroundColor: accent }}
          aria-hidden="true"
        />
        <div className="space-y-2">
          {spec.tracks.map((track, i) => (
            <div key={track} className="flex items-center gap-2">
              <span className={`${isDetail ? 'w-32 text-[11px]' : 'w-21 text-[9.5px]'} truncate font-medium text-[var(--ink-secondary)]`}>
                {track}
              </span>
              <div className="relative h-5 flex-1 overflow-hidden rounded-md bg-[var(--bg-stage)]">
                {renderTrackBar(i)}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2.5 flex items-center justify-between font-code text-[10px] text-[var(--ink-muted)]">
          <span style={{ color: accent }}>{spec.marker}</span>
          <span>{spec.metric}</span>
        </div>
      </div>
    </div>
  );
}

/** 7. 网络与拓扑流引擎：18 种扇出、双层控制面、缓存短路、幂等收敛与自愈拓扑 */
export function NetworkFlowEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: NetworkFlowSpec }) {
  const step = useDemoStep(playing, cycle, spec.nodes.length, 1050, 1);
  const progress = useDemoProgress(playing, cycle, 2800, 0.54);
  const isDetail = mode === 'detail';
  const pulse = pingPong(progress);

  const renderTopology = () => {
    switch (spec.variant) {
      case 'swr':
      case 'prefetch-intent':
      case 'backpressure':
      case 'circuit-breaker':
      case 'bulkhead':
      case 'outbox':
      case 'saga':
      case 'dlq':
      case 'consistent-hashing':
      case 'crdts':
      case 'delivery-semantics':
      case 'sharding-partitioning':
      case 'canary-deploy':
      case 'cqrs':
      case 'rate-limit-bucket':
        return (
          <DistributedSystemsTopology
            spec={spec}
            accent={accent}
            playing={playing}
            cycle={cycle}
            isDetail={isDetail}
          />
        );

      case 'query-fanout':
      case 'single-source':
      case 'routing':
      case 'io-compute':
      case 'shadow-quorum':
      case 'swarm-it': {
        // 1 -> N 扇出与分流拓扑
        const targets = spec.nodes.slice(1);
        const root = spec.nodes[0] ?? 'Root';
        return (
          <>
            <rect x="16" y="34" width="54" height="30" rx="7" fill={`color-mix(in srgb, ${accent} 16%, var(--bg-surface))`} stroke={accent} strokeWidth="1.6" />
            <text x="43" y="52" textAnchor="middle" fontSize="7" fontWeight="600" fill="var(--ink-primary)">
              {root.length > 7 ? `${root.slice(0, 6)}…` : root}
            </text>
            {targets.map((tNode, idx) => {
              const count = targets.length;
              const ty = count === 1 ? 49 : 22 + (idx / Math.max(count - 1, 1)) * 56;
              const isShadow = spec.variant === 'shadow-quorum' && idx > 0;
              const px = 70 + progress * 104;
              const py = 49 + (ty - 49) * progress;
              return (
                <g key={tNode}>
                  <path
                    d={`M 70 49 C 110 49, 130 ${ty}, 174 ${ty}`}
                    fill="none"
                    stroke={isShadow ? 'var(--ink-muted)' : accent}
                    strokeWidth={idx === step % count ? 2 : 1.3}
                    strokeDasharray={isShadow ? '3 3' : undefined}
                  />
                  <circle cx={px} cy={py} r="2.8" fill={isShadow ? 'var(--ink-muted)' : accent} />
                  <rect x="174" y={ty - 11} width="72" height="22" rx="6" fill="var(--bg-surface)" stroke={idx === step % count ? accent : 'var(--border-subtle)'} strokeWidth="1.4" />
                  <text x="210" y={ty + 2.5} textAnchor="middle" fontSize="6.8" fill="var(--ink-primary)">
                    {tNode.length > 9 && !isDetail ? `${tNode.slice(0, 8)}…` : tNode}
                  </text>
                </g>
              );
            })}
          </>
        );
      }

      case 'control-data': {
        // 上下双层解耦：控制面配置下发 vs 数据面高速直通
        const packetX = 32 + progress * 196;
        return (
          <>
            <rect x="74" y="18" width="112" height="22" rx="6" fill="var(--bg-surface)" stroke="var(--border-strong)" strokeDasharray="3 2" />
            <text x="130" y="31.5" textAnchor="middle" fontSize="7.2" fill="var(--ink-secondary)">{spec.nodes[0]}</text>
            <line x1="130" y1="40" x2="130" y2="62" stroke={accent} strokeWidth="1.4" className="ow-anim-dash" />
            <rect x="24" y="62" width="212" height="24" rx="7" fill={`color-mix(in srgb, ${accent} 14%, var(--bg-surface))`} stroke={accent} strokeWidth="1.8" />
            <circle cx={packetX} cy="74" r="4" fill={accent} />
            <text x="130" y="77" textAnchor="middle" fontSize="7.4" fontWeight="600" fill="var(--ink-primary)">
              {spec.nodes[2] ?? spec.nodes[1]}
            </text>
          </>
        );
      }

      case 'idempotency':
      case 'observability': {
        // N -> 1 汇聚去重/根因关联拓扑
        const inputs = spec.variant === 'idempotency' ? ['req #1', 'req #1', 'req #1'] : spec.nodes.slice(0, 3);
        const sink = spec.nodes[spec.nodes.length - 1] ?? 'Result';
        return (
          <>
            {inputs.map((inp, idx) => {
              const iy = 24 + idx * 25;
              return (
                <g key={`${inp}-${idx}`}>
                  <rect x="14" y={iy - 9} width="58" height="18" rx="5" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
                  <text x="43" y={iy + 2.5} textAnchor="middle" fontSize="6.6" fill="var(--ink-secondary)">
                    {inp.length > 8 ? `${inp.slice(0, 7)}…` : inp}
                  </text>
                  <path d={`M 72 ${iy} C 102 ${iy}, 108 49, 126 49`} fill="none" stroke="var(--border-strong)" strokeWidth="1.3" className="ow-anim-dash" />
                </g>
              );
            })}
            <circle cx="136" cy="49" r="13" fill={`color-mix(in srgb, ${accent} 20%, var(--bg-surface))`} stroke={accent} strokeWidth="1.8" />
            <line x1="149" y1="49" x2="182" y2="49" stroke="var(--accent-ok)" strokeWidth="2.2" />
            <rect x="182" y="35" width="64" height="28" rx="7" fill="var(--bg-surface)" stroke="var(--accent-ok)" strokeWidth="1.8" />
            <text x="214" y="52" textAnchor="middle" fontSize="7" fontWeight="600" fill="var(--accent-ok)">
              {sink.length > 8 ? `${sink.slice(0, 7)}…` : sink}
            </text>
          </>
        );
      }

      case 'semantic-cache':
      case 'prompt-cache': {
        // 缓存命中绿色短路回环
        return (
          <>
            <rect x="18" y="36" width="56" height="28" rx="7" fill="var(--bg-surface)" stroke="var(--border-strong)" />
            <text x="46" y="53" textAnchor="middle" fontSize="7" fill="var(--ink-primary)">{spec.nodes[0]?.slice(0, 7)}</text>
            <rect x="98" y="32" width="68" height="36" rx="8" fill="color-mix(in srgb, var(--accent-ok) 16%, var(--bg-surface))" stroke="var(--accent-ok)" strokeWidth="2" />
            <text x="132" y="49" textAnchor="middle" fontSize="7.2" fontWeight="700" fill="var(--accent-ok)">CACHE HIT</text>
            <text x="132" y="60" textAnchor="middle" fontSize="6.5" fill="var(--ink-secondary)">{spec.nodes[1]?.slice(0, 8)}</text>
            {/* 短路快速返回弧线 */}
            <path d="M 74 44 L 98 44" stroke={accent} strokeWidth="2" />
            <path d="M 110 68 Q 78 88 46 66" fill="none" stroke="var(--accent-ok)" strokeWidth="2" className="ow-anim-dash" />
            {/* 右侧被省去的大模型重推理灰显 */}
            <rect x="190" y="36" width="54" height="28" rx="7" fill="var(--bg-stage)" stroke="var(--border-subtle)" strokeDasharray="3 2" opacity="0.5" />
            <text x="217" y="53" textAnchor="middle" fontSize="6.8" fill="var(--ink-muted)">{spec.nodes[spec.nodes.length - 1]?.slice(0, 7)}</text>
          </>
        );
      }

      case 'local-first': {
        const loopAng = progress * Math.PI * 2;
        return (
          <>
            {/* 左侧本地高速闭环 + 右侧后台云同步 */}
            <rect x="18" y="34" width="54" height="32" rx="7" fill="var(--bg-surface)" stroke={accent} strokeWidth="1.8" />
            <text x="45" y="53" textAnchor="middle" fontSize="7" fontWeight="600" fill="var(--ink-primary)">{spec.nodes[0]}</text>
            <rect x="96" y="34" width="56" height="32" rx="7" fill={`color-mix(in srgb, ${accent} 16%, var(--bg-surface))`} stroke={accent} strokeWidth="1.8" />
            <text x="124" y="53" textAnchor="middle" fontSize="7" fontWeight="600" fill={accent}>&lt; 5ms</text>
            <circle cx={84 + Math.cos(loopAng) * 12} cy={50 + Math.sin(loopAng) * 9} r="3.2" fill={accent} />
            <line x1="152" y1="50" x2="188" y2="50" stroke="var(--ink-muted)" strokeWidth="1.4" className="ow-anim-dash" />
            <rect x="188" y="36" width="54" height="28" rx="7" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <text x="215" y="53" textAnchor="middle" fontSize="6.8" fill="var(--ink-secondary)">{spec.nodes[3]?.slice(0, 7)}</text>
          </>
        );
      }

      case 'chaos':
      case 'warm-rollback':
      case 'durable': {
        // 主链路故障注入/中断 -> 旁路热备/检查点自愈续跑
        return (
          <>
            <rect x="16" y="38" width="52" height="26" rx="6" fill="var(--bg-surface)" stroke="var(--accent-ok)" strokeWidth="1.6" />
            <text x="42" y="54" textAnchor="middle" fontSize="6.8" fill="var(--ink-primary)">{spec.nodes[0]?.slice(0, 7)}</text>
            {/* 故障节点 */}
            <rect x="102" y="22" width="56" height="24" rx="6" fill="var(--bg-surface)" stroke="var(--accent-danger)" strokeDasharray="3 2" />
            <text x="130" y="37" textAnchor="middle" fontSize="6.8" fill="var(--accent-danger)">✕ {spec.nodes[1]?.slice(0, 6)}</text>
            {/* 自愈/热备旁路 */}
            <path d="M 68 54 Q 130 88 190 54" fill="none" stroke={accent} strokeWidth="2.2" className="ow-anim-dash" />
            <rect x="190" y="38" width="54" height="26" rx="6" fill={`color-mix(in srgb, ${accent} 16%, var(--bg-surface))`} stroke={accent} strokeWidth="1.8" />
            <text x="217" y="54" textAnchor="middle" fontSize="6.8" fontWeight="600" fill="var(--ink-primary)">
              {spec.nodes[spec.nodes.length - 1]?.slice(0, 7)}
            </text>
          </>
        );
      }

      case 'mcp-a2a':
      case 'planner-exec':
      case 'event-source':
      case 'liveness':
      default: {
        const count = spec.nodes.length;
        const orbX = 32 + pulse * 196;
        return (
          <>
            <line x1="32" y1="48" x2="228" y2="48" stroke="var(--border-strong)" strokeWidth="1.6" className="ow-anim-dash" />
            {spec.variant === 'planner-exec' && (
              <path d="M 218 62 Q 130 88 42 62" fill="none" stroke={accent} strokeWidth="1.3" strokeDasharray="3 2" opacity="0.7" />
            )}
            <circle cx={orbX} cy="48" r="4.5" fill={accent} />
            {spec.nodes.map((node, i) => {
              const x = 32 + (i / Math.max(count - 1, 1)) * 196;
              const active = i === step;
              return (
                <g key={node}>
                  <rect
                    x={x - 23}
                    y="31"
                    width="46"
                    height="34"
                    rx="8"
                    fill={active ? `color-mix(in srgb, ${accent} 16%, var(--bg-surface))` : 'var(--bg-surface)'}
                    stroke={active ? accent : 'var(--border-subtle)'}
                    strokeWidth={active ? 1.8 : 1.2}
                  />
                  <circle cx={x} cy="48" r={active ? 4 : 2.6} fill={active ? accent : 'var(--ink-muted)'} />
                  <text
                    x={x}
                    y="80"
                    textAnchor="middle"
                    fontSize={isDetail ? '7.4' : '6.6'}
                    fill={active ? 'var(--ink-primary)' : 'var(--ink-secondary)'}
                    fontWeight={active ? '600' : '400'}
                  >
                    {node.length > 6 && !isDetail ? `${node.slice(0, 5)}…` : node}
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
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-2xl gap-3' : 'h-full justify-center px-2.5 py-2'}`}>
      <svg viewBox="0 0 260 98" className={`w-full ${isDetail ? 'max-h-[196px]' : 'h-[116px]'}`} role="img" aria-label={spec.edgeLabel}>
        <text x="130" y="13" textAnchor="middle" fontSize="7.2" fontWeight="500" fill="var(--ink-muted)">
          {spec.edgeLabel} · {spec.metric}
        </text>
        {renderTopology()}
      </svg>
    </div>
  );
}

/** 8. 状态与边界守卫引擎：15 种开关分流、类型收敛、状态机、脱敏掩码与安全边界机制 */
export function StateGuardEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
  locale,
}: DemoRenderProps & { spec: StateGuardSpec }) {
  const [phase, setPhase] = useState<'safe' | 'blocked'>('safe');
  const tick = useDemoStep(playing, cycle, 2, 1900, 0);
  const current = mode === 'detail' ? phase : tick === 0 ? 'safe' : 'blocked';
  const isDetail = mode === 'detail';

  const isSplitRouting = spec.variant === 'flags' || spec.variant === 'plural' || spec.variant === 'schema-version';

  const renderSpecialVisual = () => {
    switch (spec.variant) {
      case 'occ':
      case 'pessimistic-lock':
      case 'distributed-lock':
      case 'write-skew':
      case 'zero-trust':
      case 'defense-in-depth':
      case 'threat-modeling':
      case 'least-privilege':
      case 'rbac':
      case 'xss-guard':
      case 'csrf-guard':
      case 'ssrf-guard':
      case 'sql-injection-guard':
      case 'secrets-management':
      case 'sbom':
      case 'vex':
      case 'non-root-containers':
      case 'image-signing':
      case 'zero-knowledge-proof-zkp':
      case 'fail-closed-fail-safe-defaults':
      case 'attack-surface':
      case 'secure-by-default':
        return (
          <SecurityGuardVisual
            spec={spec}
            accent={accent}
            current={current}
            playing={playing}
            cycle={cycle}
          />
        );

      case 'trifecta':
        return (
          <svg viewBox="0 0 240 68" className="w-full h-[64px]" aria-hidden="true">
            <circle cx="96" cy="30" r="18" fill={accent} fillOpacity="0.16" stroke={accent} strokeWidth="1.5" />
            <circle cx="120" cy="30" r="18" fill="var(--accent-warn)" fillOpacity="0.16" stroke="var(--accent-warn)" strokeWidth="1.5" />
            <circle
              cx={current === 'safe' ? 164 : 108}
              cy={current === 'safe' ? 30 : 42}
              r="18"
              fill={current === 'safe' ? 'var(--accent-ok)' : 'var(--accent-danger)'}
              fillOpacity="0.16"
              stroke={current === 'safe' ? 'var(--accent-ok)' : 'var(--accent-danger)'}
              strokeWidth="1.5"
              style={{ transition: 'cx 320ms ease, cy 320ms ease' }}
            />
          </svg>
        );

      case 'hierarchy':
        return (
          <div className="flex items-center justify-center gap-1 font-code text-[10px]">
            {['System', 'Dev', 'User', 'Tool'].map((lvl, i) => (
              <span
                key={lvl}
                className="rounded px-2 py-0.5 font-semibold"
                style={{
                  backgroundColor: i === 0 ? accent : 'var(--bg-subtle)',
                  color: i === 0 ? '#FFFFFF' : 'var(--ink-secondary)',
                }}
              >
                {lvl}
              </span>
            ))}
          </div>
        );

      case 'redaction':
        return (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-3 py-1 font-code text-[10.5px]">
            <span className="text-[var(--ink-muted)]">sk-9a8f21</span>
            <span>→</span>
            <span className="font-semibold text-[var(--accent-ok)]">sk-••••••</span>
          </div>
        );

      case 'state-machine':
      case 'impossible-state':
      case 'implicit-state-machines':
        return (
          <div className="flex items-center justify-center gap-1.5 font-code text-[10px]">
            {(spec.variant === 'implicit-state-machines' ? ['Draft', 'Paid', 'Refunded'] : ['Idle', 'Loading', 'Ready']).map((st, i) => (
              <span
                key={st}
                className="rounded-md border px-2 py-0.5"
                style={{
                  borderColor: i === 2 && current === 'safe' ? 'var(--accent-ok)' : 'var(--border-subtle)',
                  color: i === 2 && current === 'safe' ? 'var(--accent-ok)' : 'var(--ink-secondary)',
                }}
              >
                {st}
              </span>
            ))}
          </div>
        );

      case 'implicit-invariants':
        return (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-3 py-1 font-code text-[10px]">
            <span className="text-[var(--ink-secondary)]">INV: bal &gt;= 0</span>
            <span className={current === 'safe' ? 'font-semibold text-[var(--accent-ok)]' : 'font-semibold text-[var(--accent-danger)]'}>
              {current === 'safe' ? '✓ HOLDS' : '✕ VIOLATED'}
            </span>
          </div>
        );

      case 'lint-rule':
        return (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-3 py-1 font-code text-[10px]">
            <span className="text-[var(--ink-muted)]">no-raw-fetch</span>
            <span className={current === 'safe' ? 'font-semibold text-[var(--accent-ok)]' : 'font-semibold text-[var(--accent-danger)]'}>
              {current === 'safe' ? '✓ 0 errors' : '✕ AST error'}
            </span>
          </div>
        );

      default:
        return null;
    }
  };

  const badgeTag =
    spec.variant === 'flags'
      ? 'FLAG'
      : spec.variant === 'auth'
        ? 'AUTH'
        : spec.variant === 'hitl'
          ? 'HITL'
          : spec.variant === 'sandbox'
            ? 'BOX'
            : spec.variant === 'audit'
              ? 'LOG'
              : spec.variant === 'parse-boundary'
                ? 'PARSE'
                : spec.variant === 'injection' || spec.variant === 'guardrail'
                  ? 'SHIELD'
                  : 'GATE';

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-2xl gap-3.5' : 'h-full justify-center gap-1.5 px-3 py-2'}`}>
      {renderSpecialVisual()}

      <div className="grid grid-cols-3 items-center gap-2">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-2 text-center shadow-2xs">
          <div className="font-code text-[9.5px] text-[var(--ink-muted)]">INPUT</div>
          <div className={`${isDetail ? 'text-xs' : 'text-[10.5px]'} mt-0.5 line-clamp-2 font-medium text-[var(--ink-primary)]`}>
            {spec.inputLabel}
          </div>
        </div>

        <div
          className="rounded-xl border-2 px-2 py-2 text-center"
          style={{
            borderColor: accent,
            backgroundColor: `color-mix(in srgb, ${accent} 11%, var(--bg-surface))`,
          }}
        >
          <div className="font-code text-[9.5px] font-semibold" style={{ color: accent }}>
            {badgeTag}
          </div>
          <div className={`${isDetail ? 'text-xs' : 'text-[10.5px]'} mt-0.5 line-clamp-2 font-semibold text-[var(--ink-primary)]`}>
            {spec.gateLabel}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div
            className="rounded-lg border px-2 py-1 text-[10px] font-medium transition-all"
            style={{
              borderColor: isSplitRouting ? accent : 'var(--accent-ok)',
              color: isSplitRouting ? accent : 'var(--accent-ok)',
              backgroundColor: 'var(--bg-surface)',
              opacity: current === 'safe' ? 1 : 0.45,
            }}
          >
            {isSplitRouting ? '↗ ' : '✓ '}
            {spec.safeLabel}
          </div>
          <div
            className="rounded-lg border px-2 py-1 text-[10px] font-medium transition-all"
            style={{
              borderColor: spec.variant === 'flags' ? 'var(--border-strong)' : 'var(--accent-danger)',
              color: spec.variant === 'flags' ? 'var(--ink-secondary)' : 'var(--accent-danger)',
              backgroundColor: 'var(--bg-surface)',
              opacity: current === 'blocked' ? 1 : 0.45,
            }}
          >
            {spec.variant === 'flags' ? '→ ' : '✕ '}
            {spec.blockedLabel}
          </div>
        </div>
      </div>

      {isDetail && (
        <DemoControlBar>
          <DemoSwitch
            accent={accent}
            value={phase}
            onChange={setPhase}
            options={[
              {
                value: 'safe',
                label:
                  spec.variant === 'flags'
                    ? locale === 'zh'
                      ? '命中灰度组'
                      : 'Canary cohort'
                    : locale === 'zh'
                      ? '模拟合法路径'
                      : 'Valid path',
                tone: spec.variant === 'flags' ? 'accent' : 'ok',
              },
              {
                value: 'blocked',
                label:
                  spec.variant === 'flags'
                    ? locale === 'zh'
                      ? '稳定基线组'
                      : 'Stable cohort'
                    : locale === 'zh'
                      ? '模拟拦截路径'
                      : 'Blocked path',
                tone: spec.variant === 'flags' ? 'neutral' : 'danger',
              },
            ]}
          />
          <span className="font-code text-xs text-[var(--ink-muted)]">{spec.gateLabel}</span>
        </DemoControlBar>
      )}
    </div>
  );
}
