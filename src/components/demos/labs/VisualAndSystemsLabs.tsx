import { useState } from 'react';
import type { DemoRenderProps } from '../DemoStage';
import {
  DemoActionButton,
  DemoControlBar,
  DemoSlider,
  DemoSwitch,
} from '../primitives';
import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';

/** 15. Nine-patch（九宫格缩放）：卡片自动往返伸缩验证四角零畸变，详情支持自由拖拽宽度 */
export function NinePatchLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [manualWidth, setManualWidth] = useState(210);
  const progress = useDemoProgress(playing, cycle, 3200, 0.7);
  const autoWidth = Math.round(112 + pingPong(progress) * 108);
  const width = isDetail ? manualWidth : autoWidth;

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-xl gap-4' : 'h-full justify-center px-3'}`}>
      <div className="flex w-full flex-col items-center gap-2">
        <div
          className="grid h-14 grid-cols-[14px_1fr_14px] grid-rows-[14px_1fr_14px] rounded-[10px] border-2 bg-[var(--bg-surface)] shadow-2xs"
          style={{ width, borderColor: accent }}
        >
          <span className="border-r border-b border-dashed opacity-50" style={{ borderColor: accent }} />
          <span className="border-b border-dashed opacity-45" style={{ borderColor: accent }} />
          <span className="border-b border-l border-dashed opacity-50" style={{ borderColor: accent }} />
          <span className="border-r border-dashed opacity-45" style={{ borderColor: accent }} />
          <span className="flex items-center justify-center whitespace-nowrap text-[10px] font-semibold text-[var(--ink-primary)]">
            {locale === 'zh' ? '四角曲率锁定' : 'Corners locked'}
          </span>
          <span className="border-l border-dashed opacity-45" style={{ borderColor: accent }} />
          <span className="border-t border-r border-dashed opacity-50" style={{ borderColor: accent }} />
          <span className="border-t border-dashed opacity-45" style={{ borderColor: accent }} />
          <span className="border-t border-l border-dashed opacity-50" style={{ borderColor: accent }} />
        </div>
        <span className="font-code text-[10px] text-[var(--ink-muted)]">
          {locale === 'zh'
            ? `宽度 ${width}px · 圆角恒定 10px`
            : `Width ${width}px · 10px radius preserved`}
        </span>
      </div>
      {isDetail && (
        <DemoSlider
          label={locale === 'zh' ? '拉伸容器宽度' : 'Container width'}
          min={104}
          max={320}
          value={manualWidth}
          displayValue={`${manualWidth}px`}
          accent={accent}
          onChange={setManualWidth}
        />
      )}
    </div>
  );
}

/** 16. Glassmorphism（毛玻璃拟态）：双光球在磨砂层背后丝滑漂移折射层次（卡片态固定模糊半径避免逐帧重算 backdrop-filter） */
export function GlassmorphismLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [manualBlur, setManualBlur] = useState(12);
  const blur = isDetail ? manualBlur : 12;

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-md gap-3.5' : 'h-full justify-center px-3'}`}>
      <div
        className="relative flex w-full items-center justify-center overflow-hidden rounded-xl p-5 shadow-xs"
        style={{ background: `linear-gradient(128deg, ${accent}, #1D4ED8)` }}
      >
        <div className="ow-anim-orb absolute -top-2 left-3 h-14 w-14 rounded-full bg-amber-300 opacity-85" />
        <div className="ow-anim-orb-alt absolute right-3 -bottom-3 h-16 w-16 rounded-full bg-emerald-300 opacity-80" />
        <div
          className="relative rounded-xl border border-white/45 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_1px_0_0_rgba(255,255,255,0.45)_inset]"
          style={{
            backgroundColor: isDetail ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.26)',
            ...(isDetail
              ? {
                  backdropFilter: `blur(${blur}px)`,
                  WebkitBackdropFilter: `blur(${blur}px)`,
                }
              : undefined),
          }}
        >
          <span className="font-code">blur({blur}px)</span> · {locale === 'zh' ? '通透磨砂层' : 'Frosted layer'}
        </div>
      </div>
      {isDetail && (
        <DemoSlider
          label={locale === 'zh' ? '背景模糊半径' : 'Backdrop blur'}
          min={0}
          max={24}
          value={manualBlur}
          displayValue={`${manualBlur}px`}
          accent={accent}
          onChange={setManualBlur}
        />
      )}
    </div>
  );
}

/** 17. Swiss grid（瑞士国际主义网格）：严格比例栏宽与基线辅助呼吸显隐 */
export function SwissGridLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [manualShowGrid, setManualShowGrid] = useState(true);
  const progress = useDemoProgress(playing && !isDetail, cycle, 3600, 0.85);
  const gridOpacity = isDetail ? (manualShowGrid ? 0.24 : 0) : 0.08 + pingPong(progress) * 0.22;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-md gap-3.5' : 'h-full justify-center px-3'}`}>
      <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[0_1px_0_0_var(--ring-highlight)_inset]">
        <div
          className="pointer-events-none absolute inset-0 grid grid-cols-6 gap-1.5 px-4 transition-opacity duration-300"
          style={{ opacity: gridOpacity }}
          aria-hidden="true"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-full" style={{ backgroundColor: accent }} />
          ))}
        </div>
        <div className="relative grid grid-cols-6 items-end gap-1.5">
          <div className="col-span-4 font-editorial text-xl font-bold leading-none text-[var(--ink-primary)]">
            Grid 06
          </div>
          <div className="col-span-2 text-right font-code text-[10px] text-[var(--ink-muted)]">1961 · CH</div>
          <div className="col-span-6 mt-2.5 border-t border-[var(--border-strong)] pt-1.5 text-[10.5px] text-[var(--ink-secondary)]">
            {locale === 'zh' ? '严守列宽比例与左对齐的理性秩序' : 'Mathematical columns, flush-left rational order'}
          </div>
        </div>
      </div>
      {isDetail && (
        <DemoControlBar>
          <DemoSwitch
            accent={accent}
            value={manualShowGrid ? 'show' : 'hide'}
            onChange={(v) => setManualShowGrid(v === 'show')}
            options={[
              { value: 'show', label: locale === 'zh' ? '显示栅格辅助线' : 'Show grid', tone: 'accent' },
              { value: 'hide', label: locale === 'zh' ? '隐藏辅助线' : 'Clean view', tone: 'neutral' },
            ]}
          />
          <span className="font-code text-xs text-[var(--ink-muted)]">6 Columns</span>
        </DemoControlBar>
      )}
    </div>
  );
}

/** 18. Linearizability（线性一致性）：唯一原子线性生效点决定并发读取的新旧偏序 */
export function LinearizabilityLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [manualPoint, setManualPoint] = useState(46);
  const progress = useDemoProgress(playing && !isDetail, cycle, 3400, 0.35);
  const point = isDetail ? manualPoint : Math.round(20 + pingPong(progress) * 68);
  const lineX = 40 + point * 1.5;
  const seesNew = lineX <= 142;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-xl gap-3.5' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 240 98" className={`w-full ${isDetail ? 'max-h-[184px]' : 'h-[114px]'}`} role="img" aria-label="Linearizability">
        {/* 唯一原子线性生效点激光线 */}
        <line x1={lineX} y1="10" x2={lineX} y2="80" stroke={accent} strokeWidth="2" strokeDasharray="3 2" />
        <circle cx={lineX} cy="30" r="4" fill={accent} />

        {/* 客户端 A 写区间 */}
        <rect x="34" y="22" width="124" height="16" rx="4.5" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.4" />
        <text x="96" y="33" textAnchor="middle" fontSize="7.8" fontFamily="var(--font-mono)" fill="var(--ink-primary)">
          A: write(x = 1)
        </text>

        {/* 客户端 B 并发读区间 */}
        <rect
          x="104"
          y="52"
          width="106"
          height="16"
          rx="4.5"
          fill="var(--bg-surface)"
          stroke={seesNew ? 'var(--accent-ok)' : 'var(--ink-muted)'}
          strokeWidth="1.5"
        />
        <text
          x="157"
          y="63"
          textAnchor="middle"
          fontSize="7.8"
          fontWeight="600"
          fontFamily="var(--font-mono)"
          fill={seesNew ? 'var(--accent-ok)' : 'var(--ink-secondary)'}
        >
          B: read(x) → {seesNew ? '1' : '0'}
        </text>

        <text x="120" y="91" textAnchor="middle" fontSize="7.4" fill="var(--ink-muted)">
          {locale === 'zh' ? '调用与返回间存在唯一原子生效点' : 'Single atomic commit point orders concurrent ops'}
        </text>
      </svg>
      {isDetail && (
        <DemoSlider
          label={locale === 'zh' ? '移动写操作生效点' : 'Linearization point'}
          min={12}
          max={88}
          value={manualPoint}
          displayValue={`t=${manualPoint}`}
          accent={accent}
          onChange={setManualPoint}
        />
      )}
    </div>
  );
}

/** 19. Deadlock freedom（无死锁）：固定全局加锁序打破循环等待 vs 交叉抢锁死锁 */
export function DeadlockLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [manualOrdered, setManualOrdered] = useState(true);
  const autoStep = useDemoStep(playing && !isDetail, cycle, 2, 2400, 0);
  const ordered = isDetail ? manualOrdered : autoStep === 0;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-xl gap-3.5' : 'h-full justify-center gap-2 px-3'}`}>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-center shadow-2xs">
          <div className="font-code text-[10px] text-[var(--ink-muted)]">Worker A</div>
          <div className="mt-1 font-code text-[11px] font-semibold text-[var(--ink-primary)]">
            Lock 1 → Lock 2
          </div>
        </div>
        <div
          className="rounded-xl border bg-[var(--bg-surface)] p-2.5 text-center shadow-2xs transition-colors"
          style={{ borderColor: ordered ? 'var(--accent-ok)' : 'var(--accent-danger)' }}
        >
          <div className="font-code text-[10px] text-[var(--ink-muted)]">Worker B</div>
          <div
            className="mt-1 font-code text-[11px] font-semibold"
            style={{ color: ordered ? 'var(--accent-ok)' : 'var(--accent-danger)' }}
          >
            {ordered ? 'Lock 1 → Lock 2' : 'Lock 2 ⇄ Lock 1'}
          </div>
        </div>
      </div>

      <div
        className="text-center text-[11px] font-medium"
        style={{ color: ordered ? 'var(--accent-ok)' : 'var(--accent-danger)' }}
      >
        {locale === 'zh'
          ? ordered
            ? '✓ 遵守全局同序加锁，消除环路等待'
            : '✕ 交叉持锁互等释放，陷入循环死锁'
          : ordered
            ? '✓ Total lock ordering prevents circular wait'
            : '✕ Cross-order wait triggers deadlock'}
      </div>

      {isDetail && (
        <DemoControlBar>
          <DemoSwitch
            accent={accent}
            value={manualOrdered ? 'ordered' : 'cross'}
            onChange={(v) => setManualOrdered(v === 'ordered')}
            options={[
              { value: 'ordered', label: locale === 'zh' ? '统一加锁序' : 'Ordered locks', tone: 'ok' },
              { value: 'cross', label: locale === 'zh' ? '交叉抢锁' : 'Cross locks', tone: 'danger' },
            ]}
          />
          <span className="font-code text-xs text-[var(--ink-muted)]">L1 &lt; L2</span>
        </DemoControlBar>
      )}
    </div>
  );
}

/** 20. Blue-green deployment（蓝绿部署）：负载均衡网关零停机秒切流光演示 */
export function BlueGreenLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [manualLive, setManualLive] = useState<'blue' | 'green'>('green');
  const autoStep = useDemoStep(playing && !isDetail, cycle, 2, 2400, 1);
  const live = isDetail ? manualLive : autoStep === 0 ? 'blue' : 'green';

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-md gap-3.5' : 'h-full justify-center gap-1.5 px-3'}`}>
      <svg viewBox="0 0 220 34" className="h-[30px] w-full" aria-hidden="true">
        <rect x="86" y="2" width="48" height="14" rx="4" fill="var(--bg-surface)" stroke="var(--border-strong)" />
        <text x="110" y="11.5" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-primary)">ROUTER</text>
        <path
          d="M 102 16 L 54 32"
          fill="none"
          stroke={live === 'blue' ? '#2563EB' : 'var(--border-subtle)'}
          strokeWidth={live === 'blue' ? 2.2 : 1.2}
          className={live === 'blue' ? 'ow-anim-dash' : undefined}
        />
        <path
          d="M 118 16 L 166 32"
          fill="none"
          stroke={live === 'green' ? '#16A34A' : 'var(--border-subtle)'}
          strokeWidth={live === 'green' ? 2.2 : 1.2}
          className={live === 'green' ? 'ow-anim-dash' : undefined}
        />
      </svg>

      <div className="grid grid-cols-2 gap-2.5">
        <div
          className="rounded-xl border-2 p-2.5 text-center transition-all"
          style={{
            borderColor: live === 'blue' ? '#2563EB' : 'var(--border-subtle)',
            backgroundColor: live === 'blue' ? 'color-mix(in srgb, #2563EB 12%, var(--bg-surface))' : 'var(--bg-surface)',
            opacity: live === 'blue' ? 1 : 0.62,
          }}
        >
          <div className="font-code text-[10px] font-semibold text-[#2563EB]">BLUE · v1</div>
          <div className="mt-0.5 text-xs font-semibold text-[var(--ink-primary)]">
            {locale === 'zh'
              ? live === 'blue'
                ? '100% 在线流量'
                : '热备待命'
              : live === 'blue'
                ? '100% traffic'
                : 'Hot standby'}
          </div>
        </div>
        <div
          className="rounded-xl border-2 p-2.5 text-center transition-all"
          style={{
            borderColor: live === 'green' ? '#16A34A' : 'var(--border-subtle)',
            backgroundColor: live === 'green' ? 'color-mix(in srgb, #16A34A 12%, var(--bg-surface))' : 'var(--bg-surface)',
            opacity: live === 'green' ? 1 : 0.62,
          }}
        >
          <div className="font-code text-[10px] font-semibold text-[#16A34A]">GREEN · v2</div>
          <div className="mt-0.5 text-xs font-semibold text-[var(--ink-primary)]">
            {locale === 'zh'
              ? live === 'green'
                ? '100% 在线流量'
                : '预热就绪'
              : live === 'green'
                ? '100% traffic'
                : 'Warm ready'}
          </div>
        </div>
      </div>

      {isDetail && (
        <DemoControlBar>
          <span className="text-xs text-[var(--ink-secondary)]">
            {locale === 'zh' ? '网关指针切换，零停机且可秒级回退' : 'Zero-downtime instant router flip'}
          </span>
          <DemoActionButton
            primary
            accent={accent}
            onClick={() => setManualLive((v) => (v === 'blue' ? 'green' : 'blue'))}
          >
            {locale === 'zh' ? '切换流量入口' : 'Flip router traffic'}
          </DemoActionButton>
        </DemoControlBar>
      )}
    </div>
  );
}
