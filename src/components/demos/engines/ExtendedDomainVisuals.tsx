import { useId } from 'react';
import type { DemoSpec } from '@/schema/term';
import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';

type VisualShaderSpec = Extract<DemoSpec, { engine: 'visual-shader' }>;
type AudioWaveSpec = Extract<DemoSpec, { engine: 'audio-wave' }>;
type NarrativeFunnelSpec = Extract<DemoSpec, { engine: 'narrative-funnel' }>;

/** 新增 8 个数据可视化与色彩调色视觉变体 */
export function ExtendedDataVizCanvas({
  spec,
  playing,
  cycle,
  isDetail,
}: {
  spec: VisualShaderSpec;
  playing: boolean;
  cycle: number;
  isDetail: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const progress = useDemoProgress(playing, cycle, 3200, 0.56);
  const pulse = pingPong(progress);
  const [c1, c2] = spec.palette;
  const cls = isDetail ? 'max-h-[184px] w-full' : 'h-[104px] w-full';
  const gradId = `${uid}-dv-grad`;

  switch (spec.variant) {
    case 'data-ink-ratio':
    case 'chartjunk': {
      const clean = spec.variant === 'data-ink-ratio' ? pulse > 0.35 : pulse < 0.35;
      return (
        <svg viewBox="0 0 240 88" className={cls} role="img" aria-label={spec.metric}>
          {!clean && Array.from({ length: 6 }).map((_, i) => (
            <line key={i} x1="26" y1={16 + i * 10} x2="214" y2={16 + i * 10} stroke="var(--border-strong)" strokeWidth="0.9" opacity="0.55" />
          ))}
          {[32, 54, 42, 66, 48].map((h, i) => (
            <rect
              key={i}
              x={38 + i * 34}
              y={72 - h * 0.78}
              width="20"
              height={h * 0.78}
              rx={clean ? 3 : 0}
              fill={i === 3 ? c1 : clean ? c2 : 'var(--ink-muted)'}
              opacity={clean ? 0.92 : 0.7}
            />
          ))}
          <text x="120" y="84" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
            {spec.labels.join(' · ')}
          </text>
        </svg>
      );
    }

    case 'small-multiples':
      return (
        <div className="grid w-full max-w-[260px] grid-cols-2 gap-1.5 px-3">
          {spec.labels.slice(0, 4).map((lbl, i) => (
            <div key={lbl} className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
              <div className="text-[8.5px] font-medium text-[var(--ink-muted)] truncate">{lbl}</div>
              <svg viewBox="0 0 80 24" className="h-[22px] w-full" aria-hidden="true">
                <polyline
                  points={`2,${18 - i * 2} 22,${12 + ((i + 1) % 2) * 5} 44,${14 - (i % 3) * 3} 62,${8 + (i % 2) * 6} 78,${6 + ((i + 1) % 3) * 3}`}
                  fill="none"
                  stroke={i % 2 === 0 ? c1 : c2}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <circle cx={8 + pulse * 64} cy="12" r="2.2" fill={c1} />
              </svg>
            </div>
          ))}
        </div>
      );

    case 'sparkline':
      return (
        <svg viewBox="0 0 240 84" className={cls} role="img" aria-label={spec.metric}>
          <rect x="20" y="20" width="200" height="44" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <polyline points="34,52 58,46 82,50 106,36 130,40 154,28 178,34 204,26" fill="none" stroke={c1} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx={34 + pulse * 170} cy={46 - pulse * 18} r="3.8" fill={c2} />
          <text x="120" y="76" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
            {spec.labels.join(' · ')}
          </text>
        </svg>
      );

    case 'sankey-diagram':
      return (
        <svg viewBox="0 0 240 88" className={cls} role="img" aria-label={spec.metric}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={c1} stopOpacity="0.65" />
              <stop offset="100%" stopColor={c2} stopOpacity="0.65" />
            </linearGradient>
          </defs>
          <rect x="20" y="16" width="12" height="54" rx="3" fill={c1} />
          <path d="M 32 22 C 94 22, 146 18, 208 18 L 208 38 C 146 38, 94 42, 32 42 Z" fill={`url(#${gradId})`} />
          <path d="M 32 44 C 94 44, 146 46, 208 46 L 208 66 C 146 66, 94 68, 32 68 Z" fill={c2} opacity="0.45" />
          <circle cx={32 + progress * 176} cy={30 + pulse * 6} r="3.5" fill="#FFFFFF" />
          <rect x="208" y="16" width="12" height="24" rx="3" fill={c1} />
          <rect x="208" y="46" width="12" height="22" rx="3" fill={c2} />
          <text x="120" y="82" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
            {spec.labels.join(' → ')}
          </text>
        </svg>
      );

    case 'hue-shifting':
    case 'teal-and-orange-grading':
      return (
        <svg viewBox="0 0 240 88" className={cls} role="img" aria-label={spec.metric}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={c1} />
              <stop offset="100%" stopColor={c2} />
            </linearGradient>
          </defs>
          <rect x="20" y="16" width="200" height="48" rx="10" fill={`url(#${gradId})`} />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle
              key={i}
              cx={48 + i * 36}
              cy={40 + Math.sin(progress * Math.PI * 2 + i) * 5}
              r="11"
              fill={i < 2 ? c1 : c2}
              stroke="#FFFFFF"
              strokeOpacity="0.6"
              strokeWidth="1.4"
            />
          ))}
          <text x="120" y="79" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
            {spec.labels.join(' · ')}
          </text>
        </svg>
      );

    case 'dark-mode-elevation':
    default:
      return (
        <svg viewBox="0 0 240 88" className={cls} role="img" aria-label={spec.metric}>
          <rect x="18" y="12" width="204" height="60" rx="10" fill="#121214" />
          <rect x="34" y="20" width="172" height="44" rx="8" fill="#1E1E22" />
          <rect x="52" y={27 - pulse * 2} width="136" height="30" rx="7" fill="#2A2A30" stroke={c1} strokeOpacity="0.65" />
          <text x="120" y="45" textAnchor="middle" fontSize="7.2" fontFamily="var(--font-mono)" fill="#E4E4E7">
            +4% / +8% / +12%
          </text>
          <text x="120" y="83" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
            {spec.labels.join(' · ')}
          </text>
        </svg>
      );
  }
}

/** 新增 6 个音频混音与音效调制变体 */
export function ExtendedMixingAudioCanvas({
  spec,
  accent,
  playing,
  cycle,
  isDetail,
}: {
  spec: AudioWaveSpec;
  accent: string;
  playing: boolean;
  cycle: number;
  isDetail: boolean;
}) {
  const progress = useDemoProgress(playing, cycle, 2800, 0.52);
  const pulse = pingPong(progress);
  const cls = isDetail ? 'max-h-[186px] w-full' : 'h-[108px] w-full';
  const kickHit = (progress * 4) % 1 < 0.28;

  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-2xl gap-2.5' : 'h-full justify-center px-3 py-2'}`}>
      <svg viewBox="0 0 240 94" className={cls} role="img" aria-label={spec.metric}>
        <rect x="8" y="8" width="224" height="78" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
        {spec.variant === 'sidechain-compression' && (
          <>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={30 + i * 48} y="24" width="12" height="38" rx="3" fill={kickHit && i === Math.floor(progress * 4) ? accent : 'var(--ink-muted)'} opacity="0.7" />
            ))}
            <path
              d={`M 24 44 L 36 ${kickHit ? 62 : 44} L 72 40 L 84 ${kickHit ? 60 : 40} L 120 40 L 168 40 L 216 42`}
              fill="none"
              stroke={accent}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </>
        )}
        {spec.variant === 'reverb-pre-delay' && (
          <>
            <rect x="28" y="26" width="18" height="36" rx="3" fill={accent} />
            <line x1="48" y1="44" x2={78 + pulse * 10} y2="44" stroke="var(--ink-muted)" strokeDasharray="3 2" strokeWidth="1.5" />
            <path d={`M ${80 + pulse * 10} 26 Q 145 36 210 60 L 210 62 L ${80 + pulse * 10} 62 Z`} fill={accent} opacity="0.32" />
          </>
        )}
        {spec.variant === 'frequency-masking' && (
          <>
            <ellipse cx="102" cy="48" rx="44" ry="22" fill={accent} opacity="0.35" />
            <ellipse cx={146 - pulse * 18} cy="48" rx="34" ry="18" fill="var(--accent-danger)" opacity="0.32" />
          </>
        )}
        {spec.variant === 'lfo-low-frequency-oscillator' && (
          <path
            d={`M 24 44 Q 52 ${20 + pulse * 24}, 80 44 T 136 44 T 192 44 T 216 44`}
            fill="none"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        )}
        {spec.variant === 'reference-track-mixing' && (
          <>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const h1 = 18 + ((i * 19) % 28);
              const h2 = h1 * (0.72 + pulse * 0.28);
              return (
                <g key={i}>
                  <rect x={34 + i * 22} y={62 - h1} width="7" height={h1} rx="2" fill="var(--ink-muted)" opacity="0.45" />
                  <rect x={42 + i * 22} y={62 - h2} width="7" height={h2} rx="2" fill={accent} />
                </g>
              );
            })}
          </>
        )}
        {spec.variant === 'pitch-shifting' && (
          <>
            <path d={`M 24 48 Q 52 24, 80 48 T 136 48 T 192 48`} fill="none" stroke="var(--ink-muted)" strokeWidth="1.6" strokeDasharray="3 2" />
            <path d={`M 24 48 Q ${38 + pulse * 8} 20, ${52 + pulse * 16} 48 T ${108 + pulse * 24} 48 T ${164 + pulse * 24} 48`} fill="none" stroke={accent} strokeWidth="2.4" />
          </>
        )}
        {spec.variant === 'room-tone' && (
          <>
            <rect x="26" y="24" width="66" height="18" rx="3" fill={accent} opacity="0.72" />
            <rect x="148" y="24" width="66" height="18" rx="3" fill={accent} opacity="0.72" />
            <path
              d={`M 26 56 Q 60 ${(52 + pulse * 4).toFixed(1)} 94 56 T 156 56 T 214 56`}
              fill="none"
              stroke="var(--accent-ok)"
              strokeWidth="2.2"
            />
            <text x="120" y="36" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              seamless bed
            </text>
          </>
        )}
        {spec.variant === 'lufs' && (
          <>
            <rect x="28" y="34" width="184" height="18" rx="4" fill="var(--bg-stage)" stroke="var(--border-subtle)" />
            <rect x="28" y="34" width={(118 + pulse * 36).toFixed(1)} height="18" rx="4" fill={accent} opacity="0.82" />
            <line x1="164" y1="24" x2="164" y2="60" stroke="var(--accent-ok)" strokeWidth="2" />
            <text x="164" y="21" textAnchor="middle" fontSize="7" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--accent-ok)">
              -14 LUFS
            </text>
          </>
        )}
        {spec.variant === 'binaural-audio' && (
          <>
            <ellipse cx="120" cy="44" rx="46" ry="22" fill="none" stroke="var(--border-strong)" strokeDasharray="3 3" />
            <circle cx="120" cy="44" r="10" fill="var(--bg-stage)" stroke="var(--ink-primary)" strokeWidth="1.4" />
            <circle cx="109" cy="44" r="3.5" fill={accent} opacity={(0.4 + (1 - pulse) * 0.6).toFixed(2)} />
            <circle cx="131" cy="44" r="3.5" fill={accent} opacity={(0.4 + pulse * 0.6).toFixed(2)} />
            <circle
              cx={(120 + Math.cos(progress * Math.PI * 2) * 46).toFixed(1)}
              cy={(44 + Math.sin(progress * Math.PI * 2) * 22).toFixed(1)}
              r="4.8"
              fill={accent}
            />
            <text x="44" y="47" textAnchor="middle" fontSize="7" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">L</text>
            <text x="196" y="47" textAnchor="middle" fontSize="7" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">R</text>
          </>
        )}
        {spec.variant === 'headroom' && (
          <>
            <line x1="26" y1="24" x2="214" y2="24" stroke="var(--accent-danger)" strokeWidth="1.5" strokeDasharray="3 2" />
            <text x="208" y="20" textAnchor="end" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--accent-danger)">
              0 dBFS
            </text>
            <rect x="26" y="25" width="188" height="15" fill="var(--accent-ok)" opacity="0.14" />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const h = 14 + ((i * 11 + Math.round(pulse * 12)) % 22);
              return (
                <rect key={i} x={36 + i * 24} y={64 - h} width="14" height={h} rx="2.5" fill={accent} opacity="0.86" />
              );
            })}
          </>
        )}
        {spec.variant === 'transient-shaping' && (
          <>
            <path
              d={`M 26 58 L 54 ${(20 + (1 - pulse) * 14).toFixed(1)} L 76 46 Q 130 ${(50 + pulse * 6).toFixed(1)} 212 58`}
              fill="none"
              stroke={accent}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="54" cy={(20 + (1 - pulse) * 14).toFixed(1)} r="3.8" fill={accent} />
            <text x="54" y="16" textAnchor="middle" fontSize="6.6" fontFamily="var(--font-mono)" fill={accent}>
              Attack
            </text>
            <text x="156" y="42" textAnchor="middle" fontSize="6.6" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              Sustain
            </text>
          </>
        )}
        {spec.variant === 'convolution-reverb' && (
          <>
            <rect x="26" y="24" width="10" height="38" rx="2" fill={accent} />
            <text x="48" y="46" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--ink-muted)">*</text>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const h = Math.max(5, Math.round(32 * Math.pow(0.76, i) + (i === Math.floor(progress * 7) ? 5 : 0)));
              return (
                <rect key={i} x={62 + i * 11} y={62 - h} width="6" height={h} rx="1.5" fill={accent} opacity={(0.85 - i * 0.08).toFixed(2)} />
              );
            })}
            <text x="150" y="46" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--ink-muted)">=</text>
            <path
              d={`M 164 26 Q ${(186 + pulse * 6).toFixed(1)} 38 214 60 L 214 62 L 164 62 Z`}
              fill={accent}
              opacity="0.42"
            />
          </>
        )}
        <text x="120" y="79" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
          {isDetail ? spec.note : spec.metric}
        </text>
      </svg>
    </div>
  );
}

/** 新增 8 个修辞句法与去 AI 味叙事变体 */
export function ExtendedRhetoricVisual({
  spec,
  accent,
  playing,
  cycle,
  isDetail,
}: {
  spec: NarrativeFunnelSpec;
  accent: string;
  playing: boolean;
  cycle: number;
  isDetail: boolean;
}) {
  const beat = useDemoStep(playing, cycle, spec.steps.length, 1050, 0);
  const progress = useDemoProgress(playing, cycle, 2800, 0.56);

  return (
    <div className={`flex w-full flex-col items-center ${isDetail ? 'max-w-lg gap-2.5' : 'h-full justify-center gap-1.5 px-3 py-2'}`}>
      <div className="w-full space-y-1.5">
        {spec.steps.map((s, i) => {
          const active = i === beat;
          const isAnaphora = spec.variant === 'anaphora';
          const isEpistrophe = spec.variant === 'epistrophe';
          const isSwap = spec.variant === 'chiasmus' || spec.variant === 'antimetabole';
          const isChain = spec.variant === 'anadiplosis';
          return (
            <div
              key={s}
              className="flex items-center gap-2 rounded-lg border px-2.5 py-1.5 transition-all duration-300"
              style={{
                borderColor: active ? accent : 'var(--border-subtle)',
                backgroundColor: active ? `color-mix(in srgb, ${accent} 14%, var(--bg-surface))` : 'var(--bg-surface)',
                marginLeft: isChain ? `${i * 12}px` : 0,
              }}
            >
              {isAnaphora && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />}
              <span className="flex-1 truncate text-[10px] font-medium text-[var(--ink-primary)]">
                {isSwap && i % 2 === 1 ? `⇄ ${s}` : s}
              </span>
              {isEpistrophe && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />}
              {!isAnaphora && !isEpistrophe && (
                <span className="font-code text-[9px]" style={{ color: active ? accent : 'var(--ink-muted)' }}>
                  0{i + 1}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex w-full items-center justify-between font-code text-[9.5px] text-[var(--ink-muted)]">
        <span className="inline-block h-1.5 w-16 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <span className="block h-full rounded-full" style={{ width: `${Math.round(25 + progress * 75)}%`, backgroundColor: accent }} />
        </span>
        <span>{spec.metric}</span>
      </div>
    </div>
  );
}
