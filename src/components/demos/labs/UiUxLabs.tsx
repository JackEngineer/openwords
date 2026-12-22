import { useEffect, useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import type { DemoRenderProps } from '../DemoStage';
import { DemoActionButton, DemoControlBar, DemoSwitch } from '../primitives';
import { easeInOutCubic, pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';

/** 8. Optimistic UI（乐观更新）：点击 0ms 即亮，失败时自动平滑回滚 */
export function OptimisticUiLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(128);
  const [simulateFail, setSimulateFail] = useState(false);
  const [noteState, setNoteState] = useState<'idle' | 'pending' | 'failed' | 'confirmed'>('idle');
  const autoStep = useDemoStep(playing && !isDetail, cycle, 3, 1200, 2);

  const cardLiked = isDetail ? liked : autoStep >= 1;
  const cardCount = isDetail ? count : autoStep >= 1 ? 129 : 128;
  const effectiveState = isDetail
    ? noteState
    : autoStep === 0
      ? 'idle'
      : autoStep === 1
        ? 'pending'
        : 'confirmed';

  const toggleOptimistic = () => {
    const next = !liked;
    setLiked(next);
    setCount((c) => c + (next ? 1 : -1));
    setNoteState('pending');

    window.setTimeout(() => {
      if (simulateFail) {
        setLiked(!next);
        setCount((c) => c + (next ? -1 : 1));
        setNoteState('failed');
      } else {
        setNoteState('confirmed');
      }
    }, 750);
  };

  const noteText =
    effectiveState === 'pending'
      ? locale === 'zh'
        ? '0ms 即时更新界面，后台同步中…'
        : 'Updated in 0ms, syncing…'
      : effectiveState === 'failed'
        ? locale === 'zh'
          ? '✕ 请求失败，已自动无损回滚'
          : '✕ Request failed, rolled back'
        : effectiveState === 'confirmed'
          ? locale === 'zh'
            ? '✓ 服务端异步确认完成'
            : '✓ Confirmed by server'
          : locale === 'zh'
            ? '点击体验零延迟乐观反馈'
            : 'Click for instant feedback';

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-md gap-4' : 'h-full justify-center px-3'}`}>
      <div className="flex w-full flex-col items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3.5 shadow-[0_1px_0_0_var(--ring-highlight)_inset]">
        <button
          type="button"
          onClick={isDetail ? toggleOptimistic : undefined}
          className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-all active:scale-95 cursor-pointer"
          style={{
            borderColor: cardLiked ? accent : 'var(--border-strong)',
            backgroundColor: cardLiked ? `color-mix(in srgb, ${accent} 14%, var(--bg-surface))` : 'var(--bg-canvas)',
            color: cardLiked ? accent : 'var(--ink-primary)',
          }}
        >
          <Heart className="h-4 w-4 transition-transform" style={{ transform: cardLiked ? 'scale(1.12)' : 'scale(1)' }} fill={cardLiked ? accent : 'none'} aria-hidden="true" />
          <span className="font-code font-semibold">{cardCount}</span>
        </button>
        <span
          className="min-h-[16px] text-[11px] font-medium"
          style={{
            color:
              effectiveState === 'failed'
                ? 'var(--accent-danger)'
                : effectiveState === 'confirmed'
                  ? 'var(--accent-ok)'
                  : 'var(--ink-muted)',
          }}
        >
          {noteText}
        </span>
      </div>

      {isDetail && (
        <DemoControlBar>
          <DemoSwitch
            accent={accent}
            value={simulateFail ? 'fail' : 'ok'}
            onChange={(v) => setSimulateFail(v === 'fail')}
            options={[
              { value: 'ok', label: locale === 'zh' ? '服务端正常返回' : 'Server 200 OK', tone: 'ok' },
              { value: 'fail', label: locale === 'zh' ? '模拟失败回滚' : 'Simulate 500 Rollback', tone: 'danger' },
            ]}
          />
          <DemoActionButton primary accent={accent} onClick={toggleOptimistic}>
            {locale === 'zh' ? '触发点赞' : 'Toggle like'}
          </DemoActionButton>
        </DemoControlBar>
      )}
    </div>
  );
}

/** 9. Safe triangle（安全三角菜单容错）：斜向滑向子菜单的动态光标演示 + 真实悬停体验 */
export function SafeTriangleLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [openMenu, setOpenMenu] = useState(true);
  const [inSafeZone, setInSafeZone] = useState(false);
  const progress = useDemoProgress(playing, cycle, 3000, 0.55);
  const t = easeInOutCubic(pingPong(progress));

  // 模拟光标沿斜向对角线从左栏首项 (26, 22) 穿过安全三角前往右栏子项 (82, 54)
  const cursorX = 28 + t * 56;
  const cursorY = 22 + t * 34;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-md gap-3' : 'h-full justify-center px-3'}`}>
      <div
        className="relative grid grid-cols-2 gap-1.5 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 shadow-[0_1px_0_0_var(--ring-highlight)_inset]"
        onMouseLeave={() => setInSafeZone(false)}
      >
        <div className="space-y-1">
          {(locale === 'zh' ? ['游戏手感', 'UI/UX', '系统架构'] : ['Game Feel', 'UI/UX', 'Systems']).map((item, i) => (
            <button
              key={item}
              type="button"
              onMouseEnter={() => {
                if (i === 0) setOpenMenu(true);
                setInSafeZone(i === 0);
              }}
              className="w-full rounded-md px-2.5 py-1.5 text-left text-xs font-medium cursor-pointer transition-colors"
              style={{
                backgroundColor: i === 0 && openMenu ? `color-mix(in srgb, ${accent} 14%, var(--bg-subtle))` : 'transparent',
                color: i === 0 && openMenu ? accent : 'var(--ink-secondary)',
              }}
            >
              {item} {i === 0 ? '›' : ''}
            </button>
          ))}
        </div>

        {/* 安全三角区域与模拟斜向光标轨迹 */}
        <svg viewBox="0 0 120 88" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <polygon
            points="30,22 63,10 63,78"
            fill={accent}
            opacity={inSafeZone || !isDetail ? '0.2' : '0.12'}
            stroke={accent}
            strokeDasharray="3 2"
            strokeWidth="1"
          />
          <line x1="28" y1="22" x2="84" y2="56" stroke={accent} strokeWidth="1.2" strokeDasharray="2 2" opacity="0.6" />
          <circle cx={cursorX} cy={cursorY} r="3.2" fill={accent} />
        </svg>

        <div className={`space-y-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1.5 transition-opacity ${openMenu ? 'opacity-100' : 'opacity-30'}`}>
          {['Coyote time', 'Hitstop', 'Buffering'].map((sub, idx) => (
            <div
              key={sub}
              className="rounded px-2 py-1 text-[10.5px] text-[var(--ink-primary)]"
              style={{
                backgroundColor: idx === 1 && t > 0.72 ? `color-mix(in srgb, ${accent} 14%, transparent)` : undefined,
              }}
            >
              {sub}
            </div>
          ))}
        </div>
      </div>
      {isDetail && (
        <p className="text-center text-xs text-[var(--ink-secondary)]">
          {locale === 'zh'
            ? '光标斜向穿过虚线安全三角前往右侧子菜单时，途经下方主项也不会误关菜单。'
            : 'Diagonal pointer travel stays shielded inside the dashed safe triangle.'}
        </p>
      )}
    </div>
  );
}

/** 10. Progressive disclosure（渐进式披露）：平滑零跳动抽屉展开与折叠 */
export function ProgressiveDisclosureLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [manualExpanded, setManualExpanded] = useState(false);
  const autoStep = useDemoStep(playing && !isDetail, cycle, 2, 2200, 1);
  const expanded = isDetail ? manualExpanded : autoStep === 1;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-md gap-3' : 'h-full justify-center px-3'}`}>
      <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[0_1px_0_0_var(--ring-highlight)_inset]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--ink-primary)]">
            {locale === 'zh' ? '基础导出配置' : 'Quick export'}
          </span>
          <span
            className="rounded-md px-2 py-0.5 font-code text-[10px] font-semibold"
            style={{ backgroundColor: `color-mix(in srgb, ${accent} 14%, transparent)`, color: accent }}
          >
            JSON · UTF-8
          </span>
        </div>

        <button
          type="button"
          onClick={() => setManualExpanded((e) => !e)}
          className="flex w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-left text-[11px] font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
        >
          <span>
            {locale === 'zh'
              ? expanded
                ? '收起低频进阶参数'
                : '按需展开进阶参数'
              : expanded
                ? 'Hide advanced options'
                : 'Show advanced options'}
          </span>
          <span className="font-code text-xs transition-transform duration-200" style={{ transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)' }}>
            ›
          </span>
        </button>

        <div
          className="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
          style={{
            gridTemplateRows: expanded ? '1fr' : '0fr',
            opacity: expanded ? 1 : 0,
          }}
        >
          <div className="overflow-hidden">
            <div className="grid grid-cols-2 gap-1.5 pt-1 text-[10.5px] text-[var(--ink-secondary)]">
              <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2 py-1">
                {locale === 'zh' ? '✓ 附带信源 URL' : '✓ Include URLs'}
              </div>
              <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2 py-1">
                {locale === 'zh' ? '✓ 压缩缩进空白' : '✓ Minify output'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** 11. Skeleton screen（骨架屏）：流光骨架平滑过渡至真实内容 vs 白屏转圈 */
export function SkeletonScreenLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [variant, setVariant] = useState<'skeleton' | 'spinner'>('skeleton');
  const step = useDemoStep(playing, cycle, 2, 2200, 0);
  const loaded = step === 1 && !isDetail;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-md gap-3.5' : 'h-full justify-center px-3'}`}>
      <div className="flex min-h-[92px] flex-col justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[0_1px_0_0_var(--ring-highlight)_inset]">
        {loaded ? (
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--ink-primary)]">
              {locale === 'zh' ? '0 CLS 原位无缝呈现内容' : 'Zero-CLS hydrated content'}
            </div>
            <div className="text-[11px] text-[var(--ink-secondary)]">
              {locale === 'zh' ? '轮廓尺寸与真实排版严丝合缝，告别跳动。' : 'Geometry matches final layout with zero shift.'}
            </div>
          </div>
        ) : variant === 'skeleton' ? (
          <div className="space-y-2">
            <div className="relative h-3.5 w-2/5 overflow-hidden rounded bg-[var(--bg-subtle)]">
              <div
                className="ow-anim-shimmer absolute inset-0"
                style={{
                  background: `linear-gradient(90deg, transparent, color-mix(in srgb, ${accent} 22%, transparent), transparent)`,
                }}
              />
            </div>
            <div className="relative h-2.5 w-full overflow-hidden rounded bg-[var(--bg-subtle)]">
              <div
                className="ow-anim-shimmer absolute inset-0"
                style={{
                  background: `linear-gradient(90deg, transparent, color-mix(in srgb, ${accent} 16%, transparent), transparent)`,
                }}
              />
            </div>
            <div className="h-2.5 w-3/4 rounded bg-[var(--bg-subtle)]" />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-[var(--ink-muted)]">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--border-strong)] border-t-[var(--ink-primary)]" />
            <span className="text-[11px]">{locale === 'zh' ? '空白等待中…' : 'Blank spinner…'}</span>
          </div>
        )}
      </div>

      {isDetail && (
        <DemoControlBar>
          <DemoSwitch
            accent={accent}
            value={variant}
            onChange={setVariant}
            options={[
              { value: 'skeleton', label: locale === 'zh' ? '结构骨架屏' : 'Skeleton', tone: 'accent' },
              { value: 'spinner', label: locale === 'zh' ? '白屏转圈' : 'Spinner', tone: 'neutral' },
            ]}
          />
          <span className="font-code text-xs text-[var(--ink-muted)]">CLS = 0.00</span>
        </DemoControlBar>
      )}
    </div>
  );
}

/** 12. Fitts's law（菲茨定律）：近处大目标极速命中 vs 远处小目标减速微调 */
export function FittsLawLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [hits, setHits] = useState(0);
  const [target, setTarget] = useState<'large' | 'small'>('large');
  const progress = useDemoProgress(playing, cycle, 3000, 0.45);
  const toLarge = progress < 0.5;
  const subT = easeInOutCubic(toLarge ? progress * 2 : (progress - 0.5) * 2);

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-md gap-3.5' : 'h-full justify-center px-3'}`}>
      <div className="relative flex items-center justify-around overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-5 shadow-[0_1px_0_0_var(--ring-highlight)_inset]">
        <button
          type="button"
          onClick={() => {
            setTarget('large');
            setHits((h) => h + 1);
          }}
          className="relative rounded-xl font-medium text-white transition-transform active:scale-95 cursor-pointer"
          style={{
            width: isDetail ? 120 : 92,
            height: isDetail ? 46 : 40,
            backgroundColor: accent,
            fontSize: 12,
            boxShadow: toLarge && !isDetail ? `0 0 0 3px color-mix(in srgb, ${accent} 25%, transparent)` : undefined,
          }}
        >
          {locale === 'zh' ? '近且大 · 210ms' : 'Large · 210ms'}
        </button>

        <button
          type="button"
          onClick={() => {
            setTarget('small');
            setHits((h) => h + 1);
          }}
          className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] font-code text-[10px] text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] cursor-pointer"
          style={{ width: 44, height: 22 }}
        >
          {locale === 'zh' ? '小 690ms' : 'S 690ms'}
        </button>

        {/* 模拟指针运动轨迹 */}
        {!isDetail && (
          <span
            className="pointer-events-none absolute h-2.5 w-2.5 rounded-full ring-2 ring-white"
            style={{
              backgroundColor: 'var(--ink-primary)',
              left: `${toLarge ? 12 + subT * 20 : 12 + subT * 68}%`,
              top: `${82 - subT * 32}%`,
            }}
            aria-hidden="true"
          />
        )}
      </div>
      {isDetail && (
        <p className="text-center font-code text-xs text-[var(--ink-muted)]">
          {locale === 'zh'
            ? `已点击 ${hits} 次 · 当前命中：${target === 'large' ? '大热区（低认知与瞄准阻力）' : '微热区（耗时显著增加）'}`
            : `Clicks: ${hits} · Hit: ${target === 'large' ? 'Large target (fast)' : 'Tiny target (slow aim)'}`}
        </p>
      )}
    </div>
  );
}

/** 13. Hick's law（希克定律）：T = b·log2(n+1) 精简选项 vs 选择过载 */
export function HicksLawLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [manualDense, setManualDense] = useState(false);
  const autoStep = useDemoStep(playing && !isDetail, cycle, 2, 2400, 0);
  const dense = isDetail ? manualDense : autoStep === 1;
  const scanIdx = useDemoStep(playing, cycle, dense ? 12 : 3, dense ? 260 : 650, 1);

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-md gap-3.5' : 'h-full justify-center gap-1.5 px-3'}`}>
      <div className="flex items-center justify-between font-code text-[10px] text-[var(--ink-muted)]">
        <span>n = {dense ? 12 : 3}</span>
        <span style={{ color: dense ? 'var(--accent-warn)' : 'var(--accent-ok)' }}>
          {dense ? 'RT ≈ 1420ms' : 'RT ≈ 380ms'}
        </span>
      </div>
      <div className={`grid gap-1.5 ${dense ? 'grid-cols-4' : 'grid-cols-3'}`}>
        {Array.from({ length: dense ? 12 : 3 }).map((_, i) => {
          const active = i === (dense ? scanIdx : 1);
          return (
            <div
              key={i}
              className="rounded-lg border px-2 py-1.5 text-center text-[10px] font-medium transition-colors"
              style={{
                borderColor: active ? accent : 'var(--border-subtle)',
                backgroundColor: active ? `color-mix(in srgb, ${accent} 15%, var(--bg-surface))` : 'var(--bg-surface)',
                color: active ? accent : 'var(--ink-secondary)',
              }}
            >
              {locale === 'zh'
                ? dense
                  ? `项 ${i + 1}`
                  : ['浏览', '筛选', '收藏'][i]
                : dense
                  ? `Opt ${i + 1}`
                  : ['Browse', 'Filter', 'Save'][i]}
            </div>
          );
        })}
      </div>
      {isDetail && (
        <DemoControlBar>
          <DemoSwitch
            accent={accent}
            value={manualDense ? '12' : '3'}
            onChange={(v) => setManualDense(v === '12')}
            options={[
              { value: '3', label: locale === 'zh' ? '3 个核心项（快）' : '3 options (fast)', tone: 'accent' },
              { value: '12', label: locale === 'zh' ? '12 个平铺项（慢）' : '12 options (slow)', tone: 'neutral' },
            ]}
          />
          <span className="font-code text-xs text-[var(--ink-muted)]">log₂(n + 1)</span>
        </DemoControlBar>
      )}
    </div>
  );
}

/** 14. Debounce / throttle（防抖与节流）：三轨脉冲示波器直观对照 + 实时连击 */
export function DebounceThrottleLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [rawCount, setRawCount] = useState(0);
  const [throttleCount, setThrottleCount] = useState(0);
  const [debounceCount, setDebounceCount] = useState(0);
  const debounceTimer = useRef<number | null>(null);
  const lastThrottle = useRef(0);
  const progress = useDemoProgress(playing, cycle, 2800, 0.85);

  useEffect(() => {
    return () => {
      if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
    };
  }, []);

  const fire = () => {
    const now = Date.now();
    setRawCount((c) => c + 1);
    if (now - lastThrottle.current >= 450) {
      lastThrottle.current = now;
      setThrottleCount((c) => c + 1);
    }
    if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
    debounceTimer.current = window.setTimeout(() => {
      setDebounceCount((c) => c + 1);
    }, 500);
  };

  // 示波器三轨经典脉冲时序点（归一化位置）
  const rawTicks = [0.12, 0.19, 0.26, 0.34, 0.41, 0.49, 0.56];
  const throttleTicks = [0.12, 0.34, 0.56];
  const debounceTicks = [0.78];

  const shownRaw = isDetail && rawCount > 0 ? rawCount : rawTicks.filter((t) => progress >= t).length;
  const shownThr = isDetail && rawCount > 0 ? throttleCount : throttleTicks.filter((t) => progress >= t).length;
  const shownDeb = isDetail && rawCount > 0 ? debounceCount : debounceTicks.filter((t) => progress >= t).length;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-md gap-3.5' : 'h-full justify-center px-3'}`}>
      <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs shadow-[0_1px_0_0_var(--ring-highlight)_inset]">
        {[
          {
            label: locale === 'zh' ? '原始输入' : 'Raw',
            count: shownRaw,
            ticks: rawTicks,
            color: 'var(--ink-primary)',
          },
          {
            label: locale === 'zh' ? '节流 450ms' : 'Throttle',
            count: shownThr,
            ticks: throttleTicks,
            color: accent,
          },
          {
            label: locale === 'zh' ? '防抖 500ms' : 'Debounce',
            count: shownDeb,
            ticks: debounceTicks,
            color: 'var(--accent-ok)',
          },
        ].map((row) => (
          <div key={row.label} className="flex items-center gap-2">
            <span className="w-18 shrink-0 text-[10.5px] font-medium text-[var(--ink-secondary)]">
              {row.label}
            </span>
            <div className="relative h-4 flex-1 rounded bg-[var(--bg-stage)]">
              {row.ticks.map((tk) => (
                <span
                  key={tk}
                  className="absolute top-0.5 bottom-0.5 w-1 rounded-full transition-opacity"
                  style={{
                    left: `${tk * 100}%`,
                    backgroundColor: row.color,
                    opacity: progress >= tk ? 0.92 : 0.16,
                  }}
                />
              ))}
            </div>
            <span className="w-5 text-right font-code text-[11px] font-semibold" style={{ color: row.color }}>
              {row.count}
            </span>
          </div>
        ))}
      </div>

      {isDetail && (
        <DemoControlBar>
          <span className="text-xs text-[var(--ink-secondary)]">
            {locale === 'zh' ? '连击观察节流匀速放行与防抖尾端触发' : 'Click rapidly to compare'}
          </span>
          <DemoActionButton primary accent={accent} onClick={fire}>
            {locale === 'zh' ? '快速连击触发' : 'Click rapidly'}
          </DemoActionButton>
        </DemoControlBar>
      )}
    </div>
  );
}
