import { useId, useState } from 'react';
import type { DemoSpec } from '@/schema/term';
import type { DemoRenderProps } from '../DemoStage';
import { DemoControlBar, DemoSwitch } from '../primitives';
import { easeInOutCubic, pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';
import { UiUxExtendedMicroUi } from './UiUxExtendedDemos';
import { SpatialCompositionScene, SpringPhysicsScene } from './VisualCinemaExtendedDemos';

type MotionPhysicsSpec = Extract<DemoSpec, { engine: 'motion-physics' }>;
type GameLoopSpec = Extract<DemoSpec, { engine: 'game-loop' }>;
type SpatialStageSpec = Extract<DemoSpec, { engine: 'spatial-stage' }>;
type UiCompareSpec = Extract<DemoSpec, { engine: 'ui-compare' }>;

function quadAt(p0: number, p1: number, p2: number, t: number): number {
  const inv = 1 - t;
  return inv * inv * p0 + 2 * inv * t * p1 + t * t * p2;
}

/** 1. 运动与物理引擎：13 种精确物理手感与对抗机制 */
export function MotionPhysicsEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
  locale,
}: DemoRenderProps & { spec: MotionPhysicsSpec }) {
  const uid = useId().replace(/:/g, '');
  const [showAfter, setShowAfter] = useState(true);
  const progress = useDemoProgress(playing, cycle, 2800, 0.58);
  const isDetail = mode === 'detail';
  const active = isDetail ? showAfter : true;
  const t = easeInOutCubic((progress * 1.18) % 1);
  const pulse = pingPong(progress);

  const renderPhysicsScene = () => {
    switch (spec.variant) {
      case 'spring-physics':
        return <SpringPhysicsScene accent={accent} active={active} playing={playing} cycle={cycle} />;

      case 'hit-confirm': {
        const hitPhase = (progress * 1.4) % 1;
        const hitBurst = hitPhase > 0.22 && hitPhase < 0.85;
        const burstT = hitBurst ? (hitPhase - 0.22) / 0.63 : 0;
        return (
          <>
            {/* 靶标与血条 */}
            <circle cx="136" cy="54" r="20" fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth="1.6" />
            <circle cx="136" cy="54" r="11" fill={active && hitBurst ? `color-mix(in srgb, ${accent} 24%, var(--bg-surface))` : 'var(--bg-subtle)'} stroke={active ? accent : 'var(--ink-muted)'} strokeWidth="1.5" />
            {/* 射击弹道线 */}
            <line x1="32" y1="54" x2="124" y2="54" stroke={active ? accent : 'var(--ink-muted)'} strokeWidth="1.6" strokeDasharray="4 3" />
            <circle cx={32 + easeInOutCubic(Math.min(1, hitPhase / 0.24)) * 96} cy="54" r="3.5" fill={active ? accent : 'var(--ink-muted)'} />
            {active && hitBurst && (
              <g>
                {/* 45° X 命中叉标 */}
                <line x1="125" y1="43" x2="131" y2="49" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
                <line x1="147" y1="43" x2="141" y2="49" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
                <line x1="125" y1="65" x2="131" y2="59" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
                <line x1="147" y1="65" x2="141" y2="59" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
                {/* 声波扩散环 */}
                <circle cx="136" cy="54" r={14 + burstT * 22} fill="none" stroke={accent} strokeWidth="1.5" opacity={1 - burstT} />
                {/* 伤害跳字 */}
                <text x="166" y={46 - burstT * 16} fontSize="10" fontWeight="700" fill={accent} opacity={1 - burstT * 0.6}>
                  -48
                </text>
              </g>
            )}
            <rect x="114" y="82" width="44" height="4" rx="2" fill="var(--bg-subtle)" />
            <rect x="114" y="82" width={hitBurst ? 26 : 38} height="4" rx="2" fill={active ? accent : 'var(--ink-muted)'} />
          </>
        );
      }

      case 'compensation': {
        const targetX = 132 + pulse * 44;
        const serverGhostX = targetX - 28;
        return (
          <>
            <line x1="20" y1="88" x2="220" y2="88" stroke="var(--border-subtle)" strokeWidth="1.2" />
            {/* 开枪者 */}
            <circle cx="34" cy="56" r="7" fill="var(--ink-primary)" />
            {/* 服务器延迟残影 */}
            <circle cx={serverGhostX} cy="56" r="11" fill="none" stroke="var(--ink-muted)" strokeWidth="1.3" strokeDasharray="3 2" />
            {/* 客户端实时目标 */}
            <circle cx={targetX} cy="56" r="11" fill={`color-mix(in srgb, ${accent} 20%, var(--bg-surface))`} stroke={accent} strokeWidth="2" />
            {/* 射击判定线 */}
            <line x1="42" y1="56" x2={active ? targetX : serverGhostX + 26} y2={active ? 56 : 42} stroke={active ? accent : 'var(--accent-danger)'} strokeWidth="2" />
            {active && (
              <path
                d={`M ${targetX} 41 Q ${(targetX + serverGhostX) / 2} 25 ${serverGhostX} 41`}
                fill="none"
                stroke={accent}
                strokeWidth="1.4"
                strokeDasharray="3 2"
              />
            )}
          </>
        );
      }

      case 'momentum': {
        const x = 24 + t * 190;
        const y = x < 98 ? 40 + ((x - 24) / 74) * 42 : x < 140 ? 82 : 82 - Math.sin(((x - 140) / 74) * Math.PI) * (active ? 38 : 10);
        const speedPct = active ? 88 + pulse * 10 : x > 96 && x < 136 ? 18 : 62;
        return (
          <>
            <path d="M 20 40 L 98 84 L 140 84 L 154 74" fill="none" stroke="var(--border-strong)" strokeWidth="2" strokeLinecap="round" />
            <path d="M 24 38 L 98 80 Q 124 82 142 74 Q 178 32 214 66" fill="none" stroke={accent} strokeWidth={active ? 2.4 : 1.2} opacity={active ? 0.9 : 0.25} />
            <circle cx={x} cy={y - 5} r="6.5" fill={active ? accent : 'var(--ink-muted)'} />
            {/* 底部速度能量表 */}
            <rect x="24" y="96" width="192" height="5" rx="2.5" fill="var(--bg-subtle)" />
            <rect x="24" y="96" width={(speedPct / 100) * 192} height="5" rx="2.5" fill={active ? accent : 'var(--ink-muted)'} />
          </>
        );
      }

      case 'weight-transfer': {
        const x = 36 + pulse * 164;
        const dir = progress < 0.5 ? 1 : -1;
        const speed = Math.sin(progress * Math.PI * 2);
        const tilt = active ? Math.max(-18, Math.min(18, speed * 18 * dir)) : 0;
        return (
          <>
            <line x1="18" y1="86" x2="222" y2="86" stroke="var(--border-strong)" strokeWidth="1.6" />
            <g transform={`translate(${x} 84) rotate(${tilt})`}>
              <rect x="-11" y="-34" width="22" height="34" rx="6" fill={active ? accent : 'var(--ink-muted)'} />
              <circle cx="0" cy="-42" r="6.5" fill="var(--ink-primary)" />
              {active && (
                <line x1="0" y1="-17" x2={tilt * 0.9} y2="-17" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
              )}
            </g>
          </>
        );
      }

      case 'correction': {
        const jumpT = (progress * 1.25) % 1;
        const rawY = 92 - jumpT * 68;
        const blocked = !active && rawY < 58;
        const charY = blocked ? 58 + (58 - rawY) * 0.7 : rawY;
        const charX = active && rawY < 66 && rawY > 38 ? 102 + easeInOutCubic((66 - rawY) / 28) * 18 : active && rawY <= 38 ? 120 : 102;
        return (
          <>
            {/* 上方天花板砖块边缘 */}
            <rect x="34" y="38" width="74" height="14" rx="3" fill="var(--ink-primary)" opacity="0.86" />
            {/* 边缘导向圆弧提示 */}
            <path d="M 102 74 L 102 58 Q 104 44 120 34 L 120 22" fill="none" stroke={accent} strokeWidth="1.6" strokeDasharray="3 2" opacity={active ? 0.85 : 0.25} />
            <rect
              x={charX - 8}
              y={charY - 8}
              width="16"
              height="16"
              rx="4"
              fill={blocked ? 'var(--accent-danger)' : active ? accent : 'var(--ink-muted)'}
            />
          </>
        );
      }

      case 'drift': {
        const carX = active ? quadAt(30, 122, 206, t) : 30 + t * 138;
        const carY = active ? quadAt(86, 84, 28, t) : 86 - t * 12;
        return (
          <>
            {/* 弯道内外路肩 */}
            <path d="M 20 96 L 126 96 Q 168 96 196 56 L 222 22" fill="none" stroke="var(--border-strong)" strokeWidth="1.5" />
            <path d="M 20 68 L 104 68 Q 134 68 158 34 L 174 14" fill="none" stroke="var(--border-strong)" strokeWidth="1.5" />
            {/* 容错扇区 */}
            <path d="M 88 84 Q 138 84 188 30 L 166 22 Q 124 70 88 74 Z" fill={accent} opacity={active ? 0.16 : 0.05} />
            {/* 最优漂移切线 */}
            <path d="M 30 86 Q 122 84 206 28" fill="none" stroke={accent} strokeWidth={active ? 2.5 : 1.2} strokeLinecap="round" />
            {!active && (
              <line x1="30" y1="86" x2="168" y2="74" stroke="var(--accent-danger)" strokeWidth="1.8" strokeDasharray="4 3" />
            )}
            <circle cx={carX} cy={carY} r="5.5" fill={active ? accent : 'var(--accent-danger)'} />
          </>
        );
      }

      case 'active-ragdoll': {
        const impact = Math.sin(progress * Math.PI * 2);
        const sway = active ? impact * 16 : 52 + Math.abs(impact) * 22;
        return (
          <>
            <line x1="20" y1="88" x2="220" y2="88" stroke="var(--border-strong)" strokeWidth="1.6" />
            {/* 外力冲击箭头 */}
            <line x1="42" y1="52" x2="86" y2="52" stroke={accent} strokeWidth="2" className="ow-anim-dash" />
            {/* 铰接骨骼角色 */}
            <g transform="translate(124 88)">
              <line x1="-10" y1="0" x2="0" y2="-22" stroke="var(--ink-primary)" strokeWidth="2.6" strokeLinecap="round" />
              <line x1="12" y1="0" x2="0" y2="-22" stroke="var(--ink-primary)" strokeWidth="2.6" strokeLinecap="round" />
              <g transform={`translate(0 -22) rotate(${sway})`}>
                <line x1="0" y1="0" x2="0" y2="-24" stroke={active ? accent : 'var(--accent-danger)'} strokeWidth="3.2" strokeLinecap="round" />
                <circle cx="0" cy="-31" r="6" fill={active ? accent : 'var(--ink-muted)'} />
              </g>
              {active && (
                <path d="M -18 -14 A 18 18 0 0 1 18 -14" fill="none" stroke={accent} strokeWidth="1.4" strokeDasharray="2 2" />
              )}
            </g>
          </>
        );
      }

      case 'cancel': {
        const cursorX = 24 + progress * 192;
        const canceled = active && progress > 0.48;
        return (
          <>
            {/* 三段动作帧条 */}
            <rect x="24" y="34" width="44" height="12" rx="3" fill="var(--ink-secondary)" opacity="0.55" />
            <rect x="70" y="34" width="38" height="12" rx="3" fill={accent} />
            <rect x="110" y="34" width="98" height="12" rx="3" fill="var(--bg-subtle)" stroke="var(--border-strong)" strokeDasharray="3 2" opacity={active ? 0.45 : 0.95} />
            {active && (
              <>
                <line x1="110" y1="28" x2="110" y2="54" stroke="var(--accent-ok)" strokeWidth="2" />
                <rect x="112" y="52" width="84" height="12" rx="3" fill="var(--accent-ok)" opacity="0.88" />
              </>
            )}
            {/* 底部角色冲刺残影 */}
            <circle cx={canceled ? 112 + (progress - 0.48) * 185 : Math.min(112, 28 + progress * 160)} cy="82" r="6.5" fill={canceled ? 'var(--accent-ok)' : accent} />
            {canceled && (
              <>
                <circle cx={96 + (progress - 0.48) * 150} cy="82" r="5" fill="var(--accent-ok)" opacity="0.3" />
                <circle cx={104 + (progress - 0.48) * 168} cy="82" r="5.5" fill="var(--accent-ok)" opacity="0.5" />
              </>
            )}
            <line x1={cursorX} y1="28" x2={cursorX} y2="68" stroke="var(--ink-primary)" strokeWidth="1.2" opacity="0.5" />
          </>
        );
      }

      case 'wavedash': {
        const x = progress < 0.22 ? 32 + (progress / 0.22) * 20 : progress < 0.38 ? 52 + ((progress - 0.22) / 0.16) * 24 : 76 + easeInOutCubic((progress - 0.38) / 0.62) * 134;
        const y = progress < 0.22 ? 84 - (progress / 0.22) * 26 : progress < 0.38 ? 58 + ((progress - 0.22) / 0.16) * 26 : 84;
        return (
          <>
            <line x1="18" y1="88" x2="222" y2="88" stroke="var(--border-strong)" strokeWidth="1.6" />
            <path d="M 32 84 L 52 58 L 76 84 L 210 84" fill="none" stroke={accent} strokeWidth={active ? 2.6 : 1.2} strokeLinejoin="round" strokeLinecap="round" />
            {active && progress > 0.36 && (
              <path d={`M 74 85 L ${x - 8} 85`} stroke={accent} strokeWidth="5" strokeLinecap="round" opacity="0.22" />
            )}
            <rect x={(active ? x : 32 + progress * 90) - 7} y={(active ? y : 84) - 11} width="14" height="14" rx="3.5" fill={active ? accent : 'var(--ink-muted)'} />
          </>
        );
      }

      case 'whiff': {
        const phase = progress;
        const whiffing = phase > 0.18 && phase < 0.64;
        const punishing = active && phase >= 0.46 && phase < 0.88;
        const rightX = punishing ? 176 - easeInOutCubic(Math.min(1, (phase - 0.46) / 0.22)) * 68 : 176;
        return (
          <>
            <line x1="18" y1="86" x2="222" y2="86" stroke="var(--border-strong)" strokeWidth="1.6" />
            {/* 左侧角色挥空 */}
            <rect x="56" y="54" width="22" height="32" rx="5" fill={whiffing ? 'var(--accent-danger)' : 'var(--ink-primary)'} opacity={whiffing ? 0.85 : 0.9} />
            {whiffing && (
              <>
                <path d="M 82 46 A 24 24 0 0 1 104 78" fill="none" stroke="var(--accent-danger)" strokeWidth="2.2" strokeDasharray="3 2" />
                <rect x="52" y="50" width="30" height="38" rx="6" fill="none" stroke="var(--accent-danger)" strokeWidth="1.4" strokeDasharray="3 2" />
              </>
            )}
            {/* 右侧角色抓后摇反击 */}
            <rect x={rightX} y="52" width="22" height="34" rx="5" fill={punishing ? accent : 'var(--ink-secondary)'} />
            {punishing && rightX < 120 && (
              <circle cx="84" cy="66" r="12" fill="none" stroke={accent} strokeWidth="2.4" />
            )}
          </>
        );
      }

      case 'strafe': {
        const x = active ? quadAt(32, 134, 198, t) : 32 + t * 116;
        const y = active ? quadAt(84, 16, 42, t) : 84 - t * 24;
        return (
          <>
            {/* 中途障碍物与右侧目标落台 */}
            <rect x="112" y="48" width="16" height="40" rx="3" fill="var(--ink-muted)" opacity="0.45" />
            <rect x="180" y="48" width="38" height="8" rx="3" fill="var(--ink-primary)" />
            <path d="M 32 84 L 148 60" fill="none" stroke="var(--ink-muted)" strokeWidth="1.4" strokeDasharray="4 3" />
            <path d="M 32 84 Q 134 16 198 42" fill="none" stroke={accent} strokeWidth={active ? 2.6 : 1.2} strokeLinecap="round" />
            <circle cx={x} cy={y} r="6" fill={active ? accent : 'var(--accent-danger)'} />
          </>
        );
      }

      case 'counter-strafe': {
        const stopped = active && progress > 0.44 && progress < 0.86;
        const cx = stopped ? 104 : 44 + progress * 120;
        const spread = stopped ? 4.5 : 19;
        return (
          <>
            <line x1="20" y1="84" x2="220" y2="84" stroke="var(--border-subtle)" strokeWidth="1.4" />
            {/* 移动角色 */}
            <rect x={cx - 8} y="66" width="16" height="18" rx="4" fill={stopped ? accent : 'var(--ink-secondary)'} />
            {/* 准星散布圆 */}
            <circle cx="176" cy="46" r={spread} fill="none" stroke={stopped ? accent : 'var(--accent-warn)'} strokeWidth="1.8" style={{ transition: 'r 140ms ease' }} />
            <circle cx="176" cy="46" r="2.5" fill={stopped ? accent : 'var(--ink-muted)'} />
            {stopped && (
              <line x1={cx + 8} y1="72" x2="176" y2="46" stroke={accent} strokeWidth="2" />
            )}
          </>
        );
      }

      case 'trajectory':
      default: {
        // 跳跃顶点低重力滞空 vs 对称死抛物线
        const x = 28 + t * 184;
        const symY = 86 - 4 * t * (1 - t) * 58;
        const hangCurve = t < 0.35
          ? easeInOutCubic(t / 0.35)
          : t < 0.72
            ? 1 - Math.pow((t - 0.535) / 0.35, 2) * 0.14
            : 0.86 * (1 - Math.pow((t - 0.72) / 0.28, 1.85));
        const apexY = 86 - Math.max(0, hangCurve) * 62;
        return (
          <>
            <defs>
              <linearGradient id={`mp-glow-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accent} stopOpacity="0.2" />
                <stop offset="100%" stopColor={accent} stopOpacity="0" />
              </linearGradient>
            </defs>
            <line x1="18" y1="88" x2="222" y2="88" stroke="var(--border-strong)" strokeWidth="1.5" />
            {/* 顶点低重力滞空区光带 */}
            <rect x="82" y="18" width="76" height="18" rx="6" fill={`url(#mp-glow-${uid})`} />
            <path d="M 28 86 Q 120 -30 212 86" fill="none" stroke="var(--ink-muted)" strokeWidth="1.4" strokeDasharray="4 4" opacity={active ? 0.45 : 0.9} />
            <path d="M 28 86 C 58 22, 92 22, 128 24 C 166 26, 194 42, 212 86" fill="none" stroke={accent} strokeWidth={active ? 2.6 : 1.2} opacity={active ? 1 : 0.3} strokeLinecap="round" />
            <circle cx={x} cy={symY} r="4" fill="var(--ink-muted)" opacity="0.45" />
            <circle cx={x} cy={active ? apexY : symY} r="6.5" fill={active ? accent : 'var(--ink-muted)'} />
          </>
        );
      }
    }
  };

  const activeIdx = Math.min(spec.labels.length - 1, Math.floor(progress * spec.labels.length));

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-2xl gap-4' : 'h-full justify-center px-3 py-2'}`}>
      <svg
        viewBox="0 0 240 112"
        className={`w-full ${isDetail ? 'max-h-[210px]' : 'h-[124px]'}`}
        role="img"
        aria-label={spec.metric}
      >
        {renderPhysicsScene()}

        {/* 顶部精密指标铭牌 */}
        <rect x="14" y="6" width="96" height="16" rx="5" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
        <text x="62" y="16.5" textAnchor="middle" fontSize="7.2" fontWeight="500" fill="var(--ink-secondary)">
          {spec.metric}
        </text>

        {/* 底部阶段刻度 */}
        {spec.labels.slice(0, 4).map((lbl, idx, arr) => {
          const lx = 34 + (idx / Math.max(arr.length - 1, 1)) * 172;
          const focused = idx === activeIdx;
          return (
            <text
              key={lbl}
              x={lx}
              y="107"
              textAnchor="middle"
              fontSize={isDetail ? '7.8' : '7'}
              fill={focused ? 'var(--ink-primary)' : 'var(--ink-muted)'}
              fontWeight={focused ? '600' : '400'}
            >
              {lbl}
            </text>
          );
        })}
      </svg>

      {isDetail && (
        <DemoControlBar>
          <DemoSwitch
            accent={accent}
            value={showAfter ? 'after' : 'before'}
            onChange={(v) => setShowAfter(v === 'after')}
            options={[
              { value: 'before', label: locale === 'zh' ? '常规做法' : 'Baseline', tone: 'neutral' },
              { value: 'after', label: locale === 'zh' ? '应用该机制' : 'With technique', tone: 'accent' },
            ]}
          />
          <p className="text-xs text-[var(--ink-secondary)]">
            {showAfter ? spec.afterLabel : spec.beforeLabel}
          </p>
        </DemoControlBar>
      )}
    </div>
  );
}

/** 2. 游戏循环与数值曲线引擎：13 种核心飞轮、涌现、经济与动态调控机制 */
export function GameLoopEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: GameLoopSpec }) {
  const step = useDemoStep(playing, cycle, spec.nodes.length, 1150, spec.highlightIndex);
  const progress = useDemoProgress(playing, cycle, 3400, 0.65);
  const isDetail = mode === 'detail';
  const pulse = pingPong(progress);

  const renderLoopScene = () => {
    switch (spec.variant) {
      case 'loot-tiers': {
        const tierColors = ['#94A3B8', '#22C55E', '#3B82F6', '#A855F7', '#F59E0B'];
        return (
          <>
            <line x1="20" y1="88" x2="220" y2="88" stroke="var(--border-strong)" strokeWidth="1.5" />
            {spec.nodes.map((node, i) => {
              const x = 36 + i * 42;
              const h = 18 + i * 13 + (step === i ? 6 : 0);
              const col = tierColors[i] ?? accent;
              const active = step === i;
              return (
                <g key={node}>
                  <rect
                    x={x - 10}
                    y={88 - h}
                    width="20"
                    height={h}
                    rx="4"
                    fill={col}
                    opacity={active ? 0.92 : 0.45}
                  />
                  {i === 4 && (
                    <circle cx={x} cy={80 - h} r={3 + pulse * 2.5} fill="#F59E0B" opacity="0.85" />
                  )}
                  <text x={x} y="102" textAnchor="middle" fontSize="7" fontWeight={active ? '700' : '400'} fill={active ? 'var(--ink-primary)' : 'var(--ink-muted)'}>
                    {node}
                  </text>
                </g>
              );
            })}
          </>
        );
      }

      case 'pity':
      case 'reward-curve':
      case 'director': {
        const count = spec.nodes.length;
        const pts = spec.nodes.map((lbl, i) => {
          const x = 28 + (i / Math.max(count - 1, 1)) * 184;
          const ratio =
            spec.variant === 'pity'
              ? [0.08, 0.14, 0.52, 0.98][i % 4] ?? Math.pow(i / Math.max(count - 1, 1), 2.1)
              : spec.variant === 'director'
                ? [0.2, 0.54, 0.94, 0.32, 0.7][i % 5] ?? 0.5
                : [0.22, 0.28, 0.88, 0.34, 0.96][i % 5] ?? 0.5;
          return { x, y: 84 - ratio * 58, label: lbl };
        });
        const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
        const areaD = `${d} L ${pts[pts.length - 1]?.x ?? 212} 88 L ${pts[0]?.x ?? 28} 88 Z`;
        const scanX = 28 + progress * 184;
        return (
          <>
            {spec.variant === 'reward-curve' && (
              <line x1="28" y1="64" x2="212" y2="64" stroke="var(--ink-muted)" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.55" />
            )}
            {spec.variant === 'pity' && (
              <line x1="212" y1="22" x2="212" y2="88" stroke={accent} strokeWidth="1.6" strokeDasharray="2 2" />
            )}
            {spec.variant === 'director' && (
              <rect x="28" y="38" width="184" height="28" rx="4" fill={accent} opacity="0.06" />
            )}
            <path d={areaD} fill={accent} opacity="0.13" />
            <path d={d} fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <line x1={scanX} y1="22" x2={scanX} y2="88" stroke={accent} strokeWidth="1.2" opacity="0.4" />
            {pts.map((p, i) => {
              const active = i === step;
              return (
                <g key={p.label}>
                  <circle cx={p.x} cy={p.y} r={active ? 5.5 : 3.5} fill={active ? accent : 'var(--bg-surface)'} stroke={accent} strokeWidth="1.8" />
                  <text x={p.x} y="102" textAnchor="middle" fontSize="6.8" fill={active ? 'var(--ink-primary)' : 'var(--ink-muted)'} fontWeight={active ? '600' : '400'}>
                    {p.label.length > 7 && !isDetail ? `${p.label.slice(0, 6)}…` : p.label}
                  </text>
                </g>
              );
            })}
          </>
        );
      }

      case 'sink': {
        const level = 54 + Math.sin(progress * Math.PI * 2) * 4;
        return (
          <>
            {/* 产出入水口 -> 经济池 -> 回收泄流阀 */}
            <path d="M 28 32 L 76 32 L 76 46" fill="none" stroke="var(--accent-ok)" strokeWidth="2.4" className="ow-anim-dash" />
            <rect x="70" y="38" width="96" height="48" rx="8" fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth="1.5" />
            <rect x="72" y={level} width="92" height={84 - level} rx="6" fill={accent} opacity="0.28" />
            <line x1="72" y1="54" x2="164" y2="54" stroke="var(--accent-ok)" strokeWidth="1.2" strokeDasharray="3 2" />
            <path d="M 166 72 L 212 72" fill="none" stroke={accent} strokeWidth="2.4" className="ow-anim-dash" />
            {spec.nodes.slice(0, 4).map((n, i) => (
              <text key={n} x={32 + i * 58} y="102" textAnchor="middle" fontSize="6.8" fill={step === i ? 'var(--ink-primary)' : 'var(--ink-muted)'} fontWeight={step === i ? '600' : '400'}>
                {n.length > 6 && !isDetail ? `${n.slice(0, 5)}…` : n}
              </text>
            ))}
          </>
        );
      }

      case 'weight': {
        const load = 25 + pulse * 80; // 25% .. 105%
        const over = load >= 95;
        const warn = load >= 70 && !over;
        const barCol = over ? 'var(--accent-danger)' : warn ? 'var(--accent-warn)' : 'var(--accent-ok)';
        const speedW = Math.max(16, 150 - load * 1.25);
        return (
          <>
            <rect x="28" y="34" width="184" height="14" rx="7" fill="var(--bg-surface)" stroke="var(--border-strong)" />
            <rect x="30" y="36" width={(Math.min(100, load) / 100) * 180} height="10" rx="5" fill={barCol} />
            <line x1={30 + 0.7 * 180} y1="30" x2={30 + 0.7 * 180} y2="52" stroke="var(--ink-primary)" strokeWidth="1.4" strokeDasharray="2 2" />
            {/* 下方移速矢量对比 */}
            <circle cx={38 + (1 - load / 120) * 70} cy="72" r="7" fill={barCol} />
            <line x1="48" y1="72" x2={48 + speedW * 0.75} y2="72" stroke={barCol} strokeWidth="2.5" strokeLinecap="round" />
            {spec.nodes.map((n, i) => (
              <text key={n} x={36 + i * 56} y="102" textAnchor="middle" fontSize="6.8" fill={step === i ? 'var(--ink-primary)' : 'var(--ink-muted)'}>
                {n}
              </text>
            ))}
          </>
        );
      }

      case 'rubber-band': {
        const leaderX = 148 + Math.sin(progress * Math.PI * 2) * 14;
        const chaserX = 76 + pulse * 58;
        return (
          <>
            <line x1="22" y1="44" x2="218" y2="44" stroke="var(--border-subtle)" strokeWidth="1.5" />
            <line x1="22" y1="70" x2="218" y2="70" stroke="var(--border-subtle)" strokeWidth="1.5" />
            {/* 橡皮筋弹性张力连线 */}
            <path d={`M ${chaserX} 70 Q ${(chaserX + leaderX) / 2} 57 ${leaderX} 44`} fill="none" stroke={accent} strokeWidth={2.8 - ((chaserX / leaderX) * 1.4)} strokeDasharray="4 2" />
            <circle cx={leaderX} cy="44" r="7" fill="var(--ink-primary)" />
            <circle cx={chaserX} cy="70" r="7.5" fill={accent} />
            {spec.nodes.map((n, i) => (
              <text key={n} x={48 + i * 72} y="102" textAnchor="middle" fontSize="6.8" fill={step === i ? 'var(--ink-primary)' : 'var(--ink-muted)'}>
                {n}
              </text>
            ))}
          </>
        );
      }

      case 'shield': {
        const hp = progress < 0.35 ? 100 : progress < 0.55 ? 100 - ((progress - 0.35) / 0.2) * 94 : 6;
        const gated = progress >= 0.52;
        return (
          <>
            <rect x="28" y="42" width="184" height="20" rx="6" fill="var(--bg-surface)" stroke={gated ? accent : 'var(--border-strong)'} strokeWidth={gated ? 2 : 1.3} />
            <rect x="31" y="45" width={Math.max(9, (hp / 100) * 178)} height="14" rx="4" fill={gated ? accent : 'var(--accent-ok)'} />
            {/* 1HP 锁血门禁线 */}
            <line x1="42" y1="34" x2="42" y2="70" stroke={accent} strokeWidth="2.2" />
            {gated && (
              <circle cx="42" cy="52" r={12 + pulse * 4} fill="none" stroke={accent} strokeWidth="1.6" opacity="0.7" />
            )}
            {spec.nodes.map((n, i) => (
              <text key={n} x={36 + i * 56} y="102" textAnchor="middle" fontSize="6.8" fill={step === i ? 'var(--ink-primary)' : 'var(--ink-muted)'}>
                {n.length > 6 && !isDetail ? `${n.slice(0, 5)}…` : n}
              </text>
            ))}
          </>
        );
      }

      case 'emergent': {
        return (
          <>
            {/* 火 -> 草燃 -> 上升气流 -> 滑翔腾空 */}
            <circle cx="38" cy="72" r="9" fill="#EF4444" opacity={step >= 0 ? 0.9 : 0.4} />
            <rect x="68" y="74" width="44" height="10" rx="3" fill={step >= 1 ? '#F97316' : '#22C55E'} />
            <path d="M 134 80 Q 130 54 136 32" fill="none" stroke={accent} strokeWidth="2" className="ow-anim-dash" />
            <path d="M 146 80 Q 150 54 144 30" fill="none" stroke={accent} strokeWidth="2" className="ow-anim-dash" />
            <polygon
              points="180,44 206,34 192,52"
              fill={accent}
              transform={`translate(0 ${-pulse * 14})`}
            />
            {spec.nodes.map((n, i) => (
              <text key={n} x={38 + i * 54} y="102" textAnchor="middle" fontSize="6.8" fill={step === i ? 'var(--ink-primary)' : 'var(--ink-muted)'} fontWeight={step === i ? '600' : '400'}>
                {n}
              </text>
            ))}
          </>
        );
      }

      case 'pacing-40s': {
        const runnerX = 28 + progress * 176;
        return (
          <>
            <line x1="20" y1="76" x2="220" y2="76" stroke="var(--border-strong)" strokeWidth="1.5" />
            {/* 玩家前向视野扇区 */}
            <polygon points={`${runnerX},70 ${Math.min(224, runnerX + 44)},46 ${Math.min(224, runnerX + 44)},76`} fill={accent} opacity="0.16" />
            <circle cx={runnerX} cy="70" r="5.5" fill="var(--ink-primary)" />
            {spec.nodes.map((n, i) => {
              const px = 34 + i * 58;
              const lit = Math.abs(runnerX + 20 - px) < 34 || step === i;
              return (
                <g key={n}>
                  <polygon points={`${px},44 ${px + 6},56 ${px},68 ${px - 6},56`} fill={lit ? accent : 'var(--bg-surface)'} stroke={accent} strokeWidth="1.5" />
                  <text x={px} y="100" textAnchor="middle" fontSize="6.8" fill={lit ? 'var(--ink-primary)' : 'var(--ink-muted)'}>
                    {n.length > 6 && !isDetail ? `${n.slice(0, 5)}…` : n}
                  </text>
                </g>
              );
            })}
          </>
        );
      }

      case 'juice': {
        const pop = Math.sin(progress * Math.PI * 2);
        const burst = Math.max(0, pop);
        const sx = 1 + burst * 0.16;
        const sy = 1 - burst * 0.12;
        return (
          <>
            <g transform={`translate(120 54) scale(${sx} ${sy})`}>
              <rect x="-20" y="-16" width="40" height="32" rx="8" fill={accent} />
            </g>
            <circle cx="120" cy="54" r={22 + burst * 24} fill="none" stroke={accent} strokeWidth="1.6" opacity={1 - burst * 0.85} />
            {Array.from({ length: 8 }).map((_, i) => {
              const ang = (i / 8) * Math.PI * 2;
              const dist = 24 + burst * 22;
              return (
                <circle
                  key={i}
                  cx={120 + Math.cos(ang) * dist}
                  cy={54 + Math.sin(ang) * dist * 0.72}
                  r={2.4}
                  fill={accent}
                  opacity={0.3 + burst * 0.7}
                />
              );
            })}
            {spec.nodes.map((n, i) => (
              <text key={n} x={36 + i * 56} y="102" textAnchor="middle" fontSize="6.8" fill={step === i ? 'var(--ink-primary)' : 'var(--ink-muted)'}>
                {n}
              </text>
            ))}
          </>
        );
      }

      case 'quest': {
        const converge = easeInOutCubic(pingPong(progress));
        return (
          <>
            {[30, 56, 82].map((y, idx) => (
              <g key={y}>
                <line x1="34" y1={y} x2="154" y2="56" stroke="var(--border-strong)" strokeWidth="1.3" strokeDasharray="3 3" />
                <rect
                  x={34 + converge * 112}
                  y={y + (56 - y) * converge - 6}
                  width="12"
                  height="12"
                  rx="3"
                  fill={accent}
                  opacity={0.75 + idx * 0.08}
                />
              </g>
            ))}
            <circle cx="176" cy="56" r={16 + converge * 4} fill={`color-mix(in srgb, ${accent} 22%, var(--bg-surface))`} stroke={accent} strokeWidth="2.2" />
            {spec.nodes.map((n, i) => (
              <text key={n} x={36 + i * 56} y="102" textAnchor="middle" fontSize="6.8" fill={step === i ? 'var(--ink-primary)' : 'var(--ink-muted)'}>
                {n.length > 6 && !isDetail ? `${n.slice(0, 5)}…` : n}
              </text>
            ))}
          </>
        );
      }

      case 'cycle':
      default: {
        // 真正的 360° 闭合核心飞轮环
        const angle = progress * Math.PI * 2 - Math.PI / 2;
        const orbX = 120 + Math.cos(angle) * 56;
        const orbY = 56 + Math.sin(angle) * 30;
        const positions = [
          { x: 120, y: 24 },
          { x: 184, y: 56 },
          { x: 120, y: 88 },
          { x: 56, y: 56 },
        ];
        return (
          <>
            <ellipse cx="120" cy="56" rx="56" ry="30" fill="none" stroke="var(--border-strong)" strokeWidth="1.6" strokeDasharray="4 3" />
            <circle cx={orbX} cy={orbY} r="4.5" fill={accent} />
            {spec.nodes.slice(0, 4).map((node, i) => {
              const pos = positions[i] ?? positions[0]!;
              const active = i === step;
              return (
                <g key={node}>
                  <rect
                    x={pos.x - 28}
                    y={pos.y - 10}
                    width="56"
                    height="20"
                    rx="6"
                    fill={active ? `color-mix(in srgb, ${accent} 18%, var(--bg-surface))` : 'var(--bg-surface)'}
                    stroke={active ? accent : 'var(--border-subtle)'}
                    strokeWidth={active ? 1.8 : 1.2}
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 3}
                    textAnchor="middle"
                    fontSize="7.2"
                    fontWeight={active ? '600' : '500'}
                    fill={active ? 'var(--ink-primary)' : 'var(--ink-secondary)'}
                  >
                    {node.length > 7 ? `${node.slice(0, 6)}…` : node}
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
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-2xl gap-3' : 'h-full justify-center px-3 py-2'}`}>
      <svg viewBox="0 0 240 112" className={`w-full ${isDetail ? 'max-h-[216px]' : 'h-[124px]'}`} role="img" aria-label={spec.metric}>
        {renderLoopScene()}
        <text x="224" y="15" textAnchor="end" fontSize="7.2" fontWeight="500" fill="var(--ink-muted)">
          {spec.metric}
        </text>
      </svg>
    </div>
  );
}

/** 3. 空间舞台与关卡引导引擎：8 种构图、剪影、叙事内界面与细节层次机制 */
export function SpatialStageEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: SpatialStageSpec }) {
  const step = useDemoStep(playing, cycle, 3, 1450, 1);
  const progress = useDemoProgress(playing, cycle, 3600, 0.55);
  const pulse = pingPong(progress);
  const isDetail = mode === 'detail';

  switch (spec.variant) {
    case 'leading-lines':
    case 'rule-of-thirds':
    case 'frame-in-frame':
    case 'negative-space':
      return (
        <div className={`flex w-full flex-col ${isDetail ? 'max-w-2xl gap-3' : 'h-full justify-center px-3 py-2'}`}>
          <SpatialCompositionScene spec={spec} accent={accent} playing={playing} cycle={cycle} isDetail={isDetail} />
          {isDetail && <p className="text-center text-xs text-[var(--ink-secondary)]">{spec.focusNote}</p>}
        </div>
      );
    default:
      break;
  }

  const renderSpatialScene = () => {
    switch (spec.variant) {
      case 'aerial':
        return (
          <>
            <path d={`M 0 56 Q ${55 + pulse * 10} 24 126 48 T 240 38 L 240 94 L 0 94 Z`} fill={accent} opacity="0.14" />
            <path d={`M 0 68 Q ${72 - pulse * 8} 42 148 62 T 240 54 L 240 94 L 0 94 Z`} fill={accent} opacity="0.34" />
            <path d="M 0 82 Q 86 64 162 78 T 240 70 L 240 94 L 0 94 Z" fill="var(--ink-primary)" opacity="0.82" />
          </>
        );

      case 'silhouette': {
        const scanX = 24 + pulse * 164;
        return (
          <>
            {/* 重装坦克、法杖角色、敏捷刺客剪影 */}
            <g opacity={step === 0 ? 1 : 0.65}>
              <rect x="30" y="38" width="32" height="50" rx="6" fill="var(--ink-primary)" />
              <circle cx="46" cy="28" r="8.5" fill="var(--ink-primary)" />
              <rect x="64" y="42" width="7" height="36" rx="2" fill="var(--ink-primary)" />
            </g>
            <g opacity={step === 1 ? 1 : 0.65}>
              <path d="M 106 88 L 116 36 L 126 36 L 136 88 Z" fill="var(--ink-primary)" />
              <circle cx="121" cy="27" r="7" fill="var(--ink-primary)" />
              <line x1="142" y1="20" x2="142" y2="88" stroke={accent} strokeWidth="2.4" />
              <circle cx="142" cy="18" r="4.5" fill={accent} />
            </g>
            <g opacity={step === 2 ? 1 : 0.65}>
              <polygon points="180,88 194,36 208,88" fill="var(--ink-primary)" />
              <circle cx="194" cy="28" r="6.5" fill="var(--ink-primary)" />
              <line x1="174" y1="54" x2="214" y2="42" stroke={accent} strokeWidth="2.2" />
            </g>
            <rect x={scanX} y="16" width="30" height="74" rx="4" fill="none" stroke={accent} strokeWidth="1.4" strokeDasharray="3 2" />
          </>
        );
      }

      case 'lod':
        return (
          <>
            {/* 近景高模 4k */}
            <g opacity={step === 0 ? 1 : 0.45}>
              <polygon points="48,24 74,40 74,70 48,86 22,70 22,40" fill="none" stroke={accent} strokeWidth="2" />
              <path d="M 48 24 L 48 86 M 22 40 L 74 70 M 22 70 L 74 40 M 22 55 L 74 55" stroke={accent} strokeWidth="0.9" opacity="0.6" />
            </g>
            {/* 中景中模 1k */}
            <g opacity={step === 1 ? 1 : 0.45}>
              <polygon points="124,30 146,55 124,80 102,55" fill="none" stroke={accent} strokeWidth="1.8" />
              <line x1="124" y1="30" x2="124" y2="80" stroke={accent} strokeWidth="0.9" opacity="0.5" />
            </g>
            {/* 远景简模 200 */}
            <polygon points="194,42 208,68 180,68" fill="none" stroke={accent} strokeWidth="1.6" opacity={step === 2 ? 1 : 0.45} />
            <text x="224" y="16" textAnchor="end" fontSize="7.2" fontWeight="600" fill="var(--accent-ok)">60 FPS</text>
          </>
        );

      case 'sightline':
        return (
          <>
            {/* 前景左右遮挡门廊构图 */}
            <rect x="14" y="16" width="44" height="74" rx="4" fill="var(--ink-primary)" opacity="0.86" />
            <rect x="182" y="16" width="44" height="74" rx="4" fill="var(--ink-primary)" opacity="0.86" />
            {/* 引导光束走廊汇聚至中心发光门 */}
            <polygon points="58,88 106,36 134,36 182,88" fill={accent} opacity={0.14 + pulse * 0.1} />
            <rect x="108" y="34" width="24" height="38" rx="4" fill={accent} opacity="0.92" />
            <circle cx="120" cy="52" r={4 + pulse * 3} fill="#FFFFFF" opacity="0.85" />
          </>
        );

      case 'diegetic': {
        const spineBars = 4;
        return (
          <>
            {/* 角色背甲与内置脊椎能量条 + 枪身全息弹药数 */}
            <rect x="86" y="26" width="52" height="62" rx="12" fill="var(--ink-primary)" opacity="0.88" />
            {Array.from({ length: spineBars }).map((_, i) => (
              <rect
                key={i}
                x="105"
                y={36 + i * 11}
                width="14"
                height="6"
                rx="2"
                fill={i === 0 && pulse > 0.7 ? 'var(--bg-subtle)' : accent}
              />
            ))}
            {/* 武器侧显 */}
            <rect x="144" y="42" width="38" height="20" rx="4" fill="var(--bg-surface)" stroke={accent} strokeWidth="1.4" />
            <text x="163" y="55" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={accent}>
              {24 - (step * 3)}
            </text>
          </>
        );
      }

      case 'tutorial': {
        const x = 24 + progress * 188;
        const jump1 = x > 58 && x < 96 ? Math.sin(((x - 58) / 38) * Math.PI) * 24 : 0;
        const jump2 = x > 142 && x < 188 ? Math.sin(((x - 142) / 46) * Math.PI) * 32 : 0;
        return (
          <>
            {/* 左侧安全浅槽（摔不死） -> 右侧真实深渊 */}
            <path d="M 16 78 L 62 78 L 62 86 L 92 86 L 92 78 L 144 78 L 144 94 M 186 94 L 186 78 L 224 78" fill="none" stroke="var(--ink-primary)" strokeWidth="2" />
            <rect x="63" y="78" width="28" height="8" fill="var(--accent-ok)" opacity="0.22" />
            <circle cx={x} cy={71 - jump1 - jump2} r="6" fill={accent} />
          </>
        );
      }

      case 'camera-lead': {
        const playerX = 46 + pulse * 62;
        const camX = playerX - 18 + 28; // 前瞻偏移 +25%
        return (
          <>
            <line x1="16" y1="86" x2="224" y2="86" stroke="var(--border-strong)" strokeWidth="1.5" />
            <circle cx={playerX} cy="76" r="7" fill="var(--ink-primary)" />
            {/* 前方陷阱被前瞻镜头提前照亮 */}
            <polygon points="168,86 175,70 182,86" fill="var(--accent-danger)" />
            <rect
              x={camX}
              y="32"
              width="96"
              height="56"
              rx="6"
              fill={accent}
              fillOpacity="0.07"
              stroke={accent}
              strokeWidth="1.6"
              strokeDasharray="5 3"
            />
            <line x1={playerX} y1="76" x2={camX + 48} y2="76" stroke={accent} strokeWidth="1.4" />
          </>
        );
      }

      case 'landmark':
      default:
        return (
          <>
            <path d="M 16 88 Q 74 74 128 84 T 224 88" fill="none" stroke="var(--border-strong)" strokeWidth="1.6" />
            <line x1="38" y1="78" x2="188" y2="26" stroke={accent} strokeWidth="1.6" className="ow-anim-dash" />
            <circle cx="38" cy="78" r="6.5" fill="var(--ink-primary)" />
            <path d="M 180 86 L 186 24 L 194 24 L 200 86 Z" fill={accent} opacity="0.9" />
            <circle cx="190" cy="20" r={6 + pulse * 5} fill={accent} opacity="0.25" />
            <circle cx="190" cy="20" r="3.5" fill={accent} />
          </>
        );
    }
  };

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-2xl gap-3' : 'h-full justify-center px-3 py-2'}`}>
      <svg viewBox="0 0 240 112" className={`w-full ${isDetail ? 'max-h-[214px]' : 'h-[124px]'}`} role="img" aria-label={spec.metric}>
        {renderSpatialScene()}
        {spec.labels.slice(0, 3).map((lbl, idx) => (
          <text
            key={lbl}
            x={42 + idx * 78}
            y="105"
            textAnchor="middle"
            fontSize={isDetail ? '7.8' : '7'}
            fill={step === idx ? 'var(--ink-primary)' : 'var(--ink-muted)'}
            fontWeight={step === idx ? '600' : '400'}
          >
            {lbl}
          </text>
        ))}
        <text x="16" y="14" fontSize="7.2" fontWeight="500" fill="var(--ink-muted)">
          {spec.metric}
        </text>
      </svg>
      {isDetail && (
        <p className="text-center text-xs text-[var(--ink-secondary)]">{spec.focusNote}</p>
      )}
    </div>
  );
}

/** 4. UI 对照引擎：16 种各自配备专属微型动态界面的体验对比 */
export function UiCompareEngine({
  spec,
  accent,
  mode,
  playing,
  cycle,
  locale,
}: DemoRenderProps & { spec: UiCompareSpec }) {
  const [selected, setSelected] = useState<'before' | 'after'>('after');
  const step = useDemoStep(playing, cycle, 2, 2200, 0);
  const progress = useDemoProgress(playing, cycle, 2600, 0.6);
  const active = mode === 'detail' ? selected : step === 0 ? 'after' : 'before';
  const isAfter = active === 'after';
  const isDetail = mode === 'detail';

  const renderMicroUi = () => {
    switch (spec.variant) {
      case 'concentric-radius':
      case 'optical-alignment':
      case 'interruptible-anim':
      case 'undo-over-confirm':
      case 'touch-targets':
      case 'delay-spinner':
      case 'reward-early':
      case 'poka-yoke':
      case 'doherty-threshold':
      case 'jakobs-law':
      case 'millers-law':
      case 'teslers-law':
      case 'von-restorff':
      case 'aesthetic-usability':
      case 'zeigarnik-effect':
      case 'serial-position':
      case 'peak-end-rule':
      case 'goal-gradient':
      case 'command-palette':
      case 'hover-intent':
      case 'direct-manipulation':
      case 'squint-test':
      case 'layout-shift':
      case 'pit-of-success':
      case 'escape-hatch':
      case 'paper-cuts':
      case 'microcopy-verbs':
      case 'sensible-defaults':
        return (
          <UiUxExtendedMicroUi
            spec={spec}
            accent={accent}
            isAfter={isAfter}
            playing={playing}
            cycle={cycle}
            locale={locale}
          />
        );

      case 'latency':
        return isAfter ? (
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }} />
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div className="h-full rounded-full transition-all" style={{ width: `${45 + pingPong(progress) * 52}%`, backgroundColor: accent }} />
            </div>
            <span className="font-code text-[10px]" style={{ color: accent }}>48ms</span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 text-[10px] text-[var(--ink-muted)]">
            <span className="h-3 w-3 rounded-full border border-[var(--ink-muted)] border-t-transparent animate-spin" />
            <span className="font-code">800ms...</span>
          </div>
        );

      case 'degradation':
        return isAfter ? (
          <div className="flex items-center justify-between gap-2 text-[10px]">
            <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-code text-[var(--accent-ok)]">CACHE · OK</span>
            <div className="h-2 flex-1 rounded bg-[var(--ink-primary)]/15" />
          </div>
        ) : (
          <div className="flex items-center justify-center font-code text-[10px] text-[var(--accent-danger)]">
            500 · BLANK SCREEN
          </div>
        );

      case 'scent':
        return isAfter ? (
          <div className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-medium" style={{ borderColor: accent, color: accent }}>
            <span>↓ JSON · 299</span>
          </div>
        ) : (
          <div className="inline-flex items-center rounded-md border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] text-[var(--ink-muted)]">
            {locale === 'zh' ? '更多…' : 'More…'}
          </div>
        );

      case 'empty':
        return isAfter ? (
          <div className="flex items-center justify-between gap-2">
            <span className="font-code text-[10px] text-[var(--ink-secondary)]">0 items</span>
            <span className="rounded px-2 py-0.5 text-[10px] font-medium text-white" style={{ backgroundColor: accent }}>
              + {locale === 'zh' ? '新建' : 'Create'}
            </span>
          </div>
        ) : (
          <div className="text-center font-code text-[10px] text-[var(--ink-muted)]">No Data</div>
        );

      case 'validation':
        return isAfter ? (
          <div className="flex items-center gap-2">
            <div className="h-5 flex-1 rounded border border-[var(--accent-ok)] bg-[var(--bg-canvas)] px-1.5 font-code text-[10px] leading-5 text-[var(--ink-primary)]">
              hello@openwords.dev
            </div>
            <span className="font-code text-[10px] text-[var(--accent-ok)]">✓</span>
          </div>
        ) : (
          <div className="rounded bg-[var(--accent-danger)]/12 px-2 py-0.5 font-code text-[10px] text-[var(--accent-danger)]">
            ! Form error somewhere
          </div>
        );

      case 'confirm':
        return isAfter ? (
          <div className="flex items-center justify-end gap-1.5">
            <span className="rounded border-2 border-[var(--ink-primary)] px-2 py-0.5 text-[9.5px] font-semibold text-[var(--ink-primary)]">
              {locale === 'zh' ? '取消' : 'Cancel'}
            </span>
            <span className="rounded bg-[var(--accent-danger)]/15 px-2 py-0.5 text-[9.5px] text-[var(--accent-danger)]">
              {locale === 'zh' ? '确认删除' : 'Delete'}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-end">
            <span className="rounded bg-[var(--accent-danger)] px-2 py-0.5 text-[9.5px] text-white">
              {locale === 'zh' ? '一键即删 !' : 'Instant wipe !'}
            </span>
          </div>
        );

      case 'friction':
        return isAfter ? (
          <div className="flex items-center justify-between gap-2 font-code text-[9.5px]">
            <span className="rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-1.5 py-0.5 text-[var(--ink-primary)]">
              type &quot;DELETE&quot;
            </span>
            <span className="rounded px-2 py-0.5 font-sans font-medium text-white" style={{ backgroundColor: accent }}>
              {locale === 'zh' ? '核验放行' : 'Verified'}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-end">
            <span className="rounded bg-[var(--accent-danger)] px-2 py-0.5 text-[9.5px] text-white">
              {locale === 'zh' ? '零缓冲误发 !' : 'No guard !'}
            </span>
          </div>
        );

      case 'feedforward':
        return isAfter ? (
          <div className="flex items-center justify-between text-[10px]">
            <span className="rounded px-2 py-0.5 text-white" style={{ backgroundColor: accent }}>Run</span>
            <span className="font-code text-[var(--ink-secondary)]">→ 184 files · ~1s</span>
          </div>
        ) : (
          <div className="flex items-center justify-between text-[10px]">
            <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[var(--ink-secondary)]">Run</span>
            <span className="font-code text-[var(--ink-muted)]">?</span>
          </div>
        );

      case 'cognitive':
        return isAfter ? (
          <div className="grid grid-cols-3 gap-1.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-3.5 rounded" style={{ backgroundColor: i === 0 ? accent : 'var(--bg-subtle)' }} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-6 gap-1">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="h-2 rounded-xs bg-[var(--ink-muted)]/35" />
            ))}
          </div>
        );

      case 'hierarchy':
        return isAfter ? (
          <div className="space-y-1">
            <div className="h-2.5 w-2/5 rounded" style={{ backgroundColor: 'var(--ink-primary)' }} />
            <div className="h-1.5 w-4/5 rounded bg-[var(--ink-secondary)]/45" />
          </div>
        ) : (
          <div className="space-y-1">
            <div className="h-2 w-3/4 rounded bg-[var(--ink-muted)]/45" />
            <div className="h-2 w-3/4 rounded bg-[var(--ink-muted)]/45" />
          </div>
        );

      case 'recognition':
        return isAfter ? (
          <div className="flex items-center gap-1.5 font-code text-[9.5px]">
            <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[var(--ink-primary)]">/filter</span>
            <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[var(--ink-primary)]">⌘K</span>
          </div>
        ) : (
          <div className="font-code text-[10px] text-[var(--ink-muted)]">$ _</div>
        );

      case 'affordance':
        return isAfter ? (
          <div className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-0.5 shadow-2xs text-[10px]">
            <span className="font-code text-[var(--ink-muted)]">⋮⋮</span>
            <span className="font-medium text-[var(--ink-primary)]">Drag card</span>
          </div>
        ) : (
          <div className="text-[10px] text-[var(--ink-muted)]">Plain static text</div>
        );

      case 'enhancement':
        return isAfter ? (
          <div className="flex items-center gap-1 font-code text-[9.5px]">
            <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[var(--ink-primary)]">HTML</span>
            <span>→</span>
            <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[var(--ink-primary)]">CSS</span>
            <span>→</span>
            <span className="rounded px-1.5 py-0.5 text-white" style={{ backgroundColor: accent }}>Motion</span>
          </div>
        ) : (
          <div className="font-code text-[10px] text-[var(--accent-danger)]">Uncaught ReferenceError</div>
        );

      case 'a11y':
        return isAfter ? (
          <div className="inline-flex items-center gap-2 rounded-md px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-primary)] ring-2" style={{ '--tw-ring-color': accent } as React.CSSProperties}>
            <span>Tab Focus</span>
            <span className="font-code text-[9px] text-[var(--accent-ok)]">7.2:1</span>
          </div>
        ) : (
          <div className="text-[10px] text-[var(--ink-muted)]/45">Low contrast div</div>
        );

      case 'stored-value':
        return isAfter ? (
          <div className="flex items-end gap-1.5 h-5">
            {[32, 54, 78, 100].map((h, i) => (
              <div key={h} className="flex-1 rounded-xs" style={{ height: `${h}%`, backgroundColor: i === 3 ? accent : `color-mix(in srgb, ${accent} ${35 + i * 20}%, transparent)` }} />
            ))}
          </div>
        ) : (
          <div className="flex items-end gap-1.5 h-5">
            {[24, 24, 24, 24].map((h, i) => (
              <div key={i} className="flex-1 rounded-xs bg-[var(--bg-subtle)]" style={{ height: `${h}%` }} />
            ))}
          </div>
        );

      case 'onboarding':
      default:
        return isAfter ? (
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-medium text-[var(--ink-primary)]">Interactive Sandbox</span>
            <span className="rounded px-1.5 py-0.5 font-code text-[9.5px] text-white" style={{ backgroundColor: accent }}>Aha · 10s</span>
          </div>
        ) : (
          <div className="flex items-center justify-between font-code text-[10px] text-[var(--ink-muted)]">
            <span>Tooltip 1 / 8</span>
            <span>Skip »</span>
          </div>
        );
    }
  };

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-xl gap-4' : 'h-full justify-center px-3 py-2'}`}>
      {isDetail && (
        <DemoControlBar>
          <DemoSwitch
            accent={accent}
            value={selected}
            onChange={setSelected}
            options={[
              { value: 'before', label: locale === 'zh' ? '改进前' : 'Before', tone: 'neutral' },
              { value: 'after', label: locale === 'zh' ? '改进后' : 'After', tone: 'accent' },
            ]}
          />
          <span className="font-code text-xs text-[var(--ink-muted)]">{spec.metric}</span>
        </DemoControlBar>
      )}

      <div
        className="rounded-xl border bg-[var(--bg-surface)] p-3 shadow-[0_1px_0_0_var(--ring-highlight)_inset] transition-all duration-300"
        style={{
          borderColor: isAfter ? accent : 'var(--border-strong)',
        }}
      >
        {/* 专属微型界面预览槽 */}
        <div className="mb-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2.5 py-1.5">
          {renderMicroUi()}
        </div>

        <div className="mb-1 flex items-center justify-between gap-2">
          <span
            className="inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold"
            style={{
              backgroundColor: isAfter ? `color-mix(in srgb, ${accent} 14%, transparent)` : 'var(--bg-subtle)',
              color: isAfter ? accent : 'var(--ink-muted)',
            }}
          >
            {isAfter ? (locale === 'zh' ? '改进后' : 'After') : (locale === 'zh' ? '改进前' : 'Before')}
          </span>
          {!isDetail && <span className="font-code text-[10px] text-[var(--ink-muted)]">{spec.metric}</span>}
        </div>
        <div className={`${isDetail ? 'text-sm' : 'text-xs'} truncate font-semibold text-[var(--ink-primary)]`}>
          {isAfter ? spec.afterTitle : spec.beforeTitle}
        </div>
        <p className={`mt-0.5 ${isDetail ? 'text-xs' : 'line-clamp-1 text-[11px]'} leading-relaxed text-[var(--ink-secondary)]`}>
          {isAfter ? spec.afterDetail : spec.beforeDetail}
        </p>
      </div>
    </div>
  );
}
