import { useState } from 'react';
import type { DemoRenderProps } from '../DemoStage';

/** 15. Nine-patch（九宫格缩放）：保角不拉伸 */
export function NinePatchLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [width, setWidth] = useState(190);

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'gap-4 max-w-xl' : 'h-full justify-center px-3'}`}>
      <div className="flex w-full flex-col items-center gap-2">
        <div
          className="grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] h-14 rounded-lg border-2 bg-[var(--bg-surface)] transition-[width] duration-150"
          style={{ width: isDetail ? width : 172, borderColor: accent }}
        >
          <span className="border-r border-b border-dashed opacity-45" style={{ borderColor: accent }} />
          <span className="border-b border-dashed opacity-45" style={{ borderColor: accent }} />
          <span className="border-l border-b border-dashed opacity-45" style={{ borderColor: accent }} />
          <span className="border-r border-dashed opacity-45" style={{ borderColor: accent }} />
          <span className="flex items-center justify-center text-[10px] font-medium text-[var(--ink-primary)] whitespace-nowrap">
            {locale === 'zh' ? '四角保形' : 'Fixed corners'}
          </span>
          <span className="border-l border-dashed opacity-45" style={{ borderColor: accent }} />
          <span className="border-r border-t border-dashed opacity-45" style={{ borderColor: accent }} />
          <span className="border-t border-dashed opacity-45" style={{ borderColor: accent }} />
          <span className="border-l border-t border-dashed opacity-45" style={{ borderColor: accent }} />
        </div>
        <span className="font-code text-[10px] text-[var(--ink-muted)]">
          {locale === 'zh'
            ? `宽度 ${isDetail ? width : 172}px · 圆角保持 8px`
            : `Width ${isDetail ? width : 172}px · 8px corners locked`}
        </span>
      </div>
      {isDetail && (
        <label className="flex w-full items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs text-[var(--ink-secondary)]">
          <span>{locale === 'zh' ? '拉伸宽度' : 'Width'}</span>
          <input type="range" min={100} max={320} value={width} onChange={(e) => setWidth(Number(e.target.value))} className="flex-1 accent-[var(--accent-brand)]" />
        </label>
      )}
    </div>
  );
}

/** 16. Glassmorphism（毛玻璃拟态） */
export function GlassmorphismLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [blur, setBlur] = useState(12);

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'gap-3 max-w-md' : 'h-full justify-center px-3'}`}>
      <div className="relative flex w-full items-center justify-center overflow-hidden rounded-lg p-5" style={{ background: `linear-gradient(125deg, ${accent}, #2563eb)` }}>
        <div className="absolute -left-3 -top-3 h-14 w-14 rounded-full bg-amber-300 opacity-80" />
        <div className="absolute -bottom-3 right-2 h-16 w-16 rounded-full bg-emerald-300 opacity-75" />
        <div
          className="relative rounded-lg border border-white/40 px-4 py-2.5 text-xs font-semibold text-white"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.22)',
            backdropFilter: `blur(${blur}px)`,
          }}
        >
          blur({blur}px) · {locale === 'zh' ? '毛玻璃层' : 'Frosted glass'}
        </div>
      </div>
      {isDetail && (
        <label className="flex w-full items-center gap-3 text-xs text-[var(--ink-secondary)]">
          <span>{locale === 'zh' ? '模糊强度' : 'Blur'}</span>
          <input type="range" min={0} max={24} value={blur} onChange={(e) => setBlur(Number(e.target.value))} className="flex-1 accent-[var(--accent-brand)]" />
        </label>
      )}
    </div>
  );
}

/** 17. Swiss grid（瑞士国际主义网格） */
export function SwissGridLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [showGrid, setShowGrid] = useState(true);

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-md' : 'h-full justify-center px-3'}`}>
      <div className="relative overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        {showGrid && (
          <div className="pointer-events-none absolute inset-0 grid grid-cols-6 gap-1.5 px-4 opacity-25" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-full" style={{ backgroundColor: accent }} />
            ))}
          </div>
        )}
        <div className="relative grid grid-cols-6 gap-1.5 items-end">
          <div className="col-span-4 font-editorial text-xl font-bold leading-none text-[var(--ink-primary)]">
            Grid 06
          </div>
          <div className="col-span-2 text-right font-code text-[10px] text-[var(--ink-muted)]">1961</div>
          <div className="col-span-6 mt-2 border-t border-[var(--border-strong)] pt-1.5 text-[10px] text-[var(--ink-secondary)]">
            {locale === 'zh' ? '严守列宽与左对齐的理性秩序' : 'Strict columns, flush-left rational order'}
          </div>
        </div>
      </div>
      {isDetail && (
        <button
          type="button"
          onClick={() => setShowGrid((s) => !s)}
          className="self-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
        >
          {showGrid ? (locale === 'zh' ? '隐藏网格辅助线' : 'Hide grid') : (locale === 'zh' ? '显示网格辅助线' : 'Show grid')}
        </button>
      )}
    </div>
  );
}

/** 18. Linearizability（线性一致性） */
export function LinearizabilityLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [point, setPoint] = useState(52);

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-xl' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 240 96" className={`w-full ${isDetail ? 'max-h-[180px]' : 'h-[100px]'}`} role="img" aria-label="Linearizability">
        {/* 垂直线性点 */}
        <line x1={40 + point * 1.6} y1="12" x2={40 + point * 1.6} y2="84" stroke={accent} strokeWidth="2" strokeDasharray="3 2" />
        {/* 客户端 A 写 */}
        <rect x="34" y="22" width="120" height="16" rx="4" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.4" />
        <text x="94" y="33" textAnchor="middle" fontSize="8" fill="var(--ink-primary)">A: write(x = 1)</text>
        {/* 客户端 B 读 */}
        <rect x="96" y="54" width="110" height="16" rx="4" fill="var(--bg-surface)" stroke={accent} strokeWidth="1.4" />
        <text x="151" y="65" textAnchor="middle" fontSize="8" fill={accent}>B: read(x) → {point < 65 ? '1' : '0'}</text>
        <text x="120" y="90" textAnchor="middle" fontSize="7.5" fill="var(--ink-muted)">
          {locale === 'zh' ? '唯一原子生效点决定全局偏序' : 'Single atomic commit point orders all ops'}
        </text>
      </svg>
      {isDetail && (
        <label className="flex items-center gap-3 text-xs text-[var(--ink-secondary)]">
          <span>{locale === 'zh' ? '移动写操作线性点' : 'Linearization point'}</span>
          <input type="range" min={10} max={90} value={point} onChange={(e) => setPoint(Number(e.target.value))} className="flex-1 accent-[var(--accent-brand)]" />
        </label>
      )}
    </div>
  );
}

/** 19. Deadlock freedom（无死锁） */
export function DeadlockLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [ordered, setOrdered] = useState(true);

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-xl' : 'h-full justify-center px-3'}`}>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-center">
          <div className="text-[10px] font-code text-[var(--ink-muted)]">Worker A</div>
          <div className="mt-1 text-[11px] font-medium text-[var(--ink-primary)]">Lock 1 → Lock 2</div>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-center">
          <div className="text-[10px] font-code text-[var(--ink-muted)]">Worker B</div>
          <div className="mt-1 text-[11px] font-medium" style={{ color: ordered ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {ordered ? 'Lock 1 → Lock 2' : 'Lock 2 → Lock 1'}
          </div>
        </div>
      </div>
      <div className="mt-1 text-center text-[11px] font-medium" style={{ color: ordered ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
        {locale === 'zh'
          ? ordered
            ? '✓ 同序加锁消除环路等待'
            : '✕ 互相等待对方释放，发生死锁'
          : ordered
            ? '✓ Shared lock order breaks circular wait'
            : '✕ Circular wait triggers deadlock'}
      </div>
      {isDetail && (
        <div className="flex justify-center gap-2">
          <button type="button" onClick={() => setOrdered(true)} className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer border ${ordered ? 'text-white border-transparent' : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'}`} style={ordered ? { backgroundColor: accent } : undefined}>
            {locale === 'zh' ? '统一加锁序' : 'Ordered locks'}
          </button>
          <button type="button" onClick={() => setOrdered(false)} className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer border ${!ordered ? 'bg-[var(--accent-danger)] text-white border-transparent' : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'}`}>
            {locale === 'zh' ? '交叉抢锁' : 'Cross locks'}
          </button>
        </div>
      )}
    </div>
  );
}

/** 20. Blue-green deployment（蓝绿部署） */
export function BlueGreenLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [live, setLive] = useState<'blue' | 'green'>('blue');

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-md' : 'h-full justify-center px-3'}`}>
      <div className="grid grid-cols-2 gap-2.5">
        <div
          className="rounded-lg border-2 p-2.5 text-center transition-all"
          style={{
            borderColor: live === 'blue' ? '#2563EB' : 'var(--border-subtle)',
            backgroundColor: live === 'blue' ? 'color-mix(in srgb, #2563EB 12%, var(--bg-surface))' : 'var(--bg-surface)',
            opacity: live === 'blue' ? 1 : 0.6,
          }}
        >
          <div className="font-code text-[10px] text-[#2563EB]">BLUE · v1</div>
          <div className="mt-1 text-xs font-semibold text-[var(--ink-primary)]">
            {locale === 'zh'
              ? live === 'blue'
                ? '100% 流量'
                : '热备待命'
              : live === 'blue'
                ? '100% traffic'
                : 'Hot standby'}
          </div>
        </div>
        <div
          className="rounded-lg border-2 p-2.5 text-center transition-all"
          style={{
            borderColor: live === 'green' ? '#16A34A' : 'var(--border-subtle)',
            backgroundColor: live === 'green' ? 'color-mix(in srgb, #16A34A 12%, var(--bg-surface))' : 'var(--bg-surface)',
            opacity: live === 'green' ? 1 : 0.6,
          }}
        >
          <div className="font-code text-[10px] text-[#16A34A]">GREEN · v2</div>
          <div className="mt-1 text-xs font-semibold text-[var(--ink-primary)]">
            {locale === 'zh'
              ? live === 'green'
                ? '100% 流量'
                : '预热就绪'
              : live === 'green'
                ? '100% traffic'
                : 'Warm ready'}
          </div>
        </div>
      </div>
      {isDetail && (
        <button
          type="button"
          onClick={() => setLive((v) => (v === 'blue' ? 'green' : 'blue'))}
          className="self-center rounded-md px-4 py-1.5 text-xs font-medium text-white cursor-pointer"
          style={{ backgroundColor: accent }}
        >
          {locale === 'zh' ? '切换流量入口（秒级回滚）' : 'Flip router traffic'}
        </button>
      )}
    </div>
  );
}
