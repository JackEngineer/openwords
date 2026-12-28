import { useId } from 'react';
import type { DemoSpec } from '@/schema/term';
import type { DemoRenderProps } from '../DemoStage';
import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';

type DataChartSpec = Extract<DemoSpec, { engine: 'data-chart' }>;

/**
 * 18. 数据可视化与统计方法引擎（开放组合轨道）：
 * 由 chartType + labels + palette + annotation + metric 驱动统计悖论、分布重抽样与专业统计图表动态演示。
 */
export function DataChartEngine({
  spec,
  mode,
  playing,
  cycle,
}: DemoRenderProps & { spec: DataChartSpec }) {
  const uid = useId().replace(/:/g, '');
  const progress = useDemoProgress(playing, cycle, 3400, 0.54);
  const step = useDemoStep(playing, cycle, 4, 1050, 0);
  const pulse = pingPong(progress);
  const [c1, c2] = spec.palette;
  const isDetail = mode === 'detail';
  const cls = isDetail ? 'max-h-[192px] w-full' : 'h-[110px] w-full';
  const gradId = `${uid}-dc-grad`;

  const renderChart = () => {
    switch (spec.chartType) {
      case 'paradox': {
        const merged = pulse > 0.5;
        return (
          <>
            <rect x="20" y="12" width="200" height="60" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            {/* 分组斜率向上 vs 合并后斜率反转 */}
            <line x1="40" y1="42" x2="104" y2="26" stroke={c1} strokeWidth="2.2" opacity={merged ? 0.35 : 0.95} />
            <line x1="132" y1="60" x2="196" y2="44" stroke={c2} strokeWidth="2.2" opacity={merged ? 0.35 : 0.95} />
            <line x1="40" y1="30" x2="196" y2="56" stroke="var(--accent-danger)" strokeWidth="2.2" strokeDasharray="4 3" opacity={merged ? 0.95 : 0.25} />
            {[
              [48, 39, c1], [72, 34, c1], [96, 28, c1],
              [142, 57, c2], [166, 51, c2], [188, 46, c2],
            ].map(([cx, cy, fill], i) => (
              <circle key={i} cx={cx as number} cy={cy as number} r={i === step ? 4.2 : 3.2} fill={fill as string} />
            ))}
          </>
        );
      }

      case 'distribution': {
        const isReg = spec.variant === 'regression-to-the-mean';
        const meanY = 42;
        const pts = isReg
          ? [18, 34, 46, 62, 44, 38, 43]
          : [58, 46, 30, 20, 32, 48, 58];
        return (
          <>
            <rect x="20" y="12" width="200" height="60" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <line x1="28" y1={meanY} x2="212" y2={meanY} stroke={c2} strokeWidth="1.2" strokeDasharray="3 3" />
            {pts.map((py, i) => {
              const x = 38 + i * 26;
              const y = isReg ? py + (meanY - py) * pulse * 0.45 : py + (i === step ? -5 * pulse : 0);
              return (
                <g key={i}>
                  <rect x={x - 7} y={Math.min(y, 64).toFixed(1)} width="14" height={Math.max(4, 66 - y).toFixed(1)} rx="2.5" fill={i === 3 ? c1 : c2} opacity={(0.45 + (i === step ? 0.5 : 0.2)).toFixed(2)} />
                </g>
              );
            })}
            <circle cx={(38 + progress * 156).toFixed(1)} cy={(isReg ? 22 + pulse * 20 : 34).toFixed(1)} r="3.6" fill={c1} />
          </>
        );
      }

      case 'cohort': {
        const rows = [
          [1, 0.72, 0.56, 0.44, 0.38],
          [1, 0.78, 0.64, 0.52, 0],
          [1, 0.84, 0.71, 0, 0],
        ];
        return (
          <>
            <rect x="20" y="12" width="200" height="60" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            {rows.map((r, ri) =>
              r.map((val, ci) =>
                val > 0 ? (
                  <rect
                    key={`${ri}-${ci}`}
                    x={36 + ci * 34}
                    y={19 + ri * 16}
                    width="28"
                    height="12"
                    rx="2.5"
                    fill={c1}
                    opacity={(val * (ri === step % 3 ? 0.95 : 0.72)).toFixed(2)}
                  />
                ) : null,
              ),
            )}
          </>
        );
      }

      case 'waterfall': {
        const bars = [
          { x: 34, y: 36, h: 30, fill: c1 },
          { x: 68, y: 22, h: 14, fill: 'var(--accent-ok)' },
          { x: 102, y: 22, h: 18, fill: 'var(--accent-danger)' },
          { x: 136, y: 26, h: 14, fill: 'var(--accent-ok)' },
          { x: 174, y: 26, h: 40, fill: c2 },
        ];
        return (
          <>
            <rect x="20" y="12" width="200" height="60" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <line x1="28" y1="66" x2="212" y2="66" stroke="var(--border-strong)" strokeWidth="1" />
            {bars.map((b, i) => (
              <rect
                key={i}
                x={b.x}
                y={(b.y - (i === step ? pulse * 3 : 0)).toFixed(1)}
                width="22"
                height={(b.h + (i === step ? pulse * 3 : 0)).toFixed(1)}
                rx="3"
                fill={b.fill}
                opacity="0.88"
              />
            ))}
          </>
        );
      }

      case 'bullet': {
        const actualW = 108 + pulse * 48;
        return (
          <>
            <rect x="20" y="12" width="200" height="60" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <rect x="34" y="30" width="172" height="24" rx="4" fill={c2} opacity="0.16" />
            <rect x="34" y="30" width="126" height="24" rx="4" fill={c2} opacity="0.28" />
            <rect x="34" y="30" width="76" height="24" rx="4" fill={c2} opacity="0.4" />
            <rect x="34" y="37" width={actualW.toFixed(1)} height="10" rx="3" fill={c1} />
            <line x1="168" y1="26" x2="168" y2="58" stroke="var(--ink-primary)" strokeWidth="2.4" />
          </>
        );
      }

      case 'choropleth': {
        const regions = [
          { pts: '30,20 88,18 96,44 34,46', op: 0.25 },
          { pts: '88,18 152,22 146,48 96,44', op: 0.58 },
          { pts: '152,22 208,20 202,48 146,48', op: 0.92 },
          { pts: '34,46 112,46 104,68 32,66', op: 0.44 },
          { pts: '112,46 202,48 198,68 104,68', op: 0.76 },
        ];
        return (
          <>
            {regions.map((r, i) => (
              <polygon
                key={i}
                points={r.pts}
                fill={c1}
                opacity={(r.op + (i === step % regions.length ? pulse * 0.14 : 0)).toFixed(2)}
                stroke="var(--bg-surface)"
                strokeWidth="1.6"
              />
            ))}
          </>
        );
      }

      case 'treemap': {
        const tiles = [
          { x: 24, y: 16, w: 94, h: 52, fill: c1, op: 0.88 },
          { x: 121, y: 16, w: 95, h: 28, fill: c2, op: 0.82 },
          { x: 121, y: 47, w: 54, h: 21, fill: c1, op: 0.55 },
          { x: 178, y: 47, w: 38, h: 21, fill: c2, op: 0.45 },
        ];
        return (
          <>
            {tiles.map((t, i) => (
              <rect
                key={i}
                x={t.x}
                y={t.y}
                width={t.w}
                height={t.h}
                rx="4"
                fill={t.fill}
                opacity={(t.op - (i === step ? 0 : 0.12) + pulse * 0.08).toFixed(2)}
                stroke="var(--bg-surface)"
                strokeWidth="1.5"
              />
            ))}
          </>
        );
      }

      case 'heatmap':
      default: {
        const cols = 7;
        const rows = 3;
        return (
          <>
            <rect x="20" y="12" width="200" height="60" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            {Array.from({ length: cols * rows }).map((_, i) => {
              const col = i % cols;
              const row = Math.floor(i / cols);
              const heat = 0.18 + (((col * 5 + row * 7 + step) % 6) / 6) * 0.78;
              return (
                <rect
                  key={i}
                  x={32 + col * 25.5}
                  y={19 + row * 16}
                  width="21"
                  height="12.5"
                  rx="2.5"
                  fill={heat > 0.65 ? c1 : c2}
                  opacity={heat.toFixed(2)}
                />
              );
            })}
          </>
        );
      }
    }
  };

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-2xl gap-2.5' : 'h-full justify-center gap-1 px-3 py-2'}`}>
      <svg viewBox="0 0 240 94" className={cls} role="img" aria-label={spec.metric}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={c1} />
            <stop offset="100%" stopColor={c2} />
          </linearGradient>
        </defs>
        {renderChart()}
        <text x="120" y="86" textAnchor="middle" fontSize="6.6" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
          {spec.annotation} · {spec.labels.join(' / ')}
        </text>
      </svg>
      <span className="font-code text-[9.5px] text-[var(--ink-muted)]">{spec.metric}</span>
    </div>
  );
}
