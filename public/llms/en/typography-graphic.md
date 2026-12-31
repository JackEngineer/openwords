# Typography & Graphic Design

> Master kerning, type scales, tabular numerals, and OKLCH color harmony. 23 terms.

Index: [llms.txt](../../llms.txt) · JSON: [typography-graphic.json](../../api/domains/typography-graphic.json)
### Kerning — `kerning` · `visual-style` · Logo & headline tuning
Fine-tuning spacing between specific letter pairs (like AV or To) so display headlines and logos read optically even.
- Do: Enable optical kerning and slightly tighten display headlines and logos to remove awkward loose gaps between letter pairs.

### Tracking / letter-spacing — `tracking-letter-spacing` · `visual-style` · +0.08em / -0.025em
Uniformly adjusting character spacing across a run: widen uppercase eyebrow labels for refinement and tighten large display titles.
- Do: Add +0.08em tracking to uppercase category labels and -0.025em to hero headlines for a crisp modern feel.

### Leading / line-height — `leading-line-height` · `visual-style` · Baseline breathing rhythm
Vertical distance between text baselines: keep body copy around 1.5–1.7 for comfort and tighten large headlines to 1.05–1.2.
- Do: Standardize leading across the site: body line-height 1.65 for comfortable reading and H1 display headlines tightened to 1.1.

### Type scale — `type-scale` · `pattern` · No arbitrary px sizes
Defining font sizes from captions to display titles using a fixed mathematical ratio (like 1.25 Major Third or 1.333 Perfect Fourth).
- Do: Refactor all font sizes onto a 1.25 modular type scale and remove arbitrary hardcoded px values across components.

### Measure / line length — `measure-line-length` · `principle` · max-w-[65ch]
Keeping body copy within an optimal reading width (45–75 characters per line in Latin, 28–40 in CJK) so eyes never lose the next line.
- Do: Constrain article body containers to max-w-[65ch] measure so wide viewports stay effortless to scan.

### Tabular numerals (tabular-nums) — `tabular-numerals-tabular-nums` · `mechanism` · Zero horizontal shift
Forcing digits 0–9 to share identical width so timers, prices, and table columns never jitter horizontally when values update.
- Do: Apply font-variant-numeric: tabular-nums to all prices, KPI counters, and countdowns so live updates stay rock steady.

### Optical sizing — `optical-sizing` · `visual-style` · Size-adaptive strokes
Variable font axis that adjusts stroke weight and counters by display size: sturdier at small sizes and sharper at headline scale.
- Do: Load a variable font with an opsz axis and enable font-optical-sizing: auto for crisp small captions and refined display type.

### Variable fonts — `variable-fonts` · `mechanism` · Smooth weight axis
A single font file exposing continuous weight, width, and slant axes for fewer requests and fluid typographic hierarchy.
- Do: Replace static weight files with one variable font and animate subtle weight transitions on hover instead of abrupt bolding.

### Text wrap balance / pretty — `text-wrap-balance-pretty` · `visual-style` · No lonely last word
Modern CSS wrapping modes: balance evens out multi-line headings while pretty prevents lonely single words on paragraph endings.
- Do: Set text-wrap: balance on headings and text-wrap: pretty on body paragraphs to eliminate awkward orphan words.

### Widows and orphans — `widows-and-orphans` · `principle` · PDF & print hygiene
A paragraph's opening line stranded at the bottom of a page (orphan) or its closing line isolated at the top of the next (widow).
- Do: Add widows: 3; orphans: 3 to long-form print and PDF stylesheets so page breaks never strand single lines.

### OKLCH perceptual color — `oklch-perceptual-color` · `visual-style` · Steady hue contrast
A perceptually uniform color space where shifting hue keeps perceived lightness and contrast steady, avoiding HSL yellow/blue traps.
- Do: Generate brand palettes and semantic tokens in OKLCH so tags and buttons maintain uniform brightness across dark mode.

### 60-30-10 color rule — `60-30-10-color-rule` · `principle` · Controlled visual noise
Balancing interfaces with 60% dominant neutral canvas, 30% secondary surfaces/ink, and 10% vivid accent reserved for primary actions.
- Do: Rebalance the page with the 60-30-10 color rule: 60% warm canvas, 30% charcoal hierarchy, and 10% brand accent strictly for CTAs.

### Tinted neutrals — `tinted-neutrals` · `visual-style` · Cohesive neutral ramp
Mixing a subtle touch of brand hue into grayscale neutrals (warm sand or cool slate) so surfaces feel cohesive instead of sterile #888.
- Do: Replace pure flat grays with cool slate tinted neutrals to give the entire interface a softer, more refined cohesion.

### Vertical rhythm — `vertical-rhythm` · `pattern` · Aligned to 8pt grid
Aligning paragraph gaps, heading margins, and component heights to one shared baseline grid step (such as 8pt) for musical order.
- Do: Snap all vertical rhythm spacing to an 8pt baseline grid across headings, body copy, cards, and page sections.

### X-height — `x-height` · `visual-style` · Taller x-height reads larger
The height of lowercase letters like a, e, o, and x—explaining why two typefaces at the exact same pixel size can look dramatically different in scale and readability.
- Do: Compare the x-height of these two typefaces: identify which reads larger at 14px body size and how to adjust font-size for optical parity.

### Small caps — `small-caps` · `visual-style` · font-variant: small-caps
Uppercase-shaped letterforms optically drawn to lowercase x-height so acronyms, labels, and lead-ins carry emphasis without shouting—always preferring true font glyphs over faux-shrunk capitals.
- Do: Style these labels and acronyms with true small caps using OpenType font-variant-caps instead of shrinking regular uppercase letters.

### Font pairing — `font-pairing` · `visual-style` · Shared mood x clear roles
Selecting complementary typefaces for headings, body copy, and metadata that share subtle structural harmony while maintaining clear visual role contrast.
- Do: Propose a font pairing for [brand/page]: specify display and body typefaces, explain why they harmonize, and define their hierarchy roles.

### Weight contrast — `weight-contrast` · `visual-style` · Skip weights for clarity
Creating clear visual hierarchy by pairing distinctly heavier and lighter font weights so readers instantly distinguish titles from body copy without relying on color alone.
- Do: Strengthen hierarchy between headings and body copy using weight contrast: assign specific font weights and verify the jump is distinct without color.

### Ragged right — `ragged-right` · `visual-style` · Even word rhythm
Setting body text flush-left with an uneven right edge to keep word spacing consistent and eliminate awkward rivers created by full justification.
- Do: Switch this body column to ragged right (left-aligned, no justification) and check that line endings form a balanced rag without extreme jagged swings.

### Ligature — `ligature` · `visual-style` · Clean glyph ligatures
Merging colliding adjacent character pairs like fi, fl, or code operators (=>, !==) into a single harmonious glyph—elevating editorial prose while requiring explicit disabling in copyable code or passwords.
- Do: Configure CSS font-variant-ligatures cleanly: enable common and contextual ligatures for editorial prose while explicitly disabling them in password fields and beginner code snippets.

### Overshoot — `overshoot` · `principle` · 1%–3% optical alignment
Extending rounded letters (O, C) and pointed apexes (A, V, play icons) 1%–3% past flat baselines and cap heights so they appear optically equal in size to flat square shapes like H or E.
- Do: Our circular and triangular nav icons look smaller than square icons despite identical pixel heights; apply 1.5%–3% optical overshoot coordinates to balance them.

### Counter (Typography) — `counter-typography` · `visual-style` · Inner space drives legibility
The enclosed or partially enclosed negative space inside letters such as o, e, a, or p; generous open counters keep 12px UI labels and dark-mode text crisp instead of clogging into dark blobs.
- Do: Our 12px dark-mode dashboard text clogs on e, a, and 8; recommend 3 UI typefaces with open counters and clear apertures for high small-screen legibility.

### Ascender & Descender — `ascender-and-descender` · `visual-style` · Safe leading & vertical trim
The vertical stems rising above x-height (b, d, h, l) and strokes dipping below the baseline (g, j, p, q, y), governing safe line-height clearance, button optical centering, and underline skips.
- Do: Fix colliding descenders (g, y) and ascenders (h, l) in our tight multi-line headings and vertically center button labels using ascender/descender metrics and text-box-trim.
