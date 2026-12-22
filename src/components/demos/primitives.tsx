import type { ReactNode } from 'react';

interface SwitchOption<T extends string> {
  value: T;
  label: string;
  tone?: 'accent' | 'neutral' | 'ok' | 'danger';
}

interface DemoSwitchProps<T extends string> {
  options: readonly SwitchOption<T>[];
  value: T;
  accent: string;
  onChange: (next: T) => void;
}

/** 精密仪器分段胶囊切换器 */
export function DemoSwitch<T extends string>({
  options,
  value,
  accent,
  onChange,
}: DemoSwitchProps<T>) {
  return (
    <div className="ow-seg-group" role="group">
      {options.map((opt) => {
        const active = opt.value === value;
        const activeBg =
          opt.tone === 'danger'
            ? 'var(--accent-danger)'
            : opt.tone === 'ok'
              ? 'var(--accent-ok)'
              : opt.tone === 'neutral'
                ? 'var(--ink-primary)'
                : accent;
        const activeColor =
          opt.tone === 'neutral' ? 'var(--bg-surface)' : '#FFFFFF';
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`ow-seg-btn ${active ? 'is-active' : ''}`}
            style={
              active
                ? {
                    backgroundColor: activeBg,
                    color: activeColor,
                  }
                : undefined
            }
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

interface DemoControlBarProps {
  children: ReactNode;
}

/** 详情舞台底部统一精密控制面板 */
export function DemoControlBar({ children }: DemoControlBarProps) {
  return <div className="ow-control-bar">{children}</div>;
}

interface DemoActionButtonProps {
  onClick: () => void;
  accent?: string;
  primary?: boolean;
  children: ReactNode;
}

/** 精密微触感触发按钮 */
export function DemoActionButton({
  onClick,
  accent,
  primary = false,
  children,
}: DemoActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`ow-action-btn ${primary ? 'is-primary' : ''}`}
      style={
        primary && accent
          ? {
              backgroundColor: accent,
              color: '#FFFFFF',
              borderColor: 'transparent',
            }
          : undefined
      }
    >
      {children}
    </button>
  );
}

interface DemoSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayValue: string;
  accent: string;
  onChange: (next: number) => void;
}

/** 精密刻度滑轨 */
export function DemoSlider({
  label,
  value,
  min,
  max,
  step = 1,
  displayValue,
  accent,
  onChange,
}: DemoSliderProps) {
  return (
    <label className="ow-slider-row">
      <span className="text-xs font-medium text-[var(--ink-secondary)] shrink-0">
        {label}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="ow-range flex-1"
        style={{ accentColor: accent }}
      />
      <span className="min-w-[48px] text-right font-code text-xs font-semibold text-[var(--ink-primary)]">
        {displayValue}
      </span>
    </label>
  );
}
