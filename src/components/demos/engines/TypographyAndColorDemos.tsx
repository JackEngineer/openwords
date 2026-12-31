import { useId } from 'react';
import { pingPong, useDemoProgress, useDemoStep } from '../useDemoClock';
import type { VisualShaderSpec } from './VisualShaderEngine';

interface TypographyColorProps {
  spec: VisualShaderSpec;
  playing: boolean;
  cycle: number;
  isDetail: boolean;
}

/** 字体排版与色彩空间专属动态画布（14 个变体） */
export function TypographyColorCanvas({ spec, playing, cycle, isDetail }: TypographyColorProps) {
  const uid = useId().replace(/:/g, '');
  const progress = useDemoProgress(playing, cycle, 3400, 0.56);
  const step = useDemoStep(playing, cycle, 4, 1050, 1);
  const pulse = pingPong(progress);
  const [primary, secondary] = spec.palette;
  const cls = isDetail ? 'max-h-[200px] w-full max-w-[360px]' : 'h-[100px] w-[224px]';

  switch (spec.variant) {
    case 'kerning': {
      const gap = 14 - pulse * 13;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <line x1="28" y1="68" x2="192" y2="68" stroke="var(--border-strong)" strokeDasharray="3 2" />
          <text x={82} y="66" textAnchor="end" fontSize="42" fontWeight="700" fontFamily="var(--font-serif)" fill="var(--ink-primary)">A</text>
          <text x={84 + gap} y="66" textAnchor="start" fontSize="42" fontWeight="700" fontFamily="var(--font-serif)" fill={secondary}>V</text>
          <line x1={82} y1="22" x2={84 + gap} y2="22" stroke={primary} strokeWidth="1.6" />
          <line x1={82} y1="18" x2={82} y2="26" stroke={primary} strokeWidth="1.3" />
          <line x1={84 + gap} y1="18" x2={84 + gap} y2="26" stroke={primary} strokeWidth="1.3" />
          <text x="150" y="50" textAnchor="middle" fontSize="8" fontFamily="var(--font-mono)" fill={primary}>
            {pulse > 0.45 ? '-62 kerning' : '0 raw'}
          </text>
          <text x="150" y="62" textAnchor="middle" fontSize="7" fill="var(--ink-muted)">{spec.labels[0]}</text>
        </svg>
      );
    }

    case 'tracking': {
      const ls = -0.03 + pulse * 0.24;
      const isWide = pulse > 0.5;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text
            x="110"
            y="42"
            textAnchor="middle"
            fontSize="13"
            fontWeight="600"
            fontFamily="var(--font-mono)"
            letterSpacing={`${ls.toFixed(3)}em`}
            fill={isWide ? secondary : 'var(--ink-primary)'}
          >
            OPENWORDS
          </text>
          <line x1={110 - 52 - pulse * 24} y1="54" x2={110 + 52 + pulse * 24} y2="54" stroke={primary} strokeWidth="1.6" />
          <text x="110" y="72" textAnchor="middle" fontSize="8" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
            {`letter-spacing: ${ls >= 0 ? '+' : ''}${ls.toFixed(2)}em`}
          </text>
        </svg>
      );
    }

    case 'leading': {
      const lh = 16 + pulse * 14;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          {[0, 1, 2].map((i) => {
            const y = 26 + i * lh;
            return (
              <g key={i}>
                <line x1="24" y1={y} x2="174" y2={y} stroke={secondary} strokeWidth="0.9" strokeDasharray="3 2" opacity="0.5" />
                <rect x="26" y={y - 7} width={132 - i * 18} height="6" rx="3" fill={i === 0 ? 'var(--ink-primary)' : 'var(--ink-muted)'} opacity={i === 0 ? 0.9 : 0.6} />
              </g>
            );
          })}
          <line x1="184" y1="26" x2="184" y2={26 + lh} stroke={primary} strokeWidth="1.8" />
          <text x="196" y={29 + lh / 2} textAnchor="middle" fontSize="7.5" fontFamily="var(--font-mono)" fill={primary}>
            {(lh / 16).toFixed(1)}
          </text>
        </svg>
      );
    }

    case 'type-scale': {
      const bars = [12, 15, 19, 24, 30, 38];
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          {bars.map((sz, i) => {
            const x = 22 + i * 30;
            const active = i === step % bars.length || i === bars.length - 1;
            const h = sz * (0.9 + pulse * 0.25);
            return (
              <g key={sz}>
                <rect x={x} y={76 - h} width="20" height={h} rx="4" fill={active ? secondary : primary} opacity={0.35 + i * 0.12} />
                <text x={x + 10} y="84" textAnchor="middle" fontSize="6.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
                  {sz}
                </text>
              </g>
            );
          })}
          <path d="M 28 66 Q 112 52 184 26" fill="none" stroke={secondary} strokeWidth="1.4" strokeDasharray="3 2" />
          <text x="22" y="22" fontSize="7.5" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">×1.25</text>
        </svg>
      );
    }

    case 'measure': {
      const width = 94 + pulse * 86;
      const ideal = width <= 136;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <rect x="20" y="18" width="114" height="60" rx="5" fill={secondary} fillOpacity="0.1" stroke={secondary} strokeDasharray="3 2" />
          {[0, 1, 2, 3].map((row) => (
            <rect
              key={row}
              x="26"
              y={26 + row * 12}
              width={row === 3 ? width * 0.62 : Math.min(width, 168)}
              height="6"
              rx="3"
              fill={ideal ? 'var(--accent-ok)' : 'var(--accent-warn)'}
              opacity="0.82"
            />
          ))}
          <text x="198" y="26" textAnchor="end" fontSize="7.5" fontFamily="var(--font-mono)" fill={ideal ? 'var(--accent-ok)' : 'var(--accent-warn)'}>
            {`${Math.round(42 + pulse * 52)}ch`}
          </text>
        </svg>
      );
    }

    case 'tabular-nums': {
      const tick = Math.floor(progress * 9);
      const valA = `${1 + tick}11.1${tick}`;
      const valB = `9${tick}8.0${(tick + 4) % 10}`;
      const jitter = (tick % 2 === 0 ? -1 : 1) * 4.5;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x="20" y="28" fontSize="7" fill="var(--ink-muted)">{spec.labels[0]}</text>
          <text x={112 + jitter} y="44" textAnchor="middle" fontSize="14" fill="var(--accent-danger)">{valA}</text>
          <line x1="20" y1="52" x2="200" y2="52" stroke="var(--border-subtle)" />
          <text x="20" y="66" fontSize="7" fill={secondary}>{spec.labels[1]}</text>
          <text x="112" y="80" textAnchor="middle" fontSize="14" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--accent-ok)">{valB}</text>
          <line x1="88" y1="56" x2="88" y2="83" stroke={secondary} strokeWidth="0.8" strokeDasharray="2 2" opacity="0.5" />
          <line x1="136" y1="56" x2="136" y2="83" stroke={secondary} strokeWidth="0.8" strokeDasharray="2 2" opacity="0.5" />
        </svg>
      );
    }

    case 'optical-sizing': {
      const sw = 1.6 + (1 - pulse) * 2.2;
      const sc = 0.52 + pulse * 0.48;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <g transform={`translate(110 48) scale(${sc.toFixed(2)}) translate(-110 -48)`}>
            <circle cx="110" cy="48" r="24" fill="none" stroke="var(--ink-primary)" strokeWidth={sw} />
            <line x1="86" y1="48" x2="134" y2="48" stroke={secondary} strokeWidth={Math.max(1, sw * 0.55)} />
          </g>
          <text x="20" y="24" fontSize="7.5" fontFamily="var(--font-mono)" fill={primary}>{`opsz: ${Math.round(12 + pulse * 60)}`}</text>
          <text x="200" y="80" textAnchor="end" fontSize="7" fill="var(--ink-muted)">{spec.labels[0]}</text>
        </svg>
      );
    }

    case 'variable-fonts': {
      const wght = Math.round(200 + pulse * 700);
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text
            x="110"
            y="50"
            textAnchor="middle"
            fontSize="28"
            fontWeight={wght}
            fill="var(--ink-primary)"
            style={{ fontVariationSettings: `"wght" ${wght}` }}
          >
            Ag
          </text>
          <rect x="34" y="64" width="152" height="5" rx="2.5" fill="var(--bg-subtle)" />
          <rect x="34" y="64" width={pulse * 152} height="5" rx="2.5" fill={secondary} />
          <circle cx={34 + pulse * 152} cy="66.5" r="5" fill={primary} stroke="var(--bg-surface)" strokeWidth="1.5" />
          <text x="110" y="82" textAnchor="middle" fontSize="7.5" fontFamily="var(--font-mono)" fill={primary}>{`wght ${wght}`}</text>
        </svg>
      );
    }

    case 'text-wrap-balance': {
      const balanced = pulse > 0.45;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <rect x="26" y="24" width={balanced ? 132 : 168} height="12" rx="4" fill="var(--ink-primary)" opacity="0.86" />
          <rect x="26" y="42" width={balanced ? 124 : 34} height="12" rx="4" fill={balanced ? 'var(--accent-ok)' : 'var(--accent-danger)'} opacity="0.85" />
          <text x="26" y="74" fontSize="8" fontFamily="var(--font-mono)" fill={balanced ? 'var(--accent-ok)' : 'var(--accent-danger)'}>
            {balanced ? 'text-wrap: balance' : '1 orphan word'}
          </text>
        </svg>
      );
    }

    case 'widows-orphans': {
      const fixed = pulse > 0.45;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="16" y="12" width="84" height="72" rx="6" fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <rect x="120" y="12" width="84" height="72" rx="6" fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <rect x="26" y="22" width="60" height="5" rx="2" fill="var(--ink-muted)" opacity="0.45" />
          <rect x="26" y="32" width="54" height="5" rx="2" fill="var(--ink-muted)" opacity="0.45" />
          {!fixed && <rect x="26" y="68" width="62" height="5" rx="2" fill="var(--accent-danger)" />}
          {fixed && (
            <>
              <rect x="130" y="22" width="62" height="5" rx="2" fill={secondary} />
              <rect x="130" y="32" width="58" height="5" rx="2" fill={secondary} />
              <rect x="130" y="42" width="52" height="5" rx="2" fill={secondary} />
            </>
          )}
          {!fixed && (
            <>
              <rect x="130" y="22" width="44" height="5" rx="2" fill="var(--accent-danger)" />
              <rect x="130" y="32" width="58" height="5" rx="2" fill="var(--ink-muted)" opacity="0.4" />
            </>
          )}
          <text x="110" y="88" textAnchor="middle" fontSize="6.8" fontFamily="var(--font-mono)" fill={fixed ? 'var(--accent-ok)' : 'var(--accent-danger)'}>
            {fixed ? 'widows: 3' : 'break split'}
          </text>
        </svg>
      );
    }

    case 'oklch-color': {
      const gradId = `oklch-${uid}`;
      const hues = ['#E11D48', '#D97706', '#059669', '#0284C7', '#7C3AED'];
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
              {hues.map((c, i) => (
                <stop key={c} offset={`${(i / (hues.length - 1)) * 100}%`} stopColor={c} />
              ))}
            </linearGradient>
          </defs>
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <rect x="20" y="26" width="180" height="18" rx="6" fill={`url(#${gradId})`} />
          <line x1={20 + pulse * 180} y1="20" x2={20 + pulse * 180} y2="50" stroke="var(--ink-primary)" strokeWidth="2" />
          <rect x="20" y="58" width="180" height="12" rx="4" fill="var(--ink-muted)" opacity="0.35" />
          <line x1="20" y1="64" x2="200" y2="64" stroke="var(--accent-ok)" strokeWidth="2" />
          <text x="110" y="82" textAnchor="middle" fontSize="7.2" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
            {`L 0.62 · C 0.18 · H ${Math.round(pulse * 360)}°`}
          </text>
        </svg>
      );
    }

    case 'color-rule-603010': {
      const shift = Math.sin(progress * Math.PI * 2) * 3;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <rect x="20" y="24" width={108 + shift} height="34" rx="5" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <rect x={132 + shift} y="24" width="52" height="34" rx="5" fill={primary} opacity="0.82" />
          <rect x={188 + shift * 0.4} y="24" width="16" height="34" rx="5" fill={secondary} />
          <text x="74" y="72" textAnchor="middle" fontSize="8" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">60%</text>
          <text x="158" y="72" textAnchor="middle" fontSize="8" fontFamily="var(--font-mono)" fill={primary}>30%</text>
          <text x="196" y="72" textAnchor="middle" fontSize="8" fontFamily="var(--font-mono)" fill={secondary}>10%</text>
        </svg>
      );
    }

    case 'tinted-neutrals': {
      const warm = pulse > 0.5;
      const pure = ['#F4F4F5', '#D4D4D8', '#A1A1AA', '#52525B', '#18181B'];
      const tinted = warm
        ? ['#FAF6F1', '#E7DDD0', '#B8A896', '#695C4E', '#231D17']
        : ['#F1F5FA', '#CFD9E6', '#8FA2BA', '#475A73', '#151E2B'];
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          {pure.map((c, i) => (
            <rect key={c} x={22 + i * 36} y="22" width="32" height="20" rx="4" fill={c} stroke="var(--border-subtle)" />
          ))}
          {tinted.map((c, i) => (
            <rect key={c} x={22 + i * 36} y="50" width="32" height="24" rx="4" fill={c} stroke={secondary} strokeWidth="0.7" />
          ))}
          <text x="110" y="84" textAnchor="middle" fontSize="7" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
            {warm ? 'tinted warm' : 'tinted cool'}
          </text>
        </svg>
      );
    }

    case 'vertical-rhythm': {
      const rows = [16, 28, 40, 52, 64, 76];
      const scanY = 16 + pulse * 60;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          {rows.map((y) => (
            <line key={y} x1="18" y1={y} x2="202" y2={y} stroke={secondary} strokeWidth="0.7" opacity="0.35" />
          ))}
          <rect x="24" y="16" width="96" height="12" rx="3" fill={primary} opacity="0.88" />
          <rect x="24" y="40" width="152" height="8" rx="3" fill="var(--ink-primary)" opacity="0.7" />
          <rect x="24" y="52" width="128" height="8" rx="3" fill="var(--ink-muted)" opacity="0.6" />
          <rect x="24" y="64" width="68" height="12" rx="4" fill={secondary} opacity="0.88" />
          <line x1="18" y1={scanY} x2="202" y2={scanY} stroke={primary} strokeWidth="1.2" opacity="0.7" />
          <text x="196" y="25" textAnchor="end" fontSize="7" fontFamily="var(--font-mono)" fill={secondary}>8pt</text>
        </svg>
      );
    }

    case 'x-height': {
      const xTop = 52 - pulse * 10;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <line x1="24" y1="26" x2="196" y2="26" stroke="var(--border-strong)" strokeDasharray="3 2" />
          <line x1="24" y1={xTop.toFixed(1)} x2="196" y2={xTop.toFixed(1)} stroke={secondary} strokeWidth="1.4" />
          <line x1="24" y1="70" x2="196" y2="70" stroke="var(--border-strong)" />
          <text x="72" y="70" textAnchor="middle" fontSize="42" fontWeight="700" fill="var(--ink-primary)">H</text>
          <text x="118" y="70" textAnchor="middle" fontSize={(26 + pulse * 10).toFixed(1)} fontWeight="600" fill={secondary}>x</text>
          <line x1="158" y1={xTop.toFixed(1)} x2="158" y2="70" stroke={primary} strokeWidth="1.8" />
          <text x="184" y="56" textAnchor="middle" fontSize="7.5" fontFamily="var(--font-mono)" fill={primary}>
            {`${Math.round(52 + pulse * 20)}%`}
          </text>
        </svg>
      );
    }

    case 'small-caps': {
      const trueCaps = pulse > 0.45;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x="36" y="54" fontSize="24" fontWeight="700" fill="var(--ink-primary)">A</text>
          <text
            x="58"
            y="54"
            fontSize={trueCaps ? '17.5' : '15'}
            fontWeight={trueCaps ? '600' : '400'}
            letterSpacing="0.08em"
            fill={trueCaps ? secondary : 'var(--ink-muted)'}
          >
            PI SPEC · HTTP
          </text>
          <text x="110" y="76" textAnchor="middle" fontSize="7.5" fontFamily="var(--font-mono)" fill={trueCaps ? 'var(--accent-ok)' : 'var(--accent-warn)'}>
            {trueCaps ? 'font-variant: small-caps' : 'faux scaled caps'}
          </text>
        </svg>
      );
    }

    case 'font-pairing': {
      const activeHead = pulse > 0.5;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x="26" y="42" fontSize="22" fontWeight="700" fontFamily="var(--font-serif)" fill={activeHead ? primary : 'var(--ink-primary)'}>
            Editorial Serif
          </text>
          <line x1="26" y1="50" x2={(110 + pulse * 80).toFixed(1)} y2="50" stroke={secondary} strokeWidth="1.4" />
          <text x="26" y="68" fontSize="11" fontFamily="var(--font-sans)" fill={activeHead ? 'var(--ink-secondary)' : secondary}>
            Clean geometric sans body copy
          </text>
        </svg>
      );
    }

    case 'weight-contrast': {
      const strong = pulse > 0.45;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x="26" y="42" fontSize="19" fontWeight={strong ? 800 : 500} fill={strong ? primary : 'var(--ink-secondary)'}>
            Heading 800
          </text>
          <text x="26" y="64" fontSize="12" fontWeight={strong ? 400 : 500} fill="var(--ink-secondary)">
            Body copy weight {strong ? '400' : '500'}
          </text>
          <text x="196" y="80" textAnchor="end" fontSize="7.2" fontFamily="var(--font-mono)" fill={strong ? 'var(--accent-ok)' : 'var(--accent-warn)'}>
            {strong ? 'Δ400 clear' : 'Δ0 flat'}
          </text>
        </svg>
      );
    }

    case 'ragged-right': {
      const ragged = pulse > 0.45;
      const widths = ragged ? [154, 138, 162, 128] : [168, 168, 168, 168];
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          {widths.map((w, i) => (
            <rect
              key={i}
              x="24"
              y={22 + i * 13}
              width={w}
              height="6.5"
              rx="3"
              fill={ragged ? secondary : 'var(--accent-warn)'}
              opacity={ragged ? 0.85 : 0.65}
            />
          ))}
          <text x="110" y="82" textAnchor="middle" fontSize="7.2" fontFamily="var(--font-mono)" fill={ragged ? 'var(--accent-ok)' : 'var(--accent-warn)'}>
            {ragged ? 'ragged-right · even spacing' : 'justified · rivers'}
          </text>
        </svg>
      );
    }

    case 'ligature': {
      const joined = pulse > 0.45;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x="64" y="56" textAnchor="middle" fontSize="34" fontWeight="700" fontFamily="var(--font-serif)" fill={joined ? primary : 'var(--ink-secondary)'}>
            {joined ? 'ﬁ' : 'f i'}
          </text>
          <text x="152" y="54" textAnchor="middle" fontSize="22" fontWeight="600" fontFamily="var(--font-mono)" fill={joined ? secondary : 'var(--ink-muted)'}>
            {joined ? '⇒ ≠' : '=> !='}
          </text>
          <text x="110" y="79" textAnchor="middle" fontSize="7.2" fontFamily="var(--font-mono)" fill={joined ? 'var(--accent-ok)' : 'var(--ink-muted)'}>
            {joined ? 'common-ligatures: on' : 'separated glyphs'}
          </text>
        </svg>
      );
    }

    case 'overshoot': {
      const extra = pulse * 3.2;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <line x1="22" y1="26" x2="198" y2="26" stroke={secondary} strokeWidth="1" strokeDasharray="3 2" />
          <line x1="22" y1="68" x2="198" y2="68" stroke={secondary} strokeWidth="1" strokeDasharray="3 2" />
          <rect x="40" y="26" width="38" height="42" fill="none" stroke="var(--ink-primary)" strokeWidth="2.4" />
          <circle cx="114" cy="47" r={(21 + extra).toFixed(1)} fill="none" stroke={primary} strokeWidth="2.4" />
          <polygon
            points={`170,${(26 - extra).toFixed(1)} 192,68 148,68`}
            fill="none"
            stroke={secondary}
            strokeWidth="2.2"
          />
          <text x="110" y="82" textAnchor="middle" fontSize="7.2" fontFamily="var(--font-mono)" fill={primary}>
            {`overshoot +${(pulse * 2.5).toFixed(1)}%`}
          </text>
        </svg>
      );
    }

    case 'counter-typography': {
      const open = pulse > 0.45;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <circle cx="76" cy="46" r="21" fill="none" stroke="var(--ink-primary)" strokeWidth={open ? 6 : 11} />
          <circle cx="76" cy="46" r={open ? 14 : 9} fill={secondary} opacity="0.22" />
          <circle cx="146" cy="46" r="21" fill="none" stroke="var(--ink-primary)" strokeWidth={open ? 6 : 11} strokeDasharray={open ? '104 28' : '122 10'} />
          <circle cx="146" cy="46" r={open ? 14 : 9} fill={primary} opacity="0.22" />
          <text x="110" y="81" textAnchor="middle" fontSize="7.2" fontFamily="var(--font-mono)" fill={open ? 'var(--accent-ok)' : 'var(--accent-warn)'}>
            {open ? 'open counter · crisp at 12px' : 'tight counter · clogs'}
          </text>
        </svg>
      );
    }

    case 'ascender-and-descender': {
      const trim = pulse > 0.45;
      return (
        <svg viewBox="0 0 220 96" className={cls} aria-hidden="true">
          <rect x="8" y="8" width="204" height="80" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <line x1="22" y1="22" x2="198" y2="22" stroke={primary} strokeWidth="1" strokeDasharray="3 2" />
          <line x1="22" y1="38" x2="198" y2="38" stroke="var(--border-strong)" strokeWidth="0.9" />
          <line x1="22" y1="58" x2="198" y2="58" stroke="var(--border-strong)" strokeWidth="0.9" />
          <line x1="22" y1="73" x2="198" y2="73" stroke={secondary} strokeWidth="1" strokeDasharray="3 2" />
          <text x="110" y="58" textAnchor="middle" fontSize="32" fontWeight="700" fontFamily="var(--font-serif)" fill="var(--ink-primary)">
            h g p y
          </text>
          <text x="194" y="20" textAnchor="end" fontSize="6.5" fontFamily="var(--font-mono)" fill={primary}>
            asc
          </text>
          <text x="194" y="82" textAnchor="end" fontSize="6.5" fontFamily="var(--font-mono)" fill={secondary}>
            {trim ? 'desc · safe lead' : 'desc · tight'}
          </text>
        </svg>
      );
    }

    default:
      return null;
  }
}
