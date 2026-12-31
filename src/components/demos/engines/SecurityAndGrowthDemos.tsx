import type { DemoSpec } from '@/schema/term';
import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';

type StateGuardSpec = Extract<DemoSpec, { engine: 'state-guard' }>;
type TestProbeSpec = Extract<DemoSpec, { engine: 'test-probe' }>;
type AudioWaveSpec = Extract<DemoSpec, { engine: 'audio-wave' }>;
type NarrativeFunnelSpec = Extract<DemoSpec, { engine: 'narrative-funnel' }>;

/** 安全防护与并发锁状态守卫专属视觉条（14 个 state-guard 变体） */
export function SecurityGuardVisual({
  spec,
  accent,
  current,
  playing,
  cycle,
}: {
  spec: StateGuardSpec;
  accent: string;
  current: 'safe' | 'blocked';
  playing: boolean;
  cycle: number;
}) {
  const progress = useDemoProgress(playing, cycle, 2600, 0.56);
  const pulse = pingPong(progress);
  const safe = current === 'safe';

  switch (spec.variant) {
    case 'occ':
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2 py-0.5">v=3</span>
          <span>→</span>
          <span
            className="rounded px-2 py-0.5 font-semibold"
            style={{
              backgroundColor: safe ? 'var(--accent-ok)' : 'var(--accent-danger)',
              color: '#FFFFFF',
            }}
          >
            {safe ? 'v=4 ✓' : '409 RETRY'}
          </span>
        </div>
      );

    case 'pessimistic-lock':
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded border px-2 py-0.5 font-semibold" style={{ borderColor: accent, color: accent }}>
            {safe ? 'FOR UPDATE' : 'WAIT LOCK'}
          </span>
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: safe ? 'var(--accent-ok)' : 'var(--accent-warn)', opacity: 0.45 + pulse * 0.55 }} />
        </div>
      );

    case 'distributed-lock':
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded bg-[var(--bg-stage)] px-1.5 py-0.5 text-[var(--ink-secondary)]">lease=5s</span>
          <span className="rounded px-2 py-0.5 font-semibold text-white" style={{ backgroundColor: safe ? accent : 'var(--accent-danger)' }}>
            {safe ? 'token #42' : 'stale #41'}
          </span>
        </div>
      );

    case 'write-skew':
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded border border-[var(--border-subtle)] px-1.5 py-0.5">TxA</span>
          <span className="rounded border border-[var(--border-subtle)] px-1.5 py-0.5">TxB</span>
          <span style={{ color: safe ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {safe ? 'SERIAL ✓' : 'SKEW !'}
          </span>
        </div>
      );

    case 'zero-trust':
      return (
        <div className="flex items-center justify-center gap-1 font-code text-[9px]">
          {['ID', 'DEV', 'ACL'].map((t, i) => (
            <span
              key={t}
              className="rounded px-1.5 py-0.5 font-semibold"
              style={{
                backgroundColor: safe ? `color-mix(in srgb, ${accent} 18%, var(--bg-surface))` : i === 2 ? 'var(--accent-danger)' : 'var(--bg-stage)',
                color: safe ? accent : i === 2 ? '#FFFFFF' : 'var(--ink-muted)',
              }}
            >
              {t}
            </span>
          ))}
        </div>
      );

    case 'defense-in-depth':
      return (
        <div className="flex items-center justify-center gap-1">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="h-3 w-7 rounded-xs"
              style={{
                backgroundColor: safe || i === 3 ? accent : 'var(--accent-danger)',
                opacity: 0.3 + ((i + 1) / 4) * (0.55 + pulse * 0.15),
              }}
            />
          ))}
        </div>
      );

    case 'threat-modeling':
      return (
        <div className="flex items-center justify-center gap-1 font-code text-[9px]">
          {['S', 'T', 'R', 'I', 'D', 'E'].map((ch, idx) => (
            <span
              key={ch}
              className="rounded border px-1.5 py-0.5"
              style={{
                borderColor: idx === Math.floor(progress * 6) % 6 ? accent : 'var(--border-subtle)',
                color: idx === Math.floor(progress * 6) % 6 ? accent : 'var(--ink-muted)',
              }}
            >
              {ch}
            </span>
          ))}
        </div>
      );

    case 'least-privilege':
      return (
        <div className="flex items-center justify-center gap-2 font-code text-[9.5px]">
          <span className="rounded px-2 py-0.5" style={{ backgroundColor: safe ? 'var(--accent-ok)' : 'var(--accent-danger)', color: '#FFFFFF' }}>
            {safe ? 'READ:docs' : 'ADMIN:*'}
          </span>
        </div>
      );

    case 'rbac':
      return (
        <div className="flex items-center justify-center gap-1 font-code text-[9px]">
          <span className="rounded bg-[var(--bg-stage)] px-1.5 py-0.5">user</span>
          <span>→</span>
          <span className="rounded px-1.5 py-0.5 font-semibold" style={{ backgroundColor: accent, color: '#FFFFFF' }}>role</span>
          <span>→</span>
          <span className="rounded bg-[var(--bg-stage)] px-1.5 py-0.5">{safe ? 'perm' : 'deny'}</span>
        </div>
      );

    case 'xss-guard':
      return (
        <div className="flex items-center justify-center font-code text-[9.5px]">
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2 py-0.5" style={{ color: safe ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {safe ? '&lt;script&gt; escaped' : '<script> exec!'}
          </span>
        </div>
      );

    case 'csrf-guard':
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded bg-[var(--bg-stage)] px-1.5 py-0.5">SameSite</span>
          <span style={{ color: safe ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {safe ? 'CSRF ✓' : 'FORGED'}
          </span>
        </div>
      );

    case 'ssrf-guard':
      return (
        <div className="flex items-center justify-center font-code text-[9.5px]">
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2 py-0.5" style={{ color: safe ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {safe ? '169.254.x BLOCK' : 'META LEAK!'}
          </span>
        </div>
      );

    case 'sql-injection-guard':
      return (
        <div className="flex items-center justify-center font-code text-[9.5px]">
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2 py-0.5" style={{ color: safe ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {safe ? 'WHERE id = $1' : "' OR 1=1 --"}
          </span>
        </div>
      );

    case 'sbom':
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded bg-[var(--bg-stage)] px-1.5 py-0.5 text-[var(--ink-secondary)]">CycloneDX</span>
          <span style={{ color: safe ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {safe ? 'DEPS MAPPED ✓' : 'BLIND DEPS'}
          </span>
        </div>
      );

    case 'vex':
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded bg-[var(--bg-stage)] px-1.5 py-0.5 text-[var(--ink-secondary)]">CVE-2025</span>
          <span style={{ color: safe ? 'var(--accent-ok)' : 'var(--accent-warn)' }}>
            {safe ? 'NOT AFFECTED' : 'NOISE ALERT'}
          </span>
        </div>
      );

    case 'non-root-containers':
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded px-2 py-0.5 font-semibold text-white" style={{ backgroundColor: safe ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {safe ? 'UID 1001 ✓' : 'UID 0 ROOT!'}
          </span>
        </div>
      );

    case 'image-signing':
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded bg-[var(--bg-stage)] px-1.5 py-0.5 text-[var(--ink-secondary)]">cosign</span>
          <span style={{ color: safe ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {safe ? 'SIG VERIFIED ✓' : 'UNSIGNED BLOCK'}
          </span>
        </div>
      );

    case 'zero-knowledge-proof-zkp':
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded bg-[var(--bg-stage)] px-1.5 py-0.5 text-[var(--ink-secondary)]">zk-SNARK</span>
          <span style={{ color: safe ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {safe ? 'VALID · 0 LEAK ✓' : 'RAW PII EXPOSED'}
          </span>
        </div>
      );

    case 'fail-closed-fail-safe-defaults':
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded px-2 py-0.5 font-semibold text-white" style={{ backgroundColor: safe ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {safe ? 'ERR → DENY ✓' : 'ERR → ALLOW!'}
          </span>
        </div>
      );

    case 'attack-surface':
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded bg-[var(--bg-stage)] px-1.5 py-0.5 text-[var(--ink-secondary)]">
            {safe ? '2 PORTS' : '24 PORTS'}
          </span>
          <span style={{ color: safe ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {safe ? 'MINIMIZED ✓' : 'EXPOSED'}
          </span>
        </div>
      );

    case 'secure-by-default':
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded bg-[var(--bg-stage)] px-1.5 py-0.5 text-[var(--ink-secondary)]">OOTB</span>
          <span style={{ color: safe ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {safe ? 'HTTPS + MFA ✓' : 'PUBLIC / OPEN!'}
          </span>
        </div>
      );

    case 'secrets-management':
    default:
      return (
        <div className="flex items-center justify-center gap-1.5 font-code text-[9.5px]">
          <span className="rounded bg-[var(--bg-stage)] px-2 py-0.5" style={{ color: safe ? 'var(--accent-ok)' : 'var(--accent-danger)' }}>
            {safe ? 'VAULT → ENV' : 'GIT LEAK!'}
          </span>
        </div>
      );
  }
}

/** 性能尾延迟与体验体检探针仪器（5 个 test-probe 变体） */
export function ExtendedProbeInstrument({
  spec,
  accent,
  playing,
  cycle,
}: {
  spec: TestProbeSpec;
  accent: string;
  playing: boolean;
  cycle: number;
}) {
  const progress = useDemoProgress(playing, cycle, 2800, 0.58);
  const pulse = pingPong(progress);

  switch (spec.variant) {
    case 'p99-tail':
      return (
        <svg viewBox="0 0 240 42" className="h-[40px] w-full" aria-hidden="true">
          {[14, 18, 22, 26, 30, 34, 42, 62, 128, 198].map((x, i) => {
            const h = i === 9 ? 18 + pulse * 14 : i === 8 ? 14 : 6 + (i % 3) * 3;
            return (
              <rect
                key={x}
                x={x}
                y={36 - h}
                width="10"
                height={h}
                rx="2"
                fill={i >= 8 ? 'var(--accent-danger)' : accent}
                opacity={i >= 8 ? 0.92 : 0.6}
              />
            );
          })}
          <text x="230" y="14" textAnchor="end" fontSize="7" fontFamily="var(--font-mono)" fill="var(--accent-danger)">P99 spike</text>
        </svg>
      );

    case 'cold-start':
      return (
        <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2.5 py-1 font-code text-[9.5px]">
          <span className="rounded px-1.5 py-0.5 text-white" style={{ backgroundColor: 'var(--accent-warn)' }}>Init 680ms</span>
          <span className="text-[var(--ink-muted)]">→</span>
          <span className="font-semibold text-[var(--accent-ok)]">{`Warm ${Math.round(28 + pulse * 10)}ms`}</span>
        </div>
      );

    case 'high-cardinality':
      return (
        <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2.5 py-1 font-code text-[9.5px]">
          <span className="text-[var(--accent-danger)]">label=user_id ×10⁶</span>
          <span className="font-semibold text-[var(--accent-ok)]">→ Trace/Log</span>
        </div>
      );

    case 'friction-log':
      return (
        <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2.5 py-1 font-code text-[9.5px]">
          <span className="text-[var(--accent-warn)]">step 3: pause 6s</span>
          <span style={{ color: accent }}>{`${Math.round(1 + pulse * 3)} issues`}</span>
        </div>
      );

    case 'dogfooding':
    default:
      return (
        <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-stage)] px-2.5 py-1 font-code text-[9.5px]">
          <span className="font-medium" style={{ color: accent }}>Team daily use</span>
          <span className="text-[var(--accent-ok)]">Day 3 ✓</span>
        </div>
      );
  }
}

/** 增长心理学与产品框架专属视觉画布（9 个 narrative-funnel 变体） */
export function ExtendedNarrativeVisual({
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
  const progress = useDemoProgress(playing, cycle, 3200, 0.58);
  const beat = useDemoStep(playing, cycle, Math.max(2, spec.steps.length), 1150, 1);
  const pulse = pingPong(progress);
  const cls = isDetail ? 'max-h-[190px] w-full max-w-[380px]' : 'h-[104px] w-full';

  switch (spec.variant) {
    case 'scarcity':
      return (
        <svg viewBox="0 0 240 88" className={cls} aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => {
            const left = i >= 3;
            return (
              <rect
                key={i}
                x={24 + i * 40}
                y="26"
                width="32"
                height="32"
                rx="6"
                fill={left ? accent : 'var(--bg-subtle)'}
                stroke={left ? accent : 'var(--border-subtle)'}
                opacity={left ? 0.65 + pulse * 0.35 : 0.4}
              />
            );
          })}
          <text x="120" y="74" textAnchor="middle" fontSize="8" fontFamily="var(--font-mono)" fill={accent}>2 seats left</text>
        </svg>
      );

    case 'reciprocity':
      return (
        <svg viewBox="0 0 240 88" className={cls} aria-hidden="true">
          <rect x="24" y="30" width="66" height="28" rx="7" fill={`color-mix(in srgb, ${accent} 16%, var(--bg-surface))`} stroke={accent} strokeWidth="1.6" />
          <text x="57" y="47" textAnchor="middle" fontSize="7.5" fill="var(--ink-primary)">{spec.steps[0]}</text>
          <rect x="150" y="30" width="66" height="28" rx="7" fill="var(--bg-surface)" stroke="var(--accent-ok)" strokeWidth="1.6" />
          <text x="183" y="47" textAnchor="middle" fontSize="7.5" fill="var(--accent-ok)">{spec.steps[spec.steps.length - 1]}</text>
          <path d="M 90 36 Q 120 14 150 36" fill="none" stroke={accent} strokeWidth="1.8" className="ow-anim-dash" />
          <path d="M 150 52 Q 120 74 90 52" fill="none" stroke="var(--accent-ok)" strokeWidth="1.8" className="ow-anim-dash" />
        </svg>
      );

    case 'decoy-effect':
      return (
        <div className="flex w-full items-end justify-center gap-2 px-3">
          {spec.steps.slice(0, 3).map((lbl, i) => {
            const target = i === 2;
            return (
              <div
                key={lbl}
                className="flex flex-1 flex-col items-center justify-center rounded-lg border px-1.5 py-2 text-center"
                style={{
                  height: target ? 68 : i === 1 ? 52 : 42,
                  borderColor: target ? accent : 'var(--border-subtle)',
                  backgroundColor: target ? `color-mix(in srgb, ${accent} 16%, var(--bg-surface))` : 'var(--bg-surface)',
                  transform: target ? `scale(${(1 + pulse * 0.05).toFixed(3)})` : undefined,
                }}
              >
                <span className="text-[9.5px] font-semibold" style={{ color: target ? accent : 'var(--ink-secondary)' }}>
                  {lbl}
                </span>
                {target && <span className="font-code text-[8px] text-[var(--accent-ok)]">★ 72%</span>}
              </div>
            );
          })}
        </div>
      );

    case 'anchoring-bias':
      return (
        <svg viewBox="0 0 240 88" className={cls} aria-hidden="true">
          <rect x="28" y="18" width="120" height="18" rx="4" fill="var(--ink-muted)" opacity="0.35" />
          <text x="156" y="31" fontSize="8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">$999</text>
          <rect x="28" y="48" width={42 + pulse * 6} height="18" rx="4" fill={accent} />
          <text x="82" y="61" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)" fill={accent}>$199</text>
          <text x="120" y="82" textAnchor="middle" fontSize="7.2" fill="var(--ink-secondary)">{spec.metric}</text>
        </svg>
      );

    case 'loss-aversion':
      return (
        <svg viewBox="0 0 240 88" className={cls} aria-hidden="true">
          <line x1="24" y1="42" x2="216" y2="42" stroke="var(--border-strong)" strokeWidth="1.2" />
          <line x1="120" y1="12" x2="120" y2="78" stroke="var(--border-strong)" strokeWidth="1.2" />
          <path d="M 120 42 Q 160 28 206 24" fill="none" stroke="var(--accent-ok)" strokeWidth="2.2" />
          <path d="M 120 42 Q 86 58 46 74" fill="none" stroke="var(--accent-danger)" strokeWidth="2.6" />
          <circle cx={120 + pulse * 72} cy={42 - pulse * 16} r="3.5" fill="var(--accent-ok)" />
          <circle cx={120 - pulse * 66} cy={42 + pulse * 29} r="4.2" fill="var(--accent-danger)" />
          <text x="58" y="24" fontSize="7.2" fontFamily="var(--font-mono)" fill="var(--accent-danger)">-2× pain</text>
          <text x="172" y="64" fontSize="7.2" fontFamily="var(--font-mono)" fill="var(--accent-ok)">+1× joy</text>
        </svg>
      );

    case 'jtbd':
      return (
        <div className="flex w-full items-center justify-center gap-1.5 px-3">
          {spec.steps.slice(0, 3).map((s, i) => (
            <div
              key={s}
              className="flex-1 rounded-lg border px-2 py-2.5 text-center text-[9.5px] font-medium"
              style={{
                borderColor: i === beat % 3 ? accent : 'var(--border-subtle)',
                backgroundColor: i === beat % 3 ? `color-mix(in srgb, ${accent} 14%, var(--bg-surface))` : 'var(--bg-surface)',
              }}
            >
              {s}
            </div>
          ))}
        </div>
      );

    case 'kano-model':
      return (
        <svg viewBox="0 0 240 88" className={cls} aria-hidden="true">
          <line x1="28" y1="46" x2="212" y2="46" stroke="var(--border-strong)" strokeWidth="1" />
          <line x1="120" y1="10" x2="120" y2="80" stroke="var(--border-strong)" strokeWidth="1" />
          <path d="M 38 72 Q 112 52 198 48" fill="none" stroke="var(--ink-muted)" strokeWidth="1.6" />
          <line x1="42" y1="70" x2="198" y2="20" stroke={accent} strokeWidth="1.8" />
          <path d="M 46 44 Q 124 42 196 12" fill="none" stroke="var(--accent-ok)" strokeWidth="2.4" />
          <circle cx={60 + pulse * 130} cy={44 - Math.pow(pulse, 1.8) * 30} r="4" fill="var(--accent-ok)" />
        </svg>
      );

    case 'low-floor-high-ceiling':
      return (
        <svg viewBox="0 0 240 88" className={cls} aria-hidden="true">
          <rect x="28" y="62" width="184" height="10" rx="3" fill="var(--accent-ok)" opacity="0.72" />
          <rect x="28" y="16" width="184" height="10" rx="3" fill={accent} opacity="0.82" />
          <path d="M 52 62 L 104 46 L 154 36 L 194 26" fill="none" stroke="var(--ink-primary)" strokeWidth="2.2" className="ow-anim-dash" />
          <circle cx={52 + pulse * 142} cy={62 - pulse * 36} r="4.2" fill={accent} />
          <text x="120" y="84" textAnchor="middle" fontSize="7" fontFamily="var(--font-mono)" fill="var(--ink-muted)">{spec.metric}</text>
        </svg>
      );

    case 'time-to-value':
    default:
      return (
        <svg viewBox="0 0 240 88" className={cls} aria-hidden="true">
          <line x1="24" y1="62" x2="216" y2="62" stroke="var(--border-strong)" strokeWidth="1.6" />
          <circle cx="40" cy="62" r="4" fill="var(--ink-muted)" />
          <circle cx={96 - pulse * 18} cy="62" r="6" fill="var(--accent-ok)" />
          <line x1="40" y1="42" x2={96 - pulse * 18} y2="42" stroke="var(--accent-ok)" strokeWidth="2" />
          <text x="120" y="28" textAnchor="middle" fontSize="8" fontFamily="var(--font-mono)" fill="var(--accent-ok)">Aha! &lt; 30s</text>
          <text x="120" y="80" textAnchor="middle" fontSize="7" fill="var(--ink-muted)">{spec.metric}</text>
        </svg>
      );
  }
}

/** 拟音与叙事内声源音频画布（2 个 audio-wave 变体） */
export function ExtendedAudioWaveCanvas({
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
  const progress = useDemoProgress(playing, cycle, 3000, 0.56);
  const pulse = pingPong(progress);
  const cls = isDetail ? 'max-h-[190px] w-full' : 'h-[112px] w-full';

  if (spec.variant === 'foley') {
    const x = 32 + progress * 176;
    const hit = (progress * 4) % 1 < 0.25;
    return (
      <div className={`flex w-full flex-col ${isDetail ? 'max-w-2xl gap-2.5' : 'h-full justify-center px-3 py-2'}`}>
        <svg viewBox="0 0 240 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="224" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <line x1="24" y1="62" x2="216" y2="62" stroke="var(--border-strong)" strokeWidth="1.5" />
          <circle cx={x} cy={hit ? 54 : 44} r="6" fill={accent} />
          {hit && <circle cx={x} cy="62" r="14" fill="none" stroke={accent} strokeWidth="1.6" opacity="0.8" />}
          <text x="120" y="80" textAnchor="middle" fontSize="7.2" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
            {isDetail ? spec.note : spec.metric}
          </text>
        </svg>
      </div>
    );
  }

  const dist = 34 + pulse * 62;
  const vol = Math.max(0.2, 1 - pulse * 0.72);
  return (
    <div className={`flex w-full flex-col ${isDetail ? 'max-w-2xl gap-2.5' : 'h-full justify-center px-3 py-2'}`}>
      <svg viewBox="0 0 240 96" className={cls} aria-hidden="true">
        <rect x="8" y="8" width="224" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
        <rect x="34" y="34" width="26" height="28" rx="5" fill={accent} opacity="0.88" />
        <circle cx="47" cy="48" r="18" fill="none" stroke={accent} strokeWidth="1.2" opacity={(vol * 0.7).toFixed(2)} />
        <circle cx="47" cy="48" r="28" fill="none" stroke={accent} strokeWidth="1" opacity={(vol * 0.45).toFixed(2)} />
        <circle cx={86 + dist} cy="48" r="9" fill="var(--ink-primary)" />
        <text x="120" y="80" textAnchor="middle" fontSize="7.2" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
          {isDetail ? spec.note : spec.metric}
        </text>
      </svg>
    </div>
  );
}
