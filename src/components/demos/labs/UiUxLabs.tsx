import { useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import type { DemoRenderProps } from '../DemoStage';

/** 8. Optimistic UI（乐观更新）：点击即亮，失败自动回滚 */
export function OptimisticUiLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(128);
  const [simulateFail, setSimulateFail] = useState(false);
  const [noteState, setNoteState] = useState<'idle' | 'pending' | 'failed' | 'confirmed'>('idle');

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
    }, 800);
  };

  const noteText =
    noteState === 'pending'
      ? locale === 'zh'
        ? '已即时更新界面，后台同步中…'
        : 'Updated optimistically, syncing…'
      : noteState === 'failed'
        ? locale === 'zh'
          ? '同步失败，已自动回滚状态'
          : 'Request failed, rolled back'
        : noteState === 'confirmed'
          ? locale === 'zh'
            ? '服务端确认完成'
            : 'Confirmed by server'
          : locale === 'zh'
            ? '点击体验零延迟反馈'
            : 'Click to test instant feedback';

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'gap-4 max-w-md' : 'h-full justify-center px-3'}`}>
      <div className="flex flex-col items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-4">
        <button
          type="button"
          onClick={toggleOptimistic}
          className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-transform active:scale-95 cursor-pointer"
          style={{
            borderColor: liked ? accent : 'var(--border-strong)',
            backgroundColor: liked ? `color-mix(in srgb, ${accent} 14%, var(--bg-surface))` : 'var(--bg-canvas)',
            color: liked ? accent : 'var(--ink-primary)',
          }}
        >
          <Heart className="h-4 w-4" fill={liked ? accent : 'none'} aria-hidden="true" />
          <span className="font-code">{count}</span>
        </button>
        <span className="text-[11px] text-[var(--ink-muted)] min-h-[16px]">
          {noteText}
        </span>
      </div>

      {isDetail && (
        <label className="inline-flex items-center gap-2 text-xs text-[var(--ink-secondary)] cursor-pointer">
          <input
            type="checkbox"
            checked={simulateFail}
            onChange={(e) => setSimulateFail(e.target.checked)}
            className="accent-[var(--accent-brand)]"
          />
          <span>{locale === 'zh' ? '模拟 800ms 后网络失败（观察自动回滚）' : 'Simulate server failure (watch rollback)'}</span>
        </label>
      )}
    </div>
  );
}

/** 9. Safe triangle（安全三角菜单容错）：斜向移动到子菜单时不误关闭 */
export function SafeTriangleLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [openMenu, setOpenMenu] = useState(true);
  const [inSafeZone, setInSafeZone] = useState(false);

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-md' : 'h-full justify-center px-3'}`}>
      <div
        className="relative grid grid-cols-2 gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 overflow-hidden"
        onMouseLeave={() => setInSafeZone(false)}
      >
        <div className="space-y-1">
          {(locale === 'zh' ? ['游戏手感', 'UI/UX', '系统架构'] : ['Game Feel', 'UI/UX', 'Architecture']).map((item, i) => (
            <button
              key={i}
              type="button"
              onMouseEnter={() => {
                if (i === 0) setOpenMenu(true);
                setInSafeZone(i === 0);
              }}
              className="w-full rounded px-2.5 py-1.5 text-left text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: i === 0 && openMenu ? `color-mix(in srgb, ${accent} 14%, var(--bg-subtle))` : 'transparent',
                color: i === 0 && openMenu ? accent : 'var(--ink-secondary)',
              }}
            >
              {item} {i === 0 ? '›' : ''}
            </button>
          ))}
        </div>

        {/* 安全三角可视化 */}
        <svg viewBox="0 0 120 88" className="pointer-events-none absolute inset-0 h-full w-full opacity-55" aria-hidden="true">
          <polygon points="36,24 62,8 62,80" fill={accent} opacity={inSafeZone ? '0.28' : '0.14'} stroke={accent} strokeDasharray="3 2" strokeWidth="1" />
        </svg>

        <div className={`space-y-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1.5 transition-opacity ${openMenu ? 'opacity-100' : 'opacity-30'}`}>
          {['Coyote time', 'Hitstop', 'Input buffering'].map((sub) => (
            <div key={sub} className="rounded px-2 py-1 text-[11px] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]">
              {sub}
            </div>
          ))}
        </div>
      </div>
      {isDetail && (
        <p className="text-center text-xs text-[var(--ink-secondary)]">
          {locale === 'zh'
            ? '鼠标斜向划过左侧菜单前往右侧子项时，虚线三角区会锁定子菜单不被误关。'
            : 'The dashed triangle shields the submenu while your pointer travels diagonally.'}
        </p>
      )}
    </div>
  );
}

/** 10. Progressive disclosure（渐进式披露）：默认精简，进阶按需展开 */
export function ProgressiveDisclosureLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-md' : 'h-full justify-center px-3'}`}>
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--ink-primary)]">
            {locale === 'zh' ? '基础导出设置' : 'Basic export'}
          </span>
          <span className="rounded px-1.5 py-0.5 text-[10px] font-code" style={{ backgroundColor: `color-mix(in srgb, ${accent} 14%, transparent)`, color: accent }}>
            JSON
          </span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 text-left text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
        >
          {locale === 'zh'
            ? expanded
              ? '▾ 隐藏进阶选项'
              : '▸ 展开进阶选项'
            : expanded
              ? '▾ Hide advanced'
              : '▸ Show advanced'}
        </button>
        {expanded && (
          <div className="grid grid-cols-2 gap-1.5 pt-1 text-[10.5px] text-[var(--ink-secondary)]">
            <div className="rounded bg-[var(--bg-canvas)] px-2 py-1">
              {locale === 'zh' ? '包含来源链接' : 'Include sources'}
            </div>
            <div className="rounded bg-[var(--bg-canvas)] px-2 py-1">
              {locale === 'zh' ? '压缩空白字符' : 'Minify whitespace'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** 11. Skeleton screen（骨架屏）：对照白屏转圈与结构化骨架占位 */
export function SkeletonScreenLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [variant, setVariant] = useState<'skeleton' | 'spinner'>('skeleton');

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-md' : 'h-full justify-center px-3'}`}>
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 min-h-[88px] flex flex-col justify-center">
        {variant === 'skeleton' ? (
          <div className="space-y-2">
            <div className="h-3 w-2/5 rounded bg-[var(--bg-subtle)] overflow-hidden relative">
              <div className="ow-anim-shimmer absolute inset-0" style={{ background: `linear-gradient(90deg, transparent, color-mix(in srgb, ${accent} 18%, transparent), transparent)` }} />
            </div>
            <div className="h-2.5 w-full rounded bg-[var(--bg-subtle)]" />
            <div className="h-2.5 w-4/5 rounded bg-[var(--bg-subtle)]" />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-[var(--ink-muted)]">
            <div className="h-5 w-5 rounded-full border-2 border-[var(--border-strong)] border-t-[var(--ink-primary)] animate-spin" />
            <span className="text-[11px]">{locale === 'zh' ? '加载中…' : 'Loading…'}</span>
          </div>
        )}
      </div>
      {isDetail && (
        <div className="flex justify-center gap-2">
          <button type="button" onClick={() => setVariant('skeleton')} className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer border ${variant === 'skeleton' ? 'text-white border-transparent' : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'}`} style={variant === 'skeleton' ? { backgroundColor: accent } : undefined}>
            {locale === 'zh' ? '骨架屏' : 'Skeleton'}
          </button>
          <button type="button" onClick={() => setVariant('spinner')} className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer border ${variant === 'spinner' ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-transparent' : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'}`}>
            {locale === 'zh' ? '转圈空白' : 'Spinner'}
          </button>
        </div>
      )}
    </div>
  );
}

/** 12. Fitts's law（菲茨定律）：大且近的目标更快点中 */
export function FittsLawLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [hits, setHits] = useState(0);
  const [target, setTarget] = useState<'large' | 'small'>('large');

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-md' : 'h-full justify-center px-3'}`}>
      <div className="flex items-center justify-around rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-5 px-3">
        <button
          type="button"
          onClick={() => { setTarget('large'); setHits((h) => h + 1); }}
          className="rounded-lg font-medium text-white cursor-pointer transition-transform active:scale-95"
          style={{ width: isDetail ? 116 : 86, height: isDetail ? 46 : 38, backgroundColor: accent, fontSize: 12 }}
        >
          {locale === 'zh' ? '大目标' : 'Large'}
        </button>
        <button
          type="button"
          onClick={() => { setTarget('small'); setHits((h) => h + 1); }}
          className="rounded border border-[var(--border-strong)] text-[var(--ink-secondary)] cursor-pointer text-[10px]"
          style={{ width: 42, height: 22 }}
        >
          {locale === 'zh' ? '小' : 'S'}
        </button>
      </div>
      {isDetail && (
        <p className="text-center font-code text-xs text-[var(--ink-muted)]">
          {locale === 'zh'
            ? `已点击 ${hits} 次 · 当前：${target === 'large' ? '大目标（低操作阻力）' : '小目标（需精细瞄准）'}`
            : `Clicks: ${hits} · Target: ${target === 'large' ? 'Large (low friction)' : 'Small (fine aim)'}`}
        </p>
      )}
    </div>
  );
}

/** 13. Hick's law（希克定律）：精简选项缩短决策时间 */
export function HicksLawLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [dense, setDense] = useState(false);

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-md' : 'h-full justify-center px-3'}`}>
      <div className={`grid gap-1.5 ${dense ? 'grid-cols-4' : 'grid-cols-3'}`}>
        {Array.from({ length: dense ? 12 : 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded border px-2 py-2 text-center text-[10px] font-medium"
            style={{
              borderColor: i === 1 ? accent : 'var(--border-subtle)',
              backgroundColor: i === 1 ? `color-mix(in srgb, ${accent} 14%, var(--bg-surface))` : 'var(--bg-surface)',
              color: i === 1 ? accent : 'var(--ink-secondary)',
            }}
          >
            {locale === 'zh'
              ? dense
                ? `项 ${i + 1}`
                : ['浏览', '筛选', '收藏'][i]
              : dense
                ? `Item ${i + 1}`
                : ['Browse', 'Filter', 'Save'][i]}
          </div>
        ))}
      </div>
      {isDetail && (
        <div className="flex justify-center gap-2">
          <button type="button" onClick={() => setDense(false)} className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer border ${!dense ? 'text-white border-transparent' : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'}`} style={!dense ? { backgroundColor: accent } : undefined}>
            {locale === 'zh' ? '3 个选项（快）' : '3 options (fast)'}
          </button>
          <button type="button" onClick={() => setDense(true)} className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer border ${dense ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-transparent' : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'}`}>
            {locale === 'zh' ? '12 个选项（慢）' : '12 options (slow)'}
          </button>
        </div>
      )}
    </div>
  );
}

/** 14. Debounce / throttle（防抖与节流）：连续触发下的脉冲轨道对比 */
export function DebounceThrottleLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [rawCount, setRawCount] = useState(0);
  const [throttleCount, setThrottleCount] = useState(0);
  const [debounceCount, setDebounceCount] = useState(0);
  const debounceTimer = useRef<number | null>(null);
  const lastThrottle = useRef(0);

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

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-md' : 'h-full justify-center px-3'}`}>
      <div className="space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[var(--ink-secondary)]">{locale === 'zh' ? '原始触发' : 'Raw events'}</span>
          <span className="font-code font-semibold text-[var(--ink-primary)]">{rawCount}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[var(--ink-secondary)]">{locale === 'zh' ? '节流 Throttle (450ms)' : 'Throttle (450ms)'}</span>
          <span className="font-code font-semibold" style={{ color: accent }}>{throttleCount}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[var(--ink-secondary)]">{locale === 'zh' ? '防抖 Debounce (500ms)' : 'Debounce (500ms)'}</span>
          <span className="font-code font-semibold text-[var(--accent-ok)]">{debounceCount}</span>
        </div>
      </div>
      {isDetail && (
        <button
          type="button"
          onClick={fire}
          className="rounded-md px-4 py-2 text-xs font-medium text-white cursor-pointer active:scale-95 transition-transform"
          style={{ backgroundColor: accent }}
        >
          {locale === 'zh' ? '连续快速点击我' : 'Click rapidly'}
        </button>
      )}
    </div>
  );
}
