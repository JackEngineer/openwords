import { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type { DemoRenderProps } from '../DemoStage';

/** 21. Context rot（上下文腐烂 / 中间遗忘） */
export function ContextRotLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [fill, setFill] = useState(65);
  const midDip = Math.max(18, 92 - fill * 0.72);

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-xl' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 240 96" className={`w-full ${isDetail ? 'max-h-[180px]' : 'h-[100px]'}`} role="img" aria-label="Context rot">
        <path
          d={`M 24 22 Q 120 ${100 - midDip + 28} 216 26`}
          fill="none"
          stroke={accent}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="24" cy="22" r="4.5" fill="var(--accent-ok)" />
        <circle cx="120" cy={(100 - midDip + 28) * 0.5 + 12} r="4.5" fill={fill > 50 ? 'var(--accent-danger)' : accent} />
        <circle cx="216" cy="26" r="4.5" fill="var(--accent-ok)" />
        <text x="28" y="88" fontSize="7.5" fill="var(--ink-secondary)">{locale === 'zh' ? '开头记忆强' : 'Strong start'}</text>
        <text x="120" y="88" textAnchor="middle" fontSize="7.5" fill={fill > 50 ? 'var(--accent-danger)' : 'var(--ink-muted)'}>
          {locale === 'zh' ? `中段召回 ${Math.round(midDip)}%` : `Mid recall ${Math.round(midDip)}%`}
        </text>
        <text x="212" y="88" textAnchor="end" fontSize="7.5" fill="var(--ink-secondary)">{locale === 'zh' ? '末尾记忆强' : 'Strong end'}</text>
      </svg>
      {isDetail && (
        <label className="flex items-center gap-3 text-xs text-[var(--ink-secondary)]">
          <span>{locale === 'zh' ? '上下文占用率' : 'Context load'}</span>
          <input type="range" min={15} max={100} value={fill} onChange={(e) => setFill(Number(e.target.value))} className="flex-1 accent-[var(--accent-brand)]" />
          <span className="font-code">{fill}%</span>
        </label>
      )}
    </div>
  );
}

/** 22. Hybrid search（混合检索 BM25 + 向量） */
export function HybridSearchLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [alpha, setAlpha] = useState(50);

  const items = [
    { name: locale === 'zh' ? 'ERR_409 幂等键冲突' : 'ERR_409 idempotency key conflict', bm25: 95, vec: 48 },
    { name: locale === 'zh' ? '重复请求安全重试机制' : 'Safe retry for duplicate requests', bm25: 42, vec: 96 },
    { name: locale === 'zh' ? '分布式锁租约过期' : 'Distributed lock lease expiry', bm25: 38, vec: 64 },
  ]
    .map((it) => ({ ...it, score: Math.round((it.bm25 * (100 - alpha) + it.vec * alpha) / 100) }))
    .sort((a, b) => b.score - a.score);

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-md' : 'h-full justify-center px-3'}`}>
      <div className="space-y-1.5">
        {items.map((it) => (
          <div key={it.name} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5">
            <div className="flex justify-between text-[10.5px]">
              <span className="text-[var(--ink-primary)] truncate">{it.name}</span>
              <span className="font-code font-semibold" style={{ color: accent }}>{it.score}</span>
            </div>
            <div className="mt-1 h-1.5 w-full rounded-full bg-[var(--bg-subtle)]">
              <div className="h-full rounded-full transition-[width] duration-200" style={{ width: `${it.score}%`, backgroundColor: accent }} />
            </div>
          </div>
        ))}
      </div>
      {isDetail && (
        <label className="flex items-center gap-2 text-[11px] text-[var(--ink-secondary)]">
          <span>BM25</span>
          <input type="range" min={0} max={100} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} className="flex-1 accent-[var(--accent-brand)]" />
          <span>{locale === 'zh' ? '向量语义' : 'Vector'}</span>
        </label>
      )}
    </div>
  );
}

/** 23. Fresnel effect（菲涅尔效应）：观察角度越掠射边缘反光越强 */
export function FresnelLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [rim, setRim] = useState(72);

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'gap-3 max-w-md' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 180 96" className="h-[96px] w-[180px]" role="img" aria-label="Fresnel effect">
        <defs>
          <radialGradient id="ow-fresnel" cx="50%" cy="50%" r="50%">
            <stop offset="45%" stopColor="#1e1b4b" stopOpacity="0.95" />
            <stop offset={`${100 - rim * 0.35}%`} stopColor={accent} stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity={Math.min(1, rim / 85)} />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="180" height="96" rx="10" fill="#0f1014" />
        <circle cx="90" cy="48" r="32" fill="url(#ow-fresnel)" />
      </svg>
      {isDetail && (
        <label className="flex w-full items-center gap-3 text-xs text-[var(--ink-secondary)]">
          <span>{locale === 'zh' ? '掠射边缘强度' : 'Grazing rim'}</span>
          <input type="range" min={10} max={100} value={rim} onChange={(e) => setRim(Number(e.target.value))} className="flex-1 accent-[var(--accent-brand)]" />
        </label>
      )}
    </div>
  );
}

/** 24. J-cut / L-cut（声画错位剪辑） */
export function JCutLCutLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [cutType, setCutType] = useState<'j-cut' | 'l-cut'>('j-cut');

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-xl' : 'h-full justify-center px-3'}`}>
      <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
        <div className="flex items-center gap-2 text-[10.5px]">
          <span className="w-12 text-[var(--ink-muted)]">{locale === 'zh' ? '视频轨' : 'Video'}</span>
          <div className="flex flex-1 gap-1 h-6">
            <div className="w-1/2 rounded-sm bg-[var(--ink-primary)] opacity-80 flex items-center justify-center text-white text-[10px]">
              {locale === 'zh' ? '镜头 A' : 'Shot A'}
            </div>
            <div className="w-1/2 rounded-sm flex items-center justify-center text-white text-[10px]" style={{ backgroundColor: accent }}>
              {locale === 'zh' ? '镜头 B' : 'Shot B'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10.5px]">
          <span className="w-12 text-[var(--ink-muted)]">{locale === 'zh' ? '音频轨' : 'Audio'}</span>
          <div className="flex flex-1 gap-1 h-6">
            <div
              className="rounded-sm bg-[var(--bg-subtle)] border border-[var(--border-strong)] flex items-center justify-center text-[var(--ink-primary)] text-[10px] transition-all"
              style={{ width: cutType === 'j-cut' ? '34%' : '66%' }}
            >
              {locale === 'zh' ? 'A 声音' : 'Audio A'}
            </div>
            <div
              className="rounded-sm border flex items-center justify-center text-[10px] font-medium transition-all"
              style={{
                width: cutType === 'j-cut' ? '66%' : '34%',
                borderColor: accent,
                color: accent,
                backgroundColor: `color-mix(in srgb, ${accent} 12%, var(--bg-surface))`,
              }}
            >
              {locale === 'zh' ? 'B 声音' : 'Audio B'}
            </div>
          </div>
        </div>
      </div>
      {isDetail && (
        <div className="flex justify-center gap-2">
          <button type="button" onClick={() => setCutType('j-cut')} className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer border ${cutType === 'j-cut' ? 'text-white border-transparent' : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'}`} style={cutType === 'j-cut' ? { backgroundColor: accent } : undefined}>
            {locale === 'zh' ? 'J-cut（声先画入）' : 'J-cut (audio leads)'}
          </button>
          <button type="button" onClick={() => setCutType('l-cut')} className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer border ${cutType === 'l-cut' ? 'text-white border-transparent' : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'}`} style={cutType === 'l-cut' ? { backgroundColor: accent } : undefined}>
            {locale === 'zh' ? 'L-cut（声延画后）' : 'L-cut (audio trails)'}
          </button>
        </div>
      )}
    </div>
  );
}

/** 25. Sound occlusion（声音遮挡）：默认静音，可主动试听滤波对比 */
export function SoundOcclusionLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [walled, setWalled] = useState(true);
  const [soundOn, setSoundOn] = useState(false);

  const playTone = (occluded: boolean) => {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 260;
      filter.type = 'lowpass';
      filter.frequency.value = occluded ? 380 : 3200;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.55);
    } catch {
      // 忽略无音频设备环境报错
    }
  };

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-xl' : 'h-full justify-center px-3'}`}>
      <svg viewBox="0 0 240 94" className={`w-full ${isDetail ? 'max-h-[175px]' : 'h-[98px]'}`} role="img" aria-label="Sound occlusion">
        <circle cx="44" cy="48" r="10" fill={accent} />
        <circle cx="44" cy="48" r="22" fill="none" stroke={accent} opacity="0.5" className="ow-anim-pulse" />
        {walled && <rect x="112" y="14" width="16" height="68" rx="3" fill="var(--ink-primary)" opacity="0.85" />}
        {/* 穿过后的波形 */}
        <path
          d={walled ? 'M 134 48 Q 148 42 162 48 T 190 48' : 'M 74 48 Q 92 22 110 48 T 146 48 T 182 48'}
          fill="none"
          stroke={walled ? 'var(--ink-muted)' : accent}
          strokeWidth={walled ? 1.8 : 2.6}
        />
        <circle cx="198" cy="48" r="7" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="2" />
        <text x="120" y="88" textAnchor="middle" fontSize="7.5" fill="var(--ink-muted)">
          {locale === 'zh'
            ? walled
              ? '隔墙低通衰减（高频被吸收）'
              : '无遮挡直达全频段清晰'
            : walled
              ? 'Wall low-pass muffles highs'
              : 'Direct full-range clarity'}
        </text>
      </svg>
      {isDetail && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={() => { const n = !walled; setWalled(n); if (soundOn) playTone(n); }} className="rounded-md px-3 py-1.5 text-xs font-medium text-white cursor-pointer" style={{ backgroundColor: accent }}>
            {locale === 'zh'
              ? walled
                ? '移开隔墙对比'
                : '放入隔墙遮挡'
              : walled
                ? 'Remove wall'
                : 'Add wall'}
          </button>
          <button type="button" onClick={() => { setSoundOn(true); playTone(walled); }} className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--ink-primary)] cursor-pointer">
            {soundOn ? <Volume2 className="h-3.5 w-3.5" aria-hidden="true" /> : <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{locale === 'zh' ? '轻声试听' : 'Audition'}</span>
          </button>
        </div>
      )}
    </div>
  );
}

/** 26. Audio ducking（音频闪避）：旁白响起自动压低配乐 */
export function AudioDuckingLab({ mode, accent, locale }: DemoRenderProps) {
  const isDetail = mode === 'detail';
  const [speaking, setSpeaking] = useState(true);

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'gap-3 max-w-xl' : 'h-full justify-center px-3'}`}>
      <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
        <div className="flex items-center gap-2 text-[10.5px]">
          <span className="w-12 text-[var(--ink-secondary)]">{locale === 'zh' ? '人声' : 'Voice'}</span>
          <div className="h-4 flex-1 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div className="h-full transition-all duration-300" style={{ width: speaking ? '86%' : '4%', backgroundColor: accent }} />
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10.5px]">
          <span className="w-12 text-[var(--ink-secondary)]">{locale === 'zh' ? '配乐' : 'Music'}</span>
          <div className="h-4 flex-1 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div className="h-full transition-all duration-300" style={{ width: speaking ? '24%' : '82%', backgroundColor: 'var(--ink-primary)' }} />
          </div>
        </div>
        <div className="text-right font-code text-[10px] text-[var(--ink-muted)]">
          {locale === 'zh'
            ? speaking
              ? '配乐已自动闪避 -10 dB'
              : '无人声时配乐平滑回升'
            : speaking
              ? 'Music ducked by -10 dB'
              : 'Music smoothly restored'}
        </div>
      </div>
      {isDetail && (
        <button type="button" onClick={() => setSpeaking((s) => !s)} className="self-center rounded-md px-3.5 py-1.5 text-xs font-medium text-white cursor-pointer" style={{ backgroundColor: accent }}>
          {speaking ? (locale === 'zh' ? '停止旁白' : 'Stop voice') : (locale === 'zh' ? '模拟旁白切入' : 'Trigger voice')}
        </button>
      )}
    </div>
  );
}
