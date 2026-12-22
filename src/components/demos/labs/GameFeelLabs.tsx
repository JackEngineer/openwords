import { useEffect, useRef, useState } from 'react';
import type { DemoRenderProps } from '../DemoStage';
import {
  DemoActionButton,
  DemoControlBar,
  DemoSlider,
  DemoSwitch,
} from '../primitives';
import { easeInOutCubic, useDemoProgress } from '../useDemoClock';

/** 1. Coyote time（土狼时间）：角色走出边缘后 120ms 宽限窗口内仍可丝滑起跳 */
export function CoyoteTimeLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [enabled, setEnabled] = useState(true);
  const [manualKey, setManualKey] = useState(0);
  const progress = useDemoProgress(playing, cycle + manualKey, 2600, 0.52);

  // 连续轨迹：0..0.32 平台奔跑 -> 0.32..0.48 踏入悬空宽限带 -> 0.48..0.88 起跳抛物线或掉落
  let posX = 24;
  let posY = 65;
  let status: 'ground' | 'grace' | 'jumped' | 'fell' = 'ground';

  if (progress < 0.32) {
    posX = 24 + (progress / 0.32) * 86;
    posY = 65;
    status = 'ground';
  } else if (progress < 0.48) {
    const u = (progress - 0.32) / 0.16;
    posX = 110 + u * 22;
    posY = enabled ? 65 : 65 + u * u * 14;
    status = enabled ? 'grace' : 'fell';
  } else {
    const u = Math.min(1, (progress - 0.48) / 0.42);
    if (enabled) {
      const e = easeInOutCubic(u);
      posX = 132 + e * 68;
      posY = 65 - Math.sin(u * Math.PI) * 38;
      status = 'jumped';
    } else {
      posX = 132 + u * 14;
      posY = 79 + u * u * 32;
      status = 'fell';
    }
  }

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-xl gap-4' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 240 112" className={`w-full ${isDetail ? 'max-h-[204px]' : 'h-[124px]'}`} role="img" aria-label="Coyote time">
        {/* 左侧起点平台与右侧目标平台 */}
        <rect x="12" y="74" width="102" height="14" rx="4" fill="var(--ink-primary)" opacity="0.86" />
        <rect x="166" y="74" width="62" height="14" rx="4" fill="var(--ink-primary)" opacity="0.86" />
        {/* 120ms 土狼悬空宽限带 */}
        {enabled && (
          <rect x="114" y="74" width="26" height="14" rx="3" fill={accent} fillOpacity="0.22" stroke={accent} strokeDasharray="3 2" />
        )}
        <text x="127" y="102" textAnchor="middle" fontSize="7" fontWeight="500" fill={enabled ? accent : 'var(--ink-muted)'}>
          {locale === 'zh' ? (enabled ? '120ms 宽限窗' : '无宽限') : enabled ? '120ms grace' : 'No grace'}
        </text>

        {/* 宽限起跳踏空波纹 */}
        {enabled && status === 'jumped' && progress < 0.72 && (
          <ellipse cx="132" cy="74" rx="10" ry="3.5" fill="none" stroke={accent} strokeWidth="1.5" opacity={1 - (progress - 0.48) * 3.5} />
        )}

        {/* 角色实体 */}
        <rect
          x={posX - 8}
          y={posY - 9}
          width="16"
          height="16"
          rx="4.5"
          fill={status === 'fell' ? 'var(--accent-danger)' : status === 'jumped' ? 'var(--accent-ok)' : accent}
        />

        <text x="16" y="18" fontSize="7.8" fontWeight="500" fill="var(--ink-secondary)">
          {locale === 'zh'
            ? status === 'grace'
              ? '离开边缘 → 宽限期仍可起跳'
              : status === 'jumped'
                ? '✓ 宽限期内补跳成功登台'
                : status === 'fell'
                  ? '✕ 晚按 120ms 直接失足掉落'
                  : '奔跑接近平台边缘'
            : status === 'grace'
              ? 'Off ledge → grace window active'
              : status === 'jumped'
                ? '✓ Late jump saved cleanly'
                : status === 'fell'
                  ? '✕ 120ms late → fell off'
                  : 'Running toward ledge'}
        </text>
      </svg>

      {isDetail && (
        <DemoControlBar>
          <DemoSwitch
            accent={accent}
            value={enabled ? 'on' : 'off'}
            onChange={(v) => {
              setEnabled(v === 'on');
              setManualKey((k) => k + 1);
            }}
            options={[
              { value: 'on', label: locale === 'zh' ? '开启土狼时间' : 'Coyote ON', tone: 'accent' },
              { value: 'off', label: locale === 'zh' ? '关闭对比' : 'Disable', tone: 'neutral' },
            ]}
          />
          <DemoActionButton onClick={() => setManualKey((k) => k + 1)}>
            {locale === 'zh' ? '重新试跳' : 'Replay jump'}
          </DemoActionButton>
        </DemoControlBar>
      )}
    </div>
  );
}

/** 2. Hitstop（顿帧 / 卡肉）：命中瞬间定格 4 帧凝聚爆发力量感 */
export function HitstopLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [freezeEnabled, setFreezeEnabled] = useState(true);
  const [manualStrike, setManualStrike] = useState(0);
  const progress = useDemoProgress(playing, cycle + manualStrike, 2200, 0.34);

  // 0..0.22 突刺 -> 0.22..0.42 命中定格 4 帧 -> 0.42..0.82 高速击飞 -> 0.82..1 复位
  let phase: 'idle' | 'strike' | 'freeze' | 'knock' = 'idle';
  let attackerX = 40;
  let targetX = 128;
  let shakeX = 0;

  if (progress < 0.22) {
    phase = 'strike';
    attackerX = 40 + easeInOutCubic(progress / 0.22) * 64;
  } else if (freezeEnabled && progress < 0.42) {
    phase = 'freeze';
    attackerX = 104;
    shakeX = Math.sin(progress * 180) * 2.2;
  } else if (progress < 0.84) {
    phase = 'knock';
    const start = freezeEnabled ? 0.42 : 0.22;
    const u = easeInOutCubic(Math.min(1, (progress - start) / 0.34));
    attackerX = 104 - u * 12;
    targetX = 128 + u * (freezeEnabled ? 62 : 34);
  }

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-xl gap-4' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 240 106" className={`w-full ${isDetail ? 'max-h-[196px]' : 'h-[120px]'}`} role="img" aria-label="Hitstop">
        <line x1="16" y1="86" x2="224" y2="86" stroke="var(--border-strong)" strokeWidth="1.6" />
        {/* 攻击方 */}
        <rect x={attackerX} y="46" width="26" height="40" rx="6" fill="var(--ink-primary)" />
        {/* 受击目标 */}
        <rect
          x={targetX + shakeX}
          y="40"
          width="32"
          height="46"
          rx="6"
          fill={phase === 'freeze' ? accent : 'var(--bg-surface)'}
          stroke={accent}
          strokeWidth="2.2"
        />
        {phase === 'freeze' && (
          <g>
            <circle cx="128" cy="58" r="19" fill="none" stroke={accent} strokeWidth="2.4" />
            <line x1="114" y1="44" x2="142" y2="72" stroke="#FFFFFF" strokeWidth="2" />
            <line x1="142" y1="44" x2="114" y2="72" stroke="#FFFFFF" strokeWidth="2" />
            <text x="120" y="20" textAnchor="middle" fontSize="8.2" fontWeight="700" fontFamily="var(--font-mono)" fill={accent}>
              HITSTOP · 4 FRAMES
            </text>
          </g>
        )}
        {phase === 'knock' && !freezeEnabled && (
          <text x="120" y="20" textAnchor="middle" fontSize="7.8" fill="var(--ink-muted)">
            {locale === 'zh' ? '无定格缓冲，打击轻飘无重量' : 'No freeze frame, hit feels weightless'}
          </text>
        )}
      </svg>

      {isDetail && (
        <DemoControlBar>
          <DemoSwitch
            accent={accent}
            value={freezeEnabled ? 'on' : 'off'}
            onChange={(v) => setFreezeEnabled(v === 'on')}
            options={[
              { value: 'on', label: locale === 'zh' ? '开启 4 帧顿帧' : 'Hitstop ON', tone: 'accent' },
              { value: 'off', label: locale === 'zh' ? '关闭顿帧' : 'Hitstop OFF', tone: 'neutral' },
            ]}
          />
          <DemoActionButton onClick={() => setManualStrike((s) => s + 1)}>
            {locale === 'zh' ? '触发重击' : 'Strike'}
          </DemoActionButton>
        </DemoControlBar>
      )}
    </div>
  );
}

/** 3. Impact frame（冲击帧）：遵守 WCAG 2.3.1 极低频（<0.3Hz）单次反色爆发剪影帧 */
export function ImpactFrameLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [manualImpact, setManualImpact] = useState(false);
  const progress = useDemoProgress(playing, cycle, 3800, 0.25);

  const fire = () => {
    setManualImpact(true);
    window.setTimeout(() => setManualImpact(false), 240);
  };

  // 卡片自动演示每 3.8s 仅出现一次 210ms 的单帧剪影（约 0.26Hz，远低于 3Hz 阈值）
  const autoImpact = playing && !isDetail && progress > 0.48 && progress < 0.54;
  const charge = !isDetail && playing && progress <= 0.48 ? progress / 0.48 : 0.4;
  const impactActive = manualImpact || autoImpact;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-xl gap-4' : 'h-full justify-center px-3'}`}>
      <div
        className="relative flex items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] transition-colors duration-100"
        style={{
          height: isDetail ? 188 : 118,
          backgroundColor: impactActive ? '#0B0C0F' : 'var(--bg-surface)',
        }}
      >
        <svg viewBox="0 0 220 96" className="h-full w-full" aria-hidden="true">
          {impactActive ? (
            <>
              <polygon points="0,78 220,10 220,24 0,88" fill="#FFFFFF" />
              <circle cx="110" cy="48" r="22" fill="#0B0C0F" stroke="#FFFFFF" strokeWidth="4" />
              <line x1="36" y1="14" x2="184" y2="82" stroke="#FFFFFF" strokeWidth="2.4" />
              <line x1="82" y1="10" x2="138" y2="86" stroke="#FFFFFF" strokeWidth="1.6" />
            </>
          ) : (
            <>
              <circle cx="110" cy="48" r={16 + charge * 6} fill={accent} opacity="0.16" />
              <circle cx="110" cy="48" r="17" fill={accent} opacity="0.9" />
              <line x1="32" y1="74" x2="188" y2="22" stroke="var(--ink-primary)" strokeWidth="2.2" strokeDasharray="5 4" opacity="0.5" />
              <text x="110" y="87" textAnchor="middle" fontSize="7.4" fill="var(--ink-muted)">
                {locale === 'zh' ? '单次高反差剪影爆发帧（零连续频闪）' : 'Single high-contrast silhouette frame'}
              </text>
            </>
          )}
        </svg>
      </div>
      {isDetail && (
        <DemoControlBar>
          <span className="text-xs text-[var(--ink-secondary)]">
            {locale === 'zh' ? '单次反色剪影定格，严格遵守无频闪安全规范。' : 'Single contrast frame, safe from strobing.'}
          </span>
          <DemoActionButton primary accent={accent} onClick={fire}>
            {locale === 'zh' ? '释放冲击帧' : 'Trigger impact'}
          </DemoActionButton>
        </DemoControlBar>
      )}
    </div>
  );
}

/** 4. Input buffering（输入缓冲）：落地前 150ms 提前按键写入队列，触地瞬间无缝二段起跳 */
export function InputBufferingLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [buffered, setBuffered] = useState(true);
  const progress = useDemoProgress(playing, cycle, 2600, 0.72);

  // 0..0.52 空中下落（在 0.34 提前按键） -> 0.52 触地 -> 开启缓冲立刻弹起新弧线，关闭则停在地面
  let ballX = 32 + progress * 176;
  let ballY = 76;
  const earlyPressed = progress >= 0.32 && progress < 0.54;
  const afterLand = progress >= 0.52;

  if (!afterLand) {
    const u = progress / 0.52;
    ballY = 24 + u * u * 53;
  } else if (buffered) {
    const u = (progress - 0.52) / 0.48;
    ballY = 77 - Math.sin(u * Math.PI) * 46;
  } else {
    ballY = 77;
    ballX = 32 + 0.52 * 176 + (progress - 0.52) * 40;
  }

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-xl gap-4' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 240 108" className={`w-full ${isDetail ? 'max-h-[196px]' : 'h-[120px]'}`} role="img" aria-label="Input buffering">
        <line x1="16" y1="86" x2="224" y2="86" stroke="var(--border-strong)" strokeWidth="1.8" />
        {/* 150ms 近地缓冲判定带 */}
        {buffered && (
          <rect x="16" y="64" width="208" height="22" rx="3" fill={accent} opacity="0.13" />
        )}
        <circle cx={ballX} cy={ballY} r="8.5" fill={afterLand && !buffered ? 'var(--accent-danger)' : accent} />
        {earlyPressed && (
          <g>
            <rect x={ballX - 24} y={ballY - 24} width="48" height="12" rx="4" fill="var(--bg-surface)" stroke={accent} strokeWidth="1.2" />
            <text x={ballX} y={ballY - 15.5} textAnchor="middle" fontSize="6.6" fontWeight="700" fontFamily="var(--font-mono)" fill={accent}>
              BUFFERED
            </text>
          </g>
        )}
        <text x="16" y="17" fontSize="7.6" fontWeight="500" fill={afterLand ? (buffered ? 'var(--accent-ok)' : 'var(--accent-danger)') : 'var(--ink-secondary)'}>
          {locale === 'zh'
            ? afterLand
              ? buffered
                ? '✓ 触地 0 帧延迟自动执行缓冲跳跃'
                : '✕ 落地前按键被丢弃，角色呆立原地'
              : '下落途中提前 150ms 按下跳跃键'
            : afterLand
              ? buffered
                ? '✓ Buffered jump fires immediately on landing'
                : '✕ Early press dropped before landing'
              : 'Jump pressed 150ms before touching ground'}
        </text>
      </svg>
      {isDetail && (
        <DemoControlBar>
          <DemoSwitch
            accent={accent}
            value={buffered ? 'on' : 'off'}
            onChange={(v) => setBuffered(v === 'on')}
            options={[
              { value: 'on', label: locale === 'zh' ? '开启 150ms 缓冲' : 'Buffer ON', tone: 'accent' },
              { value: 'off', label: locale === 'zh' ? '关闭对比' : 'Buffer OFF', tone: 'neutral' },
            ]}
          />
          <span className="font-code text-xs text-[var(--ink-muted)]">Queue · 150ms</span>
        </DemoControlBar>
      )}
    </div>
  );
}

/** 5. Bullet magnetism（子弹磁吸）：卡片自动扫描偏移角并发射吸附弹丸，详情支持滑轨微调 */
export function BulletMagnetismLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [manualAngle, setManualAngle] = useState(9);
  const progress = useDemoProgress(playing, cycle, 3400, 0.35);

  const autoAngle = Math.round(Math.sin(progress * Math.PI * 2) * 19);
  const angle = isDetail ? manualAngle : autoAngle;
  const magnetized = Math.abs(angle) <= 14;
  const endY = magnetized ? 50 : 50 - angle * 2.1;
  const bulletT = (progress * 2) % 1;
  const bx = 28 + bulletT * 170;
  const by = (1 - bulletT) * (1 - bulletT) * 50 + 2 * (1 - bulletT) * bulletT * (50 - angle * 1.1) + bulletT * bulletT * endY;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-xl gap-4' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 240 102" className={`w-full ${isDetail ? 'max-h-[188px]' : 'h-[118px]'}`} role="img" aria-label="Bullet magnetism">
        {/* ±14° 磁吸扇区圆锥 */}
        <polygon points="28,50 198,20 198,80" fill={accent} opacity="0.11" />
        <line x1="28" y1="50" x2="198" y2={50 - angle * 2.1} stroke="var(--ink-muted)" strokeDasharray="4 3" strokeWidth="1.2" />
        <path
          d={`M 28 50 Q 118 ${50 - angle * 1.1} 198 ${endY}`}
          fill="none"
          stroke={magnetized ? accent : 'var(--accent-danger)'}
          strokeWidth="2.4"
        />
        <circle cx="28" cy="50" r="5" fill="var(--ink-primary)" />
        <circle cx={bx} cy={by} r="3.2" fill={magnetized ? accent : 'var(--accent-danger)'} />
        <circle
          cx="198"
          cy="50"
          r="11"
          fill={magnetized ? `color-mix(in srgb, ${accent} 24%, var(--bg-surface))` : 'var(--bg-surface)'}
          stroke={accent}
          strokeWidth="2"
        />
        <text x="120" y="94" textAnchor="middle" fontSize="7.4" fontWeight="500" fill={magnetized ? 'var(--accent-ok)' : 'var(--accent-danger)'}>
          {locale === 'zh'
            ? magnetized
              ? `偏移 ${angle}° 位于 ±14° 磁吸锥内 → 自动修正命中`
              : `偏移 ${angle}° 超出磁吸阈值 → 弹道脱靶`
            : magnetized
              ? `Offset ${angle}° within ±14° cone → Magnetized hit`
              : `Offset ${angle}° outside cone → Missed`}
        </text>
      </svg>
      {isDetail && (
        <DemoSlider
          label={locale === 'zh' ? '瞄准偏移角' : 'Aim offset'}
          min={-24}
          max={24}
          value={manualAngle}
          displayValue={`${manualAngle}°`}
          accent={accent}
          onChange={setManualAngle}
        />
      )}
    </div>
  );
}

/** 6. Squash and stretch（挤压与拉伸）：连续 60fps 严格面积守恒 (sx * sy = 1) 弹性弹跳 */
export function SquashStretchLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const progress = useDemoProgress(playing, cycle, 1800, 0.04);

  // 0..0.14 触地挤压回弹 -> 0.14..0.57 上升 -> 0.57..1 下落
  let y = 50;
  let sx = 1;
  if (progress < 0.16) {
    const u = Math.sin((progress / 0.16) * Math.PI);
    y = 72 + u * 4;
    sx = 1 + u * 0.36; // 最大压宽 1.36x
  } else {
    const airT = (progress - 0.16) / 0.84; // 0..1
    const heightNorm = Math.sin(airT * Math.PI); // 0 -> 1 -> 0
    const velocity = Math.abs(Math.cos(airT * Math.PI)); // 两端快，顶点 0
    y = 70 - heightNorm * 46;
    sx = 1 - velocity * 0.2; // 高速竖向拉伸，顶点恢复 1.0 正圆
  }
  const sy = 1 / sx; // 严格面积/体积守恒

  const stageLabel =
    progress < 0.16
      ? locale === 'zh'
        ? '触地挤压蓄能'
        : 'Impact squash'
      : Math.abs(progress - 0.58) < 0.14
        ? locale === 'zh'
          ? '顶点恢复正圆'
          : 'Apex sphere'
        : locale === 'zh'
          ? '高速运动拉伸'
          : 'Velocity stretch';

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-xl gap-3' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 220 106" className={`w-full ${isDetail ? 'max-h-[196px]' : 'h-[118px]'}`} role="img" aria-label="Squash and stretch">
        <line x1="24" y1="88" x2="196" y2="88" stroke="var(--border-strong)" strokeWidth="1.8" />
        <ellipse cx="110" cy="88" rx={12 + (y / 76) * 10} ry="2.6" fill="var(--ink-primary)" opacity="0.16" />
        <g transform={`translate(110 ${y}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`}>
          <circle cx="0" cy="0" r="17" fill={accent} />
          <circle cx="-5" cy="-5" r="3.5" fill="#FFFFFF" opacity="0.32" />
        </g>
        <text x="110" y="101" textAnchor="middle" fontSize="7.5" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
          {stageLabel} · sx×sy = {(sx * sy).toFixed(2)}
        </text>
      </svg>
    </div>
  );
}

/** 7. Screen shake / trauma（屏幕震动与创伤值）：rAF 平方曲线物理衰减，卡片自动周期轻震演示 */
export function ScreenShakeLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [trauma, setTrauma] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0, rot: 0 });
  const traumaRef = useRef(0);

  const addHit = (amount: number) => {
    const next = Math.min(1, traumaRef.current + amount);
    traumaRef.current = next;
    setTrauma(next);
  };

  // 卡片预览模式下每隔 2.9s 温和触发一次创伤衰减演示
  useEffect(() => {
    if (isDetail || !playing) return;
    addHit(0.62);
    const id = window.setInterval(() => addHit(0.62), 2900);
    return () => window.clearInterval(id);
  }, [isDetail, playing, cycle]);

  // 干净的 requestAnimationFrame 衰减循环，严禁在 setState 回调中嵌套 setState
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      if (traumaRef.current > 0.005) {
        const next = Math.max(0, traumaRef.current - dt * 0.95);
        traumaRef.current = next;
        const shake = next * next; // trauma^2 物理非线性衰减
        setTrauma(next);
        setOffset({
          x: Math.sin(now * 0.055) * shake * 10,
          y: Math.cos(now * 0.068) * shake * 7,
          rot: Math.sin(now * 0.048) * shake * 2.4,
        });
        rafId = window.requestAnimationFrame(step);
      } else if (traumaRef.current > 0) {
        traumaRef.current = 0;
        setTrauma(0);
        setOffset({ x: 0, y: 0, rot: 0 });
      }
    };

    if (trauma > 0.005) {
      rafId = window.requestAnimationFrame(step);
    }
    return () => window.cancelAnimationFrame(rafId);
  }, [trauma > 0.005]);

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-xl gap-4' : 'h-full justify-center px-3'}`}>
      <div
        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-center shadow-[0_1px_0_0_var(--ring-highlight)_inset]"
        style={{
          transform: `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0) rotate(${offset.rot.toFixed(2)}deg)`,
        }}
      >
        <div className="mb-2 flex items-center justify-between font-code text-[11px] text-[var(--ink-secondary)]">
          <span>trauma = {trauma.toFixed(2)}</span>
          <span style={{ color: accent }}>shake = trauma² = {(trauma * trauma).toFixed(2)}</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-stage)]">
          <div
            className="h-full rounded-full"
            style={{ width: `${trauma * 100}%`, backgroundColor: accent }}
          />
        </div>
      </div>
      {isDetail && (
        <DemoControlBar>
          <span className="text-xs text-[var(--ink-secondary)]">
            {locale === 'zh' ? '连续点击可叠加创伤值上限至 1.00' : 'Stack trauma up to 1.00'}
          </span>
          <div className="flex gap-2">
            <DemoActionButton onClick={() => addHit(0.35)}>
              {locale === 'zh' ? '轻击 +0.35' : 'Light +0.35'}
            </DemoActionButton>
            <DemoActionButton primary accent={accent} onClick={() => addHit(0.7)}>
              {locale === 'zh' ? '暴击 +0.70' : 'Heavy +0.70'}
            </DemoActionButton>
          </div>
        </DemoControlBar>
      )}
    </div>
  );
}
