import { useId, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type { DemoRenderProps } from '../DemoStage';
import {
  DemoActionButton,
  DemoControlBar,
  DemoSlider,
  DemoSwitch,
} from '../primitives';
import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';

/** 21. Context rot（上下文腐烂 / 中间遗忘）：U 型注意力召回曲线随负载中段深陷 */
export function ContextRotLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [manualFill, setManualFill] = useState(76);
  const progress = useDemoProgress(playing && !isDetail, cycle, 3600, 0.78);
  const fill = isDetail ? manualFill : Math.round(24 + pingPong(progress) * 72);
  const midRecall = Math.max(18, Math.round(94 - fill * 0.74));
  const controlY = 24 + (100 - midRecall) * 0.88;
  const midCurveY = 0.25 * 22 + 0.5 * controlY + 0.25 * 24;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-xl gap-3.5' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 240 98" className={`w-full ${isDetail ? 'max-h-[184px]' : 'h-[114px]'}`} role="img" aria-label="Context rot">
        <line x1="24" y1="24" x2="216" y2="24" stroke="var(--border-subtle)" strokeDasharray="3 3" />
        <path
          d={`M 24 22 Q 120 ${controlY} 216 24`}
          fill="none"
          stroke={accent}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="24" cy="22" r="4.5" fill="var(--accent-ok)" />
        <circle cx="120" cy={midCurveY} r="5" fill={fill > 55 ? 'var(--accent-danger)' : accent} />
        <circle cx="216" cy="24" r="4.5" fill="var(--accent-ok)" />

        <text x="24" y="90" fontSize="7.3" fill="var(--ink-secondary)">
          {locale === 'zh' ? '首段 96%' : 'Start 96%'}
        </text>
        <text
          x="120"
          y="90"
          textAnchor="middle"
          fontSize="7.5"
          fontWeight="600"
          fill={fill > 55 ? 'var(--accent-danger)' : 'var(--ink-secondary)'}
        >
          {locale === 'zh' ? `中段召回 ${midRecall}%` : `Middle recall ${midRecall}%`}
        </text>
        <text x="216" y="90" textAnchor="end" fontSize="7.3" fill="var(--ink-secondary)">
          {locale === 'zh' ? '末段 94%' : 'End 94%'}
        </text>
      </svg>
      {isDetail && (
        <DemoSlider
          label={locale === 'zh' ? '上下文占用负载' : 'Context load'}
          min={15}
          max={100}
          value={manualFill}
          displayValue={`${manualFill}%`}
          accent={accent}
          onChange={setManualFill}
        />
      )}
    </div>
  );
}

/** 22. Hybrid search（混合检索 BM25 + 向量）：词法精确匹配与语义向量融合重排 */
export function HybridSearchLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [manualAlpha, setManualAlpha] = useState(50);
  const progress = useDemoProgress(playing && !isDetail, cycle, 3800, 0.5);
  const alpha = isDetail ? manualAlpha : Math.round(14 + pingPong(progress) * 72);

  const items = [
    { name: locale === 'zh' ? 'ERR_409 幂等键冲突' : 'ERR_409 idempotency key conflict', bm25: 96, vec: 46 },
    { name: locale === 'zh' ? '重复请求安全重试机制' : 'Safe retry for duplicate requests', bm25: 40, vec: 96 },
    { name: locale === 'zh' ? '分布式锁租约过期' : 'Distributed lock lease expiry', bm25: 36, vec: 62 },
  ]
    .map((it) => ({ ...it, score: Math.round((it.bm25 * (100 - alpha) + it.vec * alpha) / 100) }))
    .sort((a, b) => b.score - a.score);

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-md gap-3.5' : 'h-full justify-center px-3'}`}>
      <div className="space-y-1.5">
        {items.map((it) => (
          <div
            key={it.name}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 shadow-2xs"
          >
            <div className="flex items-center justify-between gap-2 text-[10.5px]">
              <span className="truncate font-medium text-[var(--ink-primary)]">{it.name}</span>
              <span className="font-code font-semibold" style={{ color: accent }}>{it.score}</span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-stage)]">
              <div
                className="h-full rounded-full transition-[width] duration-150"
                style={{ width: `${it.score}%`, backgroundColor: accent }}
              />
            </div>
          </div>
        ))}
      </div>
      {isDetail && (
        <DemoSlider
          label={locale === 'zh' ? 'BM25 ↔ 向量语义权重' : 'BM25 ↔ Vector weight'}
          min={0}
          max={100}
          value={manualAlpha}
          displayValue={`${manualAlpha}%`}
          accent={accent}
          onChange={setManualAlpha}
        />
      )}
    </div>
  );
}

/** 23. Fresnel effect（菲涅尔效应）：实例级唯一渐变 ID + 掠射边缘反射呼吸光环 */
export function FresnelLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `fresnel-${uid}`;
  const isDetail = mode === 'detail';
  const [manualRim, setManualRim] = useState(76);
  const progress = useDemoProgress(playing && !isDetail, cycle, 3400, 0.76);
  const rim = isDetail ? manualRim : Math.round(32 + pingPong(progress) * 64);

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-md gap-3.5' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 210 100" className="h-[106px] w-[210px]" role="img" aria-label="Fresnel effect">
        <defs>
          <radialGradient id={gradId} cx="48%" cy="46%" r="52%">
            <stop offset="38%" stopColor="#161426" stopOpacity="0.96" />
            <stop offset={`${Math.max(46, 98 - rim * 0.42)}%`} stopColor={accent} stopOpacity="0.52" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={Math.min(1, rim / 82)} />
          </radialGradient>
        </defs>
        <rect x="6" y="4" width="198" height="92" rx="12" fill="#0B0D13" />
        {/* 掠射视线角度示意 */}
        <line x1="22" y1="20" x2="105" y2="17" stroke={accent} strokeWidth="1.2" strokeDasharray="3 2" opacity="0.7" />
        <line x1="105" y1="17" x2="188" y2="22" stroke="#FFFFFF" strokeWidth="1.4" opacity={Math.min(0.95, rim / 95)} />
        <circle cx="105" cy="50" r="32" fill={`url(#${gradId})`} />
        <text x="105" y="91" textAnchor="middle" fontSize="7" fontFamily="var(--font-mono)" fill="#94A3B8">
          F(θ) · rim {rim}%
        </text>
      </svg>
      {isDetail && (
        <DemoSlider
          label={locale === 'zh' ? '掠射角边缘反光' : 'Grazing rim intensity'}
          min={12}
          max={100}
          value={manualRim}
          displayValue={`${manualRim}%`}
          accent={accent}
          onChange={setManualRim}
        />
      )}
    </div>
  );
}

/** 24. J-cut / L-cut（声画错位剪辑）：平滑流光播放头 + 声画切点阶梯动画 */
export function JCutLCutLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [manualCut, setManualCut] = useState<'j-cut' | 'l-cut'>('j-cut');
  const autoStep = useDemoStep(playing && !isDetail, cycle, 2, 2600, 0);
  const progress = useDemoProgress(playing, cycle, 2600, 0.48);
  const cutType = isDetail ? manualCut : autoStep === 0 ? 'j-cut' : 'l-cut';

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-xl gap-3.5' : 'h-full justify-center px-3'}`}>
      <div className="relative space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[0_1px_0_0_var(--ring-highlight)_inset]">
        <div
          className="pointer-events-none absolute top-2 bottom-2 z-10 w-0.5 rounded-full"
          style={{ left: `${22 + progress * 68}%`, backgroundColor: accent }}
          aria-hidden="true"
        />

        <div className="flex items-center gap-2 text-[10.5px]">
          <span className="w-12 font-medium text-[var(--ink-muted)]">{locale === 'zh' ? '画面轨' : 'Video'}</span>
          <div className="flex h-6 flex-1 gap-1">
            <div className="flex w-1/2 items-center justify-center rounded-md bg-[var(--ink-primary)] text-[10px] font-medium text-[var(--bg-surface)] opacity-88">
              {locale === 'zh' ? '镜头 A' : 'Shot A'}
            </div>
            <div
              className="flex w-1/2 items-center justify-center rounded-md text-[10px] font-medium text-white"
              style={{ backgroundColor: accent }}
            >
              {locale === 'zh' ? '镜头 B' : 'Shot B'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[10.5px]">
          <span className="w-12 font-medium text-[var(--ink-muted)]">{locale === 'zh' ? '声音轨' : 'Audio'}</span>
          <div className="flex h-6 flex-1 gap-1">
            <div
              className="flex items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-stage)] text-[10px] font-medium text-[var(--ink-primary)] transition-[width] duration-300"
              style={{ width: cutType === 'j-cut' ? '33%' : '67%' }}
            >
              {locale === 'zh' ? 'A 声' : 'Aud A'}
            </div>
            <div
              className="flex items-center justify-center rounded-md border text-[10px] font-semibold transition-[width] duration-300"
              style={{
                width: cutType === 'j-cut' ? '67%' : '33%',
                borderColor: accent,
                color: accent,
                backgroundColor: `color-mix(in srgb, ${accent} 14%, var(--bg-surface))`,
              }}
            >
              {locale === 'zh'
                ? cutType === 'j-cut'
                  ? '← B 声先入 (J)'
                  : 'B 声 (L)'
                : cutType === 'j-cut'
                  ? '← B leads (J)'
                  : 'Aud B (L)'}
            </div>
          </div>
        </div>
      </div>

      {isDetail && (
        <DemoControlBar>
          <DemoSwitch
            accent={accent}
            value={manualCut}
            onChange={setManualCut}
            options={[
              { value: 'j-cut', label: locale === 'zh' ? 'J-cut（声先画入）' : 'J-cut (audio leads)', tone: 'accent' },
              { value: 'l-cut', label: locale === 'zh' ? 'L-cut（声延画后）' : 'L-cut (audio trails)', tone: 'accent' },
            ]}
          />
          <span className="font-code text-xs text-[var(--ink-muted)]">Split Edit</span>
        </DemoControlBar>
      )}
    </div>
  );
}

/** 25. Sound occlusion（声音遮挡）：卡片自动隔墙切换演示低通衰减，详情支持静音可选试听 */
export function SoundOcclusionLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [manualWalled, setManualWalled] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const autoStep = useDemoStep(playing && !isDetail, cycle, 2, 2400, 0);
  const walled = isDetail ? manualWalled : autoStep === 0;

  const playTone = (occluded: boolean) => {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 250;
      filter.type = 'lowpass';
      filter.frequency.value = occluded ? 360 : 3400;
      gain.gain.setValueAtTime(0.07, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.52);
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.52);
    } catch {
      // 忽略无音频设备环境报错
    }
  };

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-xl gap-3.5' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 240 96" className={`w-full ${isDetail ? 'max-h-[180px]' : 'h-[112px]'}`} role="img" aria-label="Sound occlusion">
        <circle cx="42" cy="46" r="9.5" fill={accent} />
        <circle cx="42" cy="46" r="21" fill="none" stroke={accent} opacity="0.55" className="ow-anim-pulse" />
        {/* 阻隔墙体 */}
        <rect
          x="110"
          y={walled ? 14 : 74}
          width="16"
          height={walled ? 64 : 6}
          rx="3.5"
          fill="var(--ink-primary)"
          opacity={walled ? 0.88 : 0.22}
          style={{ transition: 'y 280ms ease, height 280ms ease, opacity 280ms ease' }}
        />
        <path
          d={
            walled
              ? 'M 134 46 Q 148 41 162 46 T 190 46'
              : 'M 72 46 Q 90 18 108 46 T 144 46 T 180 46'
          }
          fill="none"
          stroke={walled ? 'var(--ink-muted)' : accent}
          strokeWidth={walled ? 1.8 : 2.5}
          strokeLinecap="round"
        />
        <circle cx="198" cy="46" r="7" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="2" />
        <text x="120" y="90" textAnchor="middle" fontSize="7.4" fill="var(--ink-muted)">
          {locale === 'zh'
            ? walled
              ? '隔墙低通滤波（LPF 360Hz · 高频被吸收变闷）'
              : '无障碍直达（3400Hz · 全频段清脆通透）'
            : walled
              ? 'Occluded low-pass (360Hz · muffled highs)'
              : 'Direct line-of-sight (3400Hz · crisp highs)'}
        </text>
      </svg>

      {isDetail && (
        <DemoControlBar>
          <DemoSwitch
            accent={accent}
            value={manualWalled ? 'wall' : 'clear'}
            onChange={(v) => {
              const next = v === 'wall';
              setManualWalled(next);
              if (soundOn) playTone(next);
            }}
            options={[
              { value: 'wall', label: locale === 'zh' ? '放入隔墙遮挡' : 'Wall occluded', tone: 'accent' },
              { value: 'clear', label: locale === 'zh' ? '移开隔墙直达' : 'Clear path', tone: 'neutral' },
            ]}
          />
          <DemoActionButton
            onClick={() => {
              setSoundOn(true);
              playTone(manualWalled);
            }}
          >
            {soundOn ? <Volume2 className="h-3.5 w-3.5" aria-hidden="true" /> : <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{locale === 'zh' ? '轻声试听' : 'Audition'}</span>
          </DemoActionButton>
        </DemoControlBar>
      )}
    </div>
  );
}

/** 26. Audio ducking（音频闪避）：旁白切入时配乐平滑压低 -10dB 包络演示 */
export function AudioDuckingLab({ mode, accent, playing, cycle, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [manualSpeaking, setManualSpeaking] = useState(true);
  const autoStep = useDemoStep(playing && !isDetail, cycle, 2, 2200, 0);
  const speaking = isDetail ? manualSpeaking : autoStep === 0;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-xl gap-3.5' : 'h-full justify-center px-3'}`}>
      <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[0_1px_0_0_var(--ring-highlight)_inset]">
        <div className="flex items-center gap-2 text-[10.5px]">
          <span className="w-12 font-medium text-[var(--ink-secondary)]">{locale === 'zh' ? '旁白' : 'Voice'}</span>
          <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-stage)]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: speaking ? '88%' : '6%', backgroundColor: accent }}
            />
          </div>
          <span className="w-11 text-right font-code text-[10px]" style={{ color: speaking ? accent : 'var(--ink-muted)' }}>
            {speaking ? '0 dB' : '-42 dB'}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[10.5px]">
          <span className="w-12 font-medium text-[var(--ink-secondary)]">{locale === 'zh' ? '配乐' : 'Music'}</span>
          <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-stage)]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: speaking ? '24%' : '84%', backgroundColor: 'var(--ink-primary)' }}
            />
          </div>
          <span className="w-11 text-right font-code text-[10px] text-[var(--ink-secondary)]">
            {speaking ? '-10 dB' : '0 dB'}
          </span>
        </div>

        <div className="text-right font-code text-[10px] text-[var(--ink-muted)]">
          {locale === 'zh'
            ? speaking
              ? '旁白触发侧链压缩 → 配乐自动让出人声频段'
              : '旁白结束 → 配乐按释放曲线平滑回升'
            : speaking
              ? 'Sidechain active → music ducked by -10 dB'
              : 'Voice idle → music smoothly restored'}
        </div>
      </div>

      {isDetail && (
        <DemoControlBar>
          <DemoSwitch
            accent={accent}
            value={manualSpeaking ? 'voice' : 'idle'}
            onChange={(v) => setManualSpeaking(v === 'voice')}
            options={[
              { value: 'voice', label: locale === 'zh' ? '模拟旁白切入' : 'Voice active', tone: 'accent' },
              { value: 'idle', label: locale === 'zh' ? '停止旁白' : 'Voice silent', tone: 'neutral' },
            ]}
          />
          <span className="font-code text-xs text-[var(--ink-muted)]">Sidechain -10dB</span>
        </DemoControlBar>
      )}
    </div>
  );
}
