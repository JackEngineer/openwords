# Frontend & Visual Design

> Replace generic templates with grid typography, texture, and purposeful motion. 39 terms.

Index: [llms.txt](../../llms.txt) · JSON: [visual-design.json](../../api/domains/visual-design.json)
### Nine-patch — `nine-patch` · `mechanism`
Splits an image into a 9-cell grid so corners keep their proportions while only the edges and center stretch—ideal for chat bubbles and game UI frames.
- Do: Slice this retro pixel button frame as a nine-patch (CSS border-image) so rounded corners and borders never distort at any width.

### Rice the design — `rice-the-design` · `visual-style` · 1px hairline craft
Born in Linux desktop theming, it means refining color, type, spacing, and surface details on a tool or dashboard until every trace of raw scaffolding is gone.
- Do: Rice the design: refine color contrast, monospace typography, hairline borders, and status bar polish so this CLI/dashboard looks razor-sharp.

### Masked text reveal — `masked-text-reveal` · `visual-style` · transform + clip
Clips text inside an overflow:hidden box and slides lines upward from the baseline—one of the cleanest entrance motions for hero headlines.
- Do: Animate the hero headline with a masked text reveal, sliding each line smoothly up from beneath a clip mask with an easing curve.

### Staggered entrance — `staggered-entrance` · `visual-style` · 45ms interval
Reveal list items or cards at tight 40–80ms offsets instead of popping everything in at once, instantly adding rhythm and refinement.
- Do: Add a staggered entrance to the feature card grid, fading each card in while rising 12px at 60ms intervals.

### Glassmorphism — `glassmorphism` · `visual-style`
Translucent surfaces paired with backdrop-filter blur, hairline highlight borders, and soft shadows for an airy, floating sense of depth.
- Do: Style the sticky top nav with restrained glassmorphism: translucent fill, 12px backdrop blur, and a 1px translucent highlight border.

### Chromatic aberration — `chromatic-aberration` · `visual-style` · 2px edge dispersion
Subtly shifts red and blue color channels along text or image edges to evoke vintage lenses, cyberpunk grit, or kinetic impact.
- Do: Add a subtle chromatic aberration red/blue edge split on the display headline during hover or glitch transitions.

### Anisotropic blur — `anisotropic-blur` · `visual-style` · Directional blur kernel
Blurs strongly along one axis (horizontal or vertical) instead of uniformly in all directions—ideal for speed cues, wipes, and streak highlights.
- Do: Apply a brief horizontal anisotropic blur during carousel swipes to convey crisp, high-speed momentum.

### Text displacement — `text-displacement` · `visual-style` · SVG ripple filter
Uses SVG displacement filters or shaders to warp, ripple, or liquefy letterforms in response to cursor position or waves.
- Do: Apply interactive text displacement ripples to the hero display type that decay smoothly with distance from the cursor.

### Volumetric lighting — `volumetric-lighting` · `visual-style` · Deep light shafts
Renders soft light shafts and atmospheric falloff cutting through air, giving UI backdrops or 3D scenes cinematic depth.
- Do: Add soft volumetric lighting rays from the top of the dark hero backdrop to boost depth while keeping body copy crisp.

### Editorial design — `editorial-design` · `visual-style` · Print reading rhythm
Borrows generous whitespace, oversized serifs, multi-column grids, and strong image contrast from print magazines to escape generic SaaS templates.
- Do: Restyle the landing page with editorial design: bold serif headline, asymmetric two-column grid, restrained palette, and airy margins.

### Swiss grid — `swiss-grid` · `visual-style`
The modernist International Typographic Style anchored in strict mathematical grids, grotesk sans-serifs, flush-left type, and crisp structural rules.
- Do: Rebuild the layout on a Swiss grid: strict 12-column structure, 1px hairline dividers, and high-contrast sans-serif type scale.

### Bauhaus — `bauhaus` · `visual-style` · Minimal RYB order
Form follows function—pairs basic circles, squares, and triangles with bold primary red, yellow, blue, and black blocks for stark graphic impact.
- Do: Design icons and spot illustrations in a Bauhaus style: pure geometric primitives, clear functional zones, and restrained primary accents.

### Risograph — `risograph` · `visual-style` · 3px multiply misprint
Mimics stencil-printed ink textures, subtle registration misalignments, halftone grain, and vivid overprint colors from indie zines and posters.
- Do: Give the feature poster and illustrations a risograph look with two-spot-color overprinting, subtle paper grain, and slight misregistration.

### Duotone — `duotone` · `visual-style` · 2-tone unified look
Maps an image's shadows and highlights onto two curated contrasting hues, unifying mismatched photos into a cohesive brand aesthetic.
- Do: Apply a deep indigo and warm cream duotone treatment across all article cover images so the feed looks cohesive.

### Stippled etching — `stippled-etching` · `visual-style` · Dot density shading
Builds shading and contour through varying densities of fine dots or crosshatched lines, recalling vintage botanical plates and hand engravings.
- Do: Create monochrome stippled etching line-art illustrations for the empty states and section headers.

### Isometric — `isometric` · `visual-style` · 30 deg projection
A parallel 30-degree projection with no foreshortening distortion—perfect for architecture diagrams, product flows, and miniature scenes.
- Do: Draw an isometric system architecture diagram showing data flowing cleanly across the frontend, gateway, queue, and database.

### Async React — `async-react` · `pattern` · Low INP latency
Uses React concurrent features (Transitions, Suspense, useOptimistic) to decouple async loading from user input, preventing UI jank and flashes.
- Do: Refactor the filtered list with Async React (startTransition + Suspense + useOptimistic) so changing filters never flashes blank.

### Bento grid — `bento-grid` · `visual-style` · Dense yet calm showcase
An asymmetric grid of rounded modular cards inspired by bento boxes and product keynotes, great for high-density feature showcases.
- Do: Redesign the features section as a bento grid with one 2×2 hero card and balanced 1×1 and 2×1 supporting tiles.

### Spring physics — `spring-physics` · `mechanism` · Spring motion curve
Driving motion with stiffness, damping, and mass rather than fixed easing durations for tactile, naturally interruptible feel.
- Contrast: Avoid "Rigid fixed-duration ease" -> Prefer "Damped velocity-aware settle"
- Do: Replace fixed duration ease-in-out transitions on dialogs and cards with damped spring physics without excessive bounce.

### Kinetic typography — `kinetic-typography` · `visual-style` · Type as visual hero
Treating typography itself as the animated hero through scale, masking, weight shifts, and rhythmic pacing.
- Do: Use kinetic typography on the launch hero to sequence core value statements along the scroll rhythm.

### Squircles / corner smoothing — `squircles-corner-smoothing` · `visual-style` · Hardware-grade corners
Curvature-continuous Apple-style rounded corners (G2 smoothing) that blend into straight edges far more smoothly than circular arcs.
- Do: Style app icons and flagship cards with squircles (corner smoothing) instead of plain geometric border-radius.

### Container queries — `container-queries` · `pattern` · Responds to parent width
Adapting component layout to its parent container width (@container) instead of viewport width so widgets fit sidebars and main columns alike.
- Do: Convert this card to CSS container queries so it stacks in narrow sidebars and switches to row layout in wide panes.

### Fluid typography & spacing — `fluid-typography-and-spacing` · `visual-style` · Mobile to 4K glide
Using CSS clamp() to scale type and spacing continuously across viewport sizes without jarring breakpoint jumps.
- Do: Switch display headings and section padding to CSS clamp() for smooth fluid typography & spacing from mobile to 4K.

### Layout shift (CLS) — `layout-shift-cls` · `verification` · CLS ≈ 0 stability
Unexpectedly shifting page content caused by late-loading images or fonts; cured by reserving aspect-ratio boxes and fallback metrics.
- Contrast: Avoid "Late image pushes content downward: Clicks miss when buttons jump mid-tap" -> Prefer "Reserves aspect-ratio slot upfront: Steady layout preserves Web Vitals"
- Do: Eliminate homepage CLS by declaring aspect-ratio on images, reserving async slot heights, and tuning font fallbacks.

### Scrims / overlays — `scrims-overlays` · `visual-style` · Crisp type over busy photos
A soft translucent dark gradient layer tucked behind white overlay text on photos to preserve atmosphere and legible contrast.
- Do: Add a subtle bottom 60% gradient scrim beneath hero copy so white titles pass WCAG AA over any photograph.

### Shared element transitions — `shared-element-transitions` · `visual-style` · No jarring hard cut
Morphing shared cover images and titles smoothly from list cards into detail pages (View Transitions API) to preserve spatial continuity.
- Do: Use View Transitions API or layoutId for shared element transitions between the gallery grid and detail view.

### Scroll-linked animation — `scroll-linked-animation` · `mechanism` · Direct user pacing
Binding animation progress directly to scroll position (rather than fire-once triggers) for crisp, reversible storytelling.
- Do: Build a scroll-linked animation with CSS scroll-timeline so product layers expand smoothly as the user scrolls.

### Stale-while-revalidate (SWR) — `stale-while-revalidate-swr` · `pattern` · Zero repeat blanking
Rendering cached stale data instantly on visit to eliminate blank loading screens while fetching fresh updates silently in the background.
- Do: Adopt stale-while-revalidate caching on list endpoints so repeat visits render instantly and sync silently.

### Prefetch on intent — `prefetch-on-intent` · `pattern` · 80ms hover prefetch
Preloading the next page's data or bundle during the 100–300ms hover or touch-start window before click completion for instant transitions.
- Do: Add prefetch on intent for primary cards: begin loading detail payloads after 80ms of hover for instant navigation.

### Design tokens — `design-tokens` · `pattern` · Token-driven themes
Extracting colors, radii, shadows, spacing, and type scales into semantic CSS variables so themes and dark mode update cleanly from one place.
- Do: Define semantic design tokens as CSS variables first and forbid stray hardcoded hex colors or magic pixels in components.

### Layered shadows & inset highlights — `layered-shadows-and-inset-highlights` · `visual-style` · Clean physical depth
Combining 2–3 soft diffuse shadow layers with a crisp 1px top inset highlight for believable tactile depth without muddy black blobs.
- Do: Upgrade flat cards with layered shadows and a subtle 1px top inset highlight for crisp depth in dark mode.

### Data-ink ratio — `data-ink-ratio` · `principle` · Max signal per pixel
Edward Tufte's core visualization rule: maximize the share of ink (or pixels) dedicated to actual data by ruthlessly removing redundant borders, heavy gridlines, and decorative fills.
- Do: Redesign this dashboard line chart for a higher data-ink ratio: strip the outer box, tinted background, and excess horizontal gridlines so all visual weight stays on the trend and key annotations.

### Chartjunk — `chartjunk` · `principle` · Zero visual noise
Non-essential visual clutter in charts that adds no insight or distorts perception—such as faux-3D bars, glowing gradients, dense zebra grids, and redundant legends.
- Do: Eliminate all chartjunk from this BI report: remove 3D perspective and flashy gradients, and switch to muted grayscale plus one accent color for the anomaly spike.

### Small multiples — `small-multiples` · `visual-style` · Instant pattern scan
Displaying multiple data series side by side as a grid of compact charts sharing the same scale—far clearer than tangling ten lines inside a single spaghetti chart.
- Do: Stop stacking all 8 regional revenue curves on one chart; split them into small multiples with a locked Y-axis so regional divergence stands out immediately.

### Sparkline — `sparkline` · `visual-style` · Trend in 48x16px
A minimalist, axis-free inline trend chart tucked beside prose or KPI figures, adding rich historical context within a tiny footprint.
- Do: Embed a 48x16px sparkline next to each row's DAU figure so viewers can read the 14-day trajectory without widening the table.

### Sankey diagram — `sankey-diagram` · `visual-style` · Width maps exact flow
A flow diagram where ribbon widths strictly encode the volume of traffic, budget, energy, or user progression splitting and dropping off across nodes.
- Do: Convert our full conversion funnel from ad channels through signup, activation, paid, and churn into a Sankey diagram to expose the biggest drop-off fork.

### Hue shifting — `hue-shifting` · `principle` · 10 deg cool shadow shift
A color craft technique that avoids muddy tints and shades from pure black or white by nudging highlight hues warmer toward yellow and shadow hues cooler toward blue-violet.
- Do: Build this icon and illustration ramp using hue shifting: instead of overlaying black for shadows, shift hue 10 degrees toward cool blue and slightly boost saturation for luminous depth.

### Teal and orange grading — `teal-and-orange-grading` · `visual-style` · Complementary separation
Hollywood's signature complementary color grade: pushing shadows toward cool teal and skin tones or highlights toward warm orange to maximize figure-ground separation and cinematic depth.
- Do: Apply restrained teal and orange grading to this night product shoot: cool teal in the ambient shadows while keeping metallic highlights and skin tones warmly golden.

### Dark mode elevation — `dark-mode-elevation` · `principle` · Higher plane = lighter
Because drop shadows barely register on dark backgrounds, depth is expressed by stepping surfaces lighter as elevation rises, paired with a crisp 1px top highlight border.
- Do: Refine dark-mode layering with dark mode elevation: step canvas, cards, and modals across #0B0D10 -> #14181F -> #1E242E with a subtle 1px top highlight.
