import { useEffect, useRef, useState } from 'react';
import type { DemoRenderProps } from '../DemoStage';

/** 1. Coyote time（土狼时间）：角色走出边缘后 120ms 宽限窗口仍可起跳 */
export function CoyoteTimeLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [enabled, setEnabled] = useState(true);
  const [posX, setPosX] = useState(30);
  const [posY, setPosY] = useState(64);
  const [status, setStatus] = useState<'ground' | 'grace' | 'jumped' | 'fell'>('ground');
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    for (const tid of timersRef.current) {
      window.clearTimeout(tid);
      window.clearInterval(tid);
    }
    timersRef.current = [];
  };

  const runDemo = (withCoyote: boolean) => {
    setStatus('ground');
    setPosX(30);
    setPosY(64);

    // 走出边缘来到悬空区
    timersRef.current.push(
      window.setTimeout(() => {
        setPosX(126);
        setStatus(withCoyote ? 'grace' : 'fell');
      }, 350),
    );

    // 玩家在离边 120ms 后按下跳跃
    timersRef.current.push(
      window.setTimeout(() => {
        if (withCoyote) {
          setStatus('jumped');
          setPosX(176);
          setPosY(30);
        } else {
          setPosX(138);
          setPosY(96);
        }
      }, 760),
    );

    if (withCoyote) {
      timersRef.current.push(
        window.setTimeout(() => {
          setPosX(202);
          setPosY(64);
        }, 1180),
      );
    }
  };

  useEffect(() => {
    if (!playing) return () => clearAllTimers();
    runDemo(enabled);
    const id = window.setInterval(() => runDemo(enabled), 2400);
    return () => {
      window.clearInterval(id);
      clearAllTimers();
    };
  }, [playing, enabled, cycle]);

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-4 max-w-xl' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 240 112" className={`w-full ${isDetail ? 'max-h-[200px]' : 'h-[112px]'}`} role="img" aria-label="Coyote time">
        {/* 左侧平台与右侧目标平台 */}
        <rect x="12" y="74" width="102" height="14" rx="3" fill="var(--ink-primary)" opacity="0.85" />
        <rect x="164" y="74" width="64" height="14" rx="3" fill="var(--ink-primary)" opacity="0.85" />
        {/* 土狼宽限区 */}
        {enabled && (
          <rect x="114" y="74" width="24" height="14" rx="2" fill={accent} opacity="0.28" stroke={accent} strokeDasharray="3 2" />
        )}
        <text x="126" y="102" textAnchor="middle" fontSize="7" fill={enabled ? accent : 'var(--ink-muted)'}>
          {locale === 'zh' ? (enabled ? '120ms 宽限区' : '无宽限') : enabled ? '120ms grace' : 'No grace'}
        </text>
        {/* 角色方块 */}
        <rect
          x={posX - 8}
          y={posY - 8}
          width="16"
          height="16"
          rx="4"
          fill={status === 'fell' ? 'var(--accent-danger)' : status === 'jumped' ? 'var(--accent-ok)' : accent}
          style={{ transition: 'x 340ms cubic-bezier(0.22,1,0.36,1), y 340ms cubic-bezier(0.22,1,0.36,1)' }}
        />
        <text x="16" y="18" fontSize="8" fill="var(--ink-secondary)">
          {locale === 'zh'
            ? status === 'grace'
              ? '离开边缘 → 宽限期中'
              : status === 'jumped'
                ? '✓ 成功补跳登台'
                : status === 'fell'
                  ? '✕ 晚按 120ms 直接掉落'
                  : '奔跑接近边缘'
            : status === 'grace'
              ? 'Off ledge → in grace window'
              : status === 'jumped'
                ? '✓ Late jump saved'
                : status === 'fell'
                  ? '✕ 120ms late → fell off'
                  : 'Running toward ledge'}
        </text>
      </svg>

      {isDetail && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setEnabled(true); runDemo(true); }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer border ${enabled ? 'text-white border-transparent' : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'}`}
              style={enabled ? { backgroundColor: accent } : undefined}
            >
              {locale === 'zh' ? '开启土狼时间' : 'Enable coyote time'}
            </button>
            <button
              type="button"
              onClick={() => { setEnabled(false); runDemo(false); }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer border ${!enabled ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-transparent' : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'}`}
            >
              {locale === 'zh' ? '关闭对比' : 'Disable'}
            </button>
          </div>
          <button
            type="button"
            onClick={() => runDemo(enabled)}
            className="rounded-md border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] cursor-pointer"
          >
            {locale === 'zh' ? '立刻试跳一次' : 'Test jump'}
          </button>
        </div>
      )}
    </div>
  );
}

/** 2. Hitstop（顿帧 / 卡肉）：命中定格 4 帧强化重量感 */
export function HitstopLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [freezeEnabled, setFreezeEnabled] = useState(true);
  const [phase, setPhase] = useState<'idle' | 'strike' | 'freeze' | 'knock'>('idle');
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const tid of timersRef.current) {
      window.clearTimeout(tid);
    }
    timersRef.current = [];
  };

  const trigger = () => {
    setPhase('strike');
    timersRef.current.push(
      window.setTimeout(() => {
        if (freezeEnabled) {
          setPhase('freeze');
          timersRef.current.push(window.setTimeout(() => setPhase('knock'), 220));
        } else {
          setPhase('knock');
        }
      }, 160),
    );
    timersRef.current.push(window.setTimeout(() => setPhase('idle'), 980));
  };

  useEffect(() => {
    if (!playing) return () => clearTimers();
    trigger();
    const id = window.setInterval(trigger, 2100);
    return () => {
      window.clearInterval(id);
      clearTimers();
    };
  }, [playing, freezeEnabled, cycle]);

  const swordX = phase === 'idle' ? 42 : phase === 'knock' ? 92 : 108;
  const targetX = phase === 'knock' ? 182 : 132;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-4 max-w-xl' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 240 104" className={`w-full ${isDetail ? 'max-h-[190px]' : 'h-[108px]'}`} role="img" aria-label="Hitstop">
        <line x1="16" y1="84" x2="224" y2="84" stroke="var(--border-strong)" strokeWidth="1.5" />
        <rect x={swordX} y="44" width="26" height="40" rx="5" fill="var(--ink-primary)" style={{ transition: phase === 'freeze' ? 'none' : 'x 180ms ease-out' }} />
        <rect x={targetX} y="38" width="32" height="46" rx="5" fill={phase === 'freeze' ? accent : 'var(--bg-surface)'} stroke={accent} strokeWidth="2.2" style={{ transition: phase === 'freeze' ? 'none' : 'x 220ms cubic-bezier(0.22,1,0.36,1)' }} />
        {phase === 'freeze' && (
          <g>
            <circle cx="132" cy="56" r="18" fill="none" stroke={accent} strokeWidth="2.5" opacity="0.85" />
            <text x="120" y="20" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={accent}>FREEZE · 4 FRAMES</text>
          </g>
        )}
        {phase === 'knock' && !freezeEnabled && (
          <text x="120" y="20" textAnchor="middle" fontSize="8" fill="var(--ink-muted)">
            {locale === 'zh' ? '无定格（打击轻飘）' : 'No freeze (weightless hit)'}
          </text>
        )}
      </svg>

      {isDetail && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFreezeEnabled(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer border ${freezeEnabled ? 'text-white border-transparent' : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'}`}
              style={freezeEnabled ? { backgroundColor: accent } : undefined}
            >
              {locale === 'zh' ? '开启 4 帧顿帧' : 'Hitstop ON'}
            </button>
            <button
              type="button"
              onClick={() => setFreezeEnabled(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer border ${!freezeEnabled ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-transparent' : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'}`}
            >
              {locale === 'zh' ? '关闭顿帧' : 'Hitstop OFF'}
            </button>
          </div>
          <button type="button" onClick={trigger} className="rounded-md border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] cursor-pointer">
            {locale === 'zh' ? '触发重击' : 'Strike'}
          </button>
        </div>
      )}
    </div>
  );
}

/** 3. Impact frame（冲击帧）：严格单次高对比剪影帧（遵守 WCAG 2.3.1，绝不频闪） */
export function ImpactFrameLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [impactActive, setImpactActive] = useState(false);

  const fire = () => {
    setImpactActive(true);
    window.setTimeout(() => setImpactActive(false), 320);
  };

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-4 max-w-xl' : 'h-full justify-center px-3'}`}>
      <div
        className="relative flex items-center justify-center rounded-lg border border-[var(--border-subtle)] overflow-hidden transition-colors duration-100"
        style={{
          height: isDetail ? 184 : 108,
          backgroundColor: impactActive ? '#111113' : 'var(--bg-surface)',
        }}
      >
        <svg viewBox="0 0 220 96" className="h-full w-full" aria-hidden="true">
          {impactActive ? (
            <>
              <line x1="18" y1="78" x2="202" y2="18" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
              <circle cx="110" cy="48" r="22" fill="#FFFFFF" />
              <line x1="40" y1="16" x2="180" y2="82" stroke="#FFFFFF" strokeWidth="2" opacity="0.7" />
            </>
          ) : (
            <>
              <circle cx="110" cy="48" r="20" fill={accent} opacity="0.88" />
              <line x1="36" y1="72" x2="184" y2="24" stroke="var(--ink-primary)" strokeWidth="2.5" strokeDasharray="5 4" opacity="0.45" />
              <text x="110" y="88" textAnchor="middle" fontSize="8" fill="var(--ink-muted)">
                {locale === 'zh' ? '单次触发安全对比帧' : 'Single safe contrast frame'}
              </text>
            </>
          )}
        </svg>
      </div>
      {isDetail && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[var(--ink-secondary)]">
            {locale === 'zh' ? '仅在点击时呈现单次高对比冲击帧，避免连续闪烁。' : 'Single high-contrast impact frame on trigger.'}
          </span>
          <button
            type="button"
            onClick={fire}
            className="rounded-md px-3.5 py-1.5 text-xs font-medium text-white cursor-pointer"
            style={{ backgroundColor: accent }}
          >
            {locale === 'zh' ? '释放冲击帧' : 'Trigger impact'}
          </button>
        </div>
      )}
    </div>
  );
}

/** 4. Input buffering（输入缓冲）：落地前预按指令仍可无缝触发 */
export function InputBufferingLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [buffered, setBuffered] = useState(true);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!playing) return;
    setStep(0);
    const id = window.setInterval(() => setStep((s) => (s + 1) % 4), 1000);
    return () => window.clearInterval(id);
  }, [playing, cycle]);

  const y = [28, 54, 78, buffered ? 34 : 78][step] ?? 54;
  const pressedEarly = step === 1;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-4 max-w-xl' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 240 104" className={`w-full ${isDetail ? 'max-h-[190px]' : 'h-[108px]'}`} role="img" aria-label="Input buffering">
        <line x1="16" y1="86" x2="224" y2="86" stroke="var(--border-strong)" strokeWidth="2" />
        {/* 缓冲窗口带 */}
        {buffered && (
          <rect x="16" y="64" width="208" height="22" fill={accent} opacity="0.14" />
        )}
        <circle cx={48 + step * 48} cy={y} r="9" fill={accent} style={{ transition: 'cx 380ms ease, cy 380ms cubic-bezier(0.22,1,0.36,1)' }} />
        {pressedEarly && (
          <text x="120" y="20" textAnchor="middle" fontSize="8" fill={accent} fontWeight="600">
            {locale === 'zh' ? '提前按键已写入缓冲队列 (150ms)' : 'Early press buffered (150ms)'}
          </text>
        )}
        {step === 3 && (
          <text x="120" y="20" textAnchor="middle" fontSize="8" fill={buffered ? 'var(--accent-ok)' : 'var(--accent-danger)'} fontWeight="600">
            {locale === 'zh'
              ? buffered
                ? '✓ 落地瞬间自动起跳'
                : '✕ 提前按键被吞掉'
              : buffered
                ? '✓ Auto-jumped on landing'
                : '✕ Early press dropped'}
          </text>
        )}
        <text x="220" y="78" textAnchor="end" fontSize="7" fill="var(--ink-muted)">
          {locale === 'zh' ? (buffered ? '150ms 缓冲窗' : '无缓冲') : buffered ? '150ms buffer' : 'No buffer'}
        </text>
      </svg>
      {isDetail && (
        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => setBuffered(true)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer border ${buffered ? 'text-white border-transparent' : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'}`}
            style={buffered ? { backgroundColor: accent } : undefined}
          >
            {locale === 'zh' ? '开启输入缓冲' : 'Buffer ON'}
          </button>
          <button
            type="button"
            onClick={() => setBuffered(false)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer border ${!buffered ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-transparent' : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'}`}
          >
            {locale === 'zh' ? '关闭对比' : 'Buffer OFF'}
          </button>
        </div>
      )}
    </div>
  );
}

/** 5. Bullet magnetism（子弹磁吸）：调节偏差角观察弹道自动微调吸附 */
export function BulletMagnetismLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [angle, setAngle] = useState(8);
  const magnetized = Math.abs(angle) <= 14;
  const endY = magnetized ? 50 : 50 - angle * 2.2;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-4 max-w-xl' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 240 100" className={`w-full ${isDetail ? 'max-h-[180px]' : 'h-[104px]'}`} role="img" aria-label="Bullet magnetism">
        {/* 磁吸圆锥 */}
        <polygon points="28,50 198,20 198,80" fill={accent} opacity="0.1" />
        {/* 原始瞄准虚线 */}
        <line x1="28" y1="50" x2="198" y2={50 - angle * 2.2} stroke="var(--ink-muted)" strokeDasharray="4 3" strokeWidth="1.2" />
        {/* 实际吸附弹道 */}
        <path
          d={`M 28 50 Q 118 ${50 - angle * 1.1} 198 ${endY}`}
          fill="none"
          stroke={magnetized ? accent : 'var(--accent-danger)'}
          strokeWidth="2.5"
        />
        <circle cx="28" cy="50" r="5" fill="var(--ink-primary)" />
        <circle cx="198" cy="50" r="11" fill={magnetized ? accent : 'var(--bg-surface)'} stroke={accent} strokeWidth="2" opacity="0.9" />
        <text x="120" y="92" textAnchor="middle" fontSize="7.5" fill={magnetized ? 'var(--accent-ok)' : 'var(--ink-muted)'}>
          {locale === 'zh'
            ? magnetized
              ? `偏移 ${angle}° 在磁吸角内 → 命中`
              : `偏移 ${angle}° 超出阈值 → 脱靶`
            : magnetized
              ? `${angle}° within cone → Hit`
              : `${angle}° outside cone → Miss`}
        </text>
      </svg>
      {isDetail && (
        <label className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs text-[var(--ink-secondary)]">
          <span className="shrink-0">{locale === 'zh' ? '瞄准偏移角' : 'Aim offset'}</span>
          <input
            type="range"
            min={-24}
            max={24}
            value={angle}
            onChange={(e) => setAngle(Number(e.target.value))}
            className="flex-1 accent-[var(--accent-brand)]"
          />
          <span className="w-10 text-right font-code text-[var(--ink-primary)]">{angle}°</span>
        </label>
      )}
    </div>
  );
}

/** 6. Squash and stretch（挤压与拉伸）：体积守恒弹性形变 */
export function SquashStretchLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setFrame((f) => (f + 1) % 4), 480);
    return () => window.clearInterval(id);
  }, [playing, cycle]);

  const states = [
    { y: 74, sx: 1.32, sy: 0.72, label: locale === 'zh' ? '触地挤压' : 'Impact squash' },
    { y: 42, sx: 0.82, sy: 1.24, label: locale === 'zh' ? '起跳拉伸' : 'Jump stretch' },
    { y: 24, sx: 1.0, sy: 1.0, label: locale === 'zh' ? '顶点圆球' : 'Apex sphere' },
    { y: 48, sx: 0.84, sy: 1.2, label: locale === 'zh' ? '下落拉长' : 'Fall stretch' },
  ];
  const st = states[frame] ?? states[0]!;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-xl' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 220 104" className={`w-full ${isDetail ? 'max-h-[190px]' : 'h-[106px]'}`} role="img" aria-label="Squash and stretch">
        <line x1="20" y1="88" x2="200" y2="88" stroke="var(--border-strong)" strokeWidth="2" />
        <g transform={`translate(110 ${st.y}) scale(${st.sx} ${st.sy})`} style={{ transition: 'transform 260ms cubic-bezier(0.22,1,0.36,1)' }}>
          <circle cx="0" cy="0" r="18" fill={accent} />
        </g>
        <text x="110" y="100" textAnchor="middle" fontSize="8" fill="var(--ink-secondary)">
          {locale === 'zh' ? `${st.label} · 面积保持守恒` : `${st.label} · volume preserved`}
        </text>
      </svg>
    </div>
  );
}

/** 7. Screen shake / trauma（屏幕震动与创伤值）：点击叠 trauma 平方衰减 */
export function ScreenShakeLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [trauma, setTrauma] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (trauma <= 0.01) {
      setOffset({ x: 0, y: 0 });
      return;
    }
    const id = window.setInterval(() => {
      setTrauma((t) => {
        const next = Math.max(0, t - 0.06);
        const amp = next * next * 12;
        setOffset({
          x: Math.sin(next * 52) * amp,
          y: Math.cos(next * 61) * amp * 0.7,
        });
        return next;
      });
    }, 32);
    return () => window.clearInterval(id);
  }, [trauma > 0.01]);

  const addHit = (amount: number) => setTrauma((t) => Math.min(1, t + amount));

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'gap-4 max-w-xl' : 'h-full justify-center px-3'}`}>
      <div
        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-center"
        style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
      >
        <div className="mb-2 text-xs font-code text-[var(--ink-muted)]">
          trauma = {trauma.toFixed(2)} · shake = {(trauma * trauma).toFixed(2)}
        </div>
        <div className="mx-auto h-2.5 w-full max-w-[200px] overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div className="h-full transition-[width] duration-75" style={{ width: `${trauma * 100}%`, backgroundColor: accent }} />
        </div>
      </div>
      {isDetail && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => addHit(0.35)}
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
          >
            {locale === 'zh' ? '轻击 +0.35' : 'Light +0.35'}
          </button>
          <button
            type="button"
            onClick={() => addHit(0.7)}
            className="rounded-md px-3.5 py-1.5 text-xs font-medium text-white cursor-pointer"
            style={{ backgroundColor: accent }}
          >
            {locale === 'zh' ? '暴击 +0.70' : 'Heavy +0.70'}
          </button>
        </div>
      )}
    </div>
  );
}
