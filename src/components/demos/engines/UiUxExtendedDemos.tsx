import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';
import type { DemoSpec } from '@/schema/term';

type UiCompareSpec = Extract<DemoSpec, { engine: 'ui-compare' }>;

interface UiUxExtendedProps {
  spec: UiCompareSpec;
  accent: string;
  isAfter: boolean;
  playing: boolean;
  cycle: number;
  locale: 'zh' | 'en';
}

/** UI/UX 微工艺、认知心理学与产品设计对照微型动态界面（28 个变体） */
export function UiUxExtendedMicroUi({
  spec,
  accent,
  isAfter,
  playing,
  cycle,
  locale,
}: UiUxExtendedProps) {
  const progress = useDemoProgress(playing, cycle, 2600, 0.58);
  const step = useDemoStep(playing, cycle, 3, 1050, 1);
  const pulse = pingPong(progress);
  const isZh = locale === 'zh';

  switch (spec.variant) {
    case 'concentric-radius':
      return (
        <div className="flex items-center justify-center py-0.5">
          <div
            className="border-2 p-2"
            style={{
              borderRadius: 16,
              borderColor: isAfter ? accent : 'var(--accent-danger)',
              backgroundColor: 'var(--bg-canvas)',
            }}
          >
            <div
              className="h-5 w-28"
              style={{
                borderRadius: isAfter ? 8 : 16,
                backgroundColor: isAfter ? accent : 'var(--accent-danger)',
                opacity: 0.72,
              }}
            />
          </div>
        </div>
      );

    case 'optical-alignment':
      return (
        <div className="flex items-center justify-center gap-3">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-full text-xs text-white"
            style={{ backgroundColor: isAfter ? accent : 'var(--ink-muted)' }}
          >
            <span style={{ transform: isAfter ? 'translateX(1.5px)' : 'none' }}>▶</span>
          </span>
          <span className="font-code text-[9.5px] text-[var(--ink-secondary)]">
            {isAfter ? '+2px optical' : '0px raw'}
          </span>
        </div>
      );

    case 'interruptible-anim':
      return (
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div
            className="h-full rounded-full"
            style={{
              width: `${isAfter ? 18 + pulse * 74 : step === 0 ? 100 : 12}%`,
              backgroundColor: isAfter ? accent : 'var(--accent-warn)',
            }}
          />
        </div>
      );

    case 'undo-over-confirm':
      return isAfter ? (
        <div className="flex items-center justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[9.5px]">
          <span className="text-[var(--ink-secondary)]">{isZh ? '已归档' : 'Archived'}</span>
          <span className="font-semibold" style={{ color: accent }}>{isZh ? '撤销 (5s)' : 'Undo (5s)'}</span>
        </div>
      ) : (
        <div className="rounded-md bg-[var(--accent-danger)]/14 px-2 py-0.5 text-center text-[9.5px] text-[var(--accent-danger)]">
          {isZh ? '确定要删除吗？[是/否]' : 'Are you sure? [Y/N]'}
        </div>
      );

    case 'touch-targets':
      return (
        <div className="flex items-center justify-center gap-3">
          <span
            className="inline-flex items-center justify-center rounded-md border border-dashed"
            style={{
              width: isAfter ? 36 : 18,
              height: isAfter ? 36 : 18,
              borderColor: isAfter ? accent : 'var(--accent-danger)',
            }}
          >
            <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: isAfter ? accent : 'var(--accent-danger)' }} />
          </span>
          <span className="font-code text-[9.5px] text-[var(--ink-secondary)]">{isAfter ? '44×44px' : '16×16px'}</span>
        </div>
      );

    case 'delay-spinner':
      return (
        <div className="flex items-center justify-between font-code text-[9.5px]">
          <span className="text-[var(--ink-muted)]">180ms</span>
          <span style={{ color: isAfter ? 'var(--accent-ok)' : 'var(--accent-warn)' }}>
            {isAfter ? 'NO FLICKER ✓' : 'FLASH SPINNER'}
          </span>
        </div>
      );

    case 'reward-early':
      return (
        <div className="flex items-center justify-between rounded border px-2 py-0.5 font-code text-[9.5px]" style={{ borderColor: isAfter ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
          <span>{isAfter ? 'user@mail.com' : 'u'}</span>
          <span style={{ color: isAfter ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>{isAfter ? '✓ valid' : '✕ err'}</span>
        </div>
      );

    case 'poka-yoke':
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className={`rounded px-1.5 py-0.5 ${isAfter ? 'bg-[var(--bg-subtle)] text-[var(--ink-muted)] line-through' : 'bg-[var(--accent-danger)]/15 text-[var(--accent-danger)]'}`}>
            2020-01
          </span>
          <span className="rounded px-1.5 py-0.5 text-white" style={{ backgroundColor: isAfter ? accent : 'var(--ink-muted)' }}>
            2027-01
          </span>
        </div>
      );

    case 'doherty-threshold':
      return (
        <div className="flex items-center gap-2 font-code text-[9.5px]">
          <div className="h-2 flex-1 rounded-full bg-[var(--bg-subtle)]">
            <div className="h-full rounded-full" style={{ width: isAfter ? '28%' : '92%', backgroundColor: isAfter ? 'var(--accent-ok)' : 'var(--accent-danger)' }} />
          </div>
          <span style={{ color: isAfter ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>{isAfter ? '180ms' : '1.4s'}</span>
        </div>
      );

    case 'jakobs-law':
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5">{isAfter ? '⌘K' : '⌥⇧7'}</span>
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5">{isAfter ? 'Esc' : 'Ctrl+Q'}</span>
        </div>
      );

    case 'millers-law':
      return isAfter ? (
        <div className="grid grid-cols-3 gap-1">
          {[0, 1, 2].map((g) => (
            <div key={g} className="h-4 rounded bg-[var(--bg-canvas)] border" style={{ borderColor: g === step % 3 ? accent : 'var(--border-subtle)' }} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-8 gap-0.5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-4 rounded-xs bg-[var(--ink-muted)]/35" />
          ))}
        </div>
      );

    case 'teslers-law':
      return (
        <div className="flex items-center justify-between font-code text-[9.5px]">
          <span className="text-[var(--ink-secondary)]">{isAfter ? 'AUTO' : '8 FIELDS'}</span>
          <span className="font-semibold" style={{ color: isAfter ? accent : 'var(--accent-danger)' }}>
            {isAfter ? '1 click' : 'manual'}
          </span>
        </div>
      );

    case 'von-restorff':
      return (
        <div className="flex items-center justify-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-5 w-9 rounded-md border"
              style={{
                borderColor: isAfter && i === 1 ? accent : 'var(--border-subtle)',
                backgroundColor: isAfter && i === 1 ? accent : 'var(--bg-canvas)',
                transform: isAfter && i === 1 ? `scale(${(1.04 + pulse * 0.08).toFixed(2)})` : 'none',
              }}
            />
          ))}
        </div>
      );

    case 'aesthetic-usability':
      return (
        <div className="flex items-center justify-center gap-2">
          <div
            className="h-6 w-28 rounded-lg border"
            style={{
              borderColor: isAfter ? accent : 'var(--border-strong)',
              background: isAfter ? `linear-gradient(90deg, ${accent}22, transparent)` : 'var(--bg-subtle)',
            }}
          />
          <span className="font-code text-[9.5px]" style={{ color: isAfter ? accent : 'var(--ink-muted)' }}>
            {isAfter ? '★ 4.9' : '★ 3.1'}
          </span>
        </div>
      );

    case 'zeigarnik-effect':
      return (
        <div className="space-y-1">
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div className="h-full rounded-full" style={{ width: isAfter ? `${62 + pulse * 24}%` : '0%', backgroundColor: accent }} />
          </div>
          <div className="font-code text-[9px] text-[var(--ink-muted)]">{isAfter ? '3/4 steps done' : '0/4 cold start'}</div>
        </div>
      );

    case 'serial-position':
      return (
        <div className="flex items-center justify-center gap-1">
          {[0, 1, 2, 3, 4].map((i) => {
            const edge = i === 0 || i === 4;
            return (
              <span
                key={i}
                className="h-4 flex-1 rounded-xs"
                style={{
                  backgroundColor: isAfter && edge ? accent : 'var(--ink-muted)',
                  opacity: isAfter && edge ? 0.95 : 0.32,
                }}
              />
            );
          })}
        </div>
      );

    case 'peak-end-rule':
      return (
        <svg viewBox="0 0 180 28" className="h-7 w-full" aria-hidden="true">
          <polyline
            points={isAfter ? '8,22 52,18 96,4 140,14 172,5' : '8,14 52,14 96,15 140,16 172,24'}
            fill="none"
            stroke={isAfter ? accent : 'var(--accent-danger)'}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx={isAfter ? 172 : 172} cy={isAfter ? 5 : 24} r={3 + pulse * 1.5} fill={isAfter ? accent : 'var(--accent-danger)'} />
        </svg>
      );

    case 'goal-gradient':
      return (
        <div className="flex items-center gap-1.5">
          <div className="h-2 flex-1 rounded-full bg-[var(--bg-subtle)]">
            <div className="h-full rounded-full" style={{ width: `${isAfter ? 75 + pulse * 20 : 18}%`, backgroundColor: accent }} />
          </div>
          <span className="font-code text-[9px]" style={{ color: accent }}>{isAfter ? '90%' : '?'}</span>
        </div>
      );

    case 'command-palette':
      return (
        <div className="flex items-center justify-between rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-0.5 font-code text-[9.5px]">
          <span style={{ color: isAfter ? accent : 'var(--ink-muted)' }}>{isAfter ? '⌘K > export' : 'menu > file > ...'}</span>
          <span className="text-[var(--ink-muted)]">↵</span>
        </div>
      );

    case 'hover-intent':
      return (
        <div className="flex items-center justify-between font-code text-[9.5px]">
          <span className="text-[var(--ink-secondary)]">{isAfter ? 'pause 120ms' : 'pass-through'}</span>
          <span style={{ color: isAfter ? 'var(--accent-ok)' : 'var(--accent-warn)' }}>{isAfter ? 'STABLE' : 'FLICKER'}</span>
        </div>
      );

    case 'direct-manipulation':
      return (
        <div className="relative h-6 rounded-md bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
          <span
            className="absolute top-1 h-4 w-10 rounded-sm"
            style={{
              left: isAfter ? `${12 + pulse * 58}%` : '12%',
              backgroundColor: isAfter ? accent : 'var(--ink-muted)',
            }}
          />
        </div>
      );

    case 'squint-test':
      return (
        <div className="flex items-center justify-between" style={{ filter: isAfter ? 'blur(0px)' : 'blur(1.2px)' }}>
          <span className="h-4 w-16 rounded bg-[var(--ink-primary)]/80" />
          <span className="h-4 w-10 rounded" style={{ backgroundColor: isAfter ? accent : 'var(--ink-muted)' }} />
        </div>
      );

    case 'layout-shift':
      return (
        <div className="space-y-1">
          <div className="h-2.5 w-3/4 rounded bg-[var(--ink-primary)]/70" />
          <div
            className="h-3 rounded"
            style={{
              width: '100%',
              transform: isAfter ? 'none' : `translateY(${(pulse * 5).toFixed(1)}px)`,
              backgroundColor: isAfter ? 'var(--accent-ok)' : 'var(--accent-danger)',
              opacity: 0.65,
            }}
          />
        </div>
      );

    case 'pit-of-success':
      return (
        <div className="flex items-center justify-between font-code text-[9.5px]">
          <span style={{ color: isAfter ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {isAfter ? 'default = safe ✓' : 'default = trap'}
          </span>
        </div>
      );

    case 'escape-hatch':
      return (
        <div className="flex items-center justify-between font-code text-[9.5px]">
          <span className="rounded bg-[var(--bg-canvas)] px-1.5 py-0.5">UI</span>
          <span style={{ color: isAfter ? accent : 'var(--ink-muted)' }}>{isAfter ? '⇄ JSON/YAML' : 'locked'}</span>
        </div>
      );

    case 'paper-cuts':
      return (
        <div className="flex items-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded px-1.5 py-0.5 text-white" style={{ backgroundColor: isAfter ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {isAfter ? '0 cuts' : '12 bugs'}
          </span>
          <span className="text-[var(--ink-muted)]">{isAfter ? 'polished' : 'janky'}</span>
        </div>
      );

    case 'microcopy-verbs':
      return (
        <div className="flex items-center justify-end gap-1.5">
          <span className="rounded px-2 py-0.5 text-[9.5px] font-medium text-white" style={{ backgroundColor: isAfter ? accent : 'var(--ink-muted)' }}>
            {isAfter ? (isZh ? '导出 PDF' : 'Export PDF') : isZh ? '确定' : 'OK'}
          </span>
        </div>
      );

    case 'sensible-defaults':
    default:
      return (
        <div className="flex items-center justify-between font-code text-[9.5px]">
          <span className="text-[var(--ink-secondary)]">{isAfter ? '1-click ready' : '24 toggles'}</span>
          <span style={{ color: isAfter ? accent : 'var(--ink-muted)' }}>{isAfter ? '✓' : '…'}</span>
        </div>
      );
  }
}
