# Graphics & Cinematography

> Direct 3D lighting, lens optics, and editing rhythm with precise film terminology. 33 terms.

Index: [llms.txt](../../llms.txt) · JSON: [graphics-cinema.json](../../api/domains/graphics-cinema.json)
### PBR (Physically based rendering) — `pbr-physically-based-rendering` · `visual-style` · Consistent in any light
Computes surface roughness, metalness, and reflectance using energy-conserving optical physics so materials look believable under any lighting.
- Do: Convert all 3D scene materials to a PBR (roughness/metalness) workflow so metals and fabrics react accurately under every light setup.

### Global illumination (GI) — `global-illumination-gi` · `visual-style` · Soft indirect shadows
Simulates indirect light bouncing between walls and surfaces in addition to direct rays, replacing flat pitch-black shadows with natural color bleed.
- Do: Enable lightweight global illumination bounce lighting so interior shadows pick up warm ambient color instead of crushing to black.

### Ambient occlusion (SSAO / GTAO) — `ambient-occlusion-ssao-gtao` · `visual-style` · Grounds floating forms
Darkens crevices, corners, and contact seams where ambient light is blocked, grounding 3D objects solidly on surfaces instead of looking floaty.
- Do: Turn on GTAO ambient occlusion to deepen contact shadows along seams and feet, eliminating that floating plastic look.

### Subsurface scattering (SSS) — `subsurface-scattering-sss` · `visual-style` · Skin / wax / jade glow
Light penetrates translucent surfaces like skin, jade, leaves, or wax and scatters softly inside with a warm glow—essential for believable organic materials.
- Do: Enable subsurface scattering on skin and foliage materials so backlit ears and leaf edges glow warmly.

### Fresnel effect — `fresnel-effect` · `visual-style`
Surfaces reflect more light at shallow grazing angles near their silhouette; vital for realistic water, glass, car paint, and character rim lights.
- Do: Add subtle Fresnel rim reflections to the water and character shaders so silhouettes pop naturally against dark backgrounds.

### Tone mapping (ACES / AgX) — `tone-mapping-aces-agx` · `visual-style` · Rich highlight detail
Compresses high-dynamic-range (HDR) renders gracefully into displayable screen ranges, preserving highlight detail and filmic roll-off without clipping white.
- Do: Switch the post-processing pipeline to AgX or ACES tone mapping so bright lights roll off cleanly with a cinematic feel instead of clipping.

### Depth of field / bokeh — `depth-of-field-bokeh` · `visual-style` · Shallow DoF focus
Simulates wide-aperture camera lenses keeping the focal subject sharp while softening foreground and background lights into smooth bokeh discs.
- Do: Enable physical depth of field on the close-up shot so the hero subject stays crisp while distant lights melt into soft bokeh.

### Bloom / halation — `bloom-halation` · `visual-style` · Controlled glow spill
Adds a soft glow spill around bright emitters (bloom) or warm reddish film halos (halation) to build dreamy or analog nocturnal atmosphere.
- Do: Layer restrained bloom and subtle film halation onto neon signs and specular peaks to lift the night mood without muddying detail.

### Colour grading / LUT — `colour-grading-lut` · `visual-style` · Unified color mood
Remaps contrast, temperature, and shadow tints via a lookup table (LUT) to lock in a unified cinematic mood—warm, teal-orange, cool, or filmic.
- Do: Apply a cohesive colour grading LUT with desaturated warm highlights and teal shadows across every scene.

### God rays / light shafts — `god-rays-light-shafts` · `visual-style` · Instant dramatic air
Diagonal shafts of sunlight streaming through clouds, canopies, or window mullions across airborne dust—evoking drama and atmospheric depth.
- Do: Add soft god rays slicing through the forest canopy and cathedral windows to heighten morning air and depth.

### Aerial perspective — `aerial-perspective` · `visual-style` · Cooler, softer with range
Distant mountains and skylines lose contrast and shift cool blue-gray with distance, creating vast spatial scale through atmospheric scattering.
- Do: Add subtle aerial perspective haze to the vista so near, mid, and far mountain ridges separate clearly with sweeping depth.

### LOD (Level of detail) — `lod-level-of-detail` · `mechanism` · Rock-steady frame rate
Automatically swaps distant meshes and textures for simpler, lower-poly versions so frame rates stay smooth with no visible loss to the eye.
- Do: Generate 3 LOD tiers for all foliage and architecture meshes to drop distant poly counts and lock a steady 60fps budget.

### J-cut / L-cut — `j-cut-l-cut` · `visual-style`
In a J-cut, the next shot's audio enters before the picture cuts; in an L-cut, the previous audio lingers after the visual switches—keeping edits silky smooth.
- Do: Use J-cuts and L-cuts at scene transitions in the storyboard to overlap audio and picture instead of jarring hard cuts.

### Match cut — `match-cut` · `visual-style` · Fluid jump in time
Joins two completely different times or spaces via matching shapes, framing, or motion trajectories for a striking visual narrative bridge.
- Do: Design a match cut transition where a spinning coffee cup dissolves seamlessly into a rotating analytics dial.

### Jump cut — `jump-cut` · `visual-style` · Snappier retention
Slices out pauses and breaths directly on the same shot to accelerate pacing, tighten information density, and keep short-form viewers hooked.
- Do: Edit the talking-head clip with tight jump cuts removing dead air, accented by punch-in zooms on key lines.

### A-roll / B-roll — `a-roll-b-roll` · `visual-style` · Dense yet engaging
A-roll carries the main speaker narrative while B-roll cuts away to demos, close-ups, or environments; alternating both sustains viewer retention.
- Do: Draft a B-roll shot list of product demos and charts cutting over the A-roll monologue every 5–8 seconds.

### Chiaroscuro — `chiaroscuro` · `visual-style` · 12:1 dramatic ratio
High-contrast theatrical lighting from Renaissance painting and film noir pitting deep shadow against sharp warm highlights.
- Do: Light the portrait with chiaroscuro: half the face bathed in warm key light while the other melts into deep shadow.

### Rembrandt lighting — `rembrandt-lighting` · `visual-style` · Classic portrait key
Classic 45° key light sculpting a signature inverted triangle of brightness beneath the eye on the shadowed cheek.
- Do: Use Rembrandt lighting on the 3D portrait to cast a soft triangle highlight on the shadow cheek for sculptural depth.

### Rim lighting — `rim-lighting` · `visual-style` · Crisp edge separation
A narrow rear-side light tracing hair, shoulders, or product bevels to cleanly separate the subject from dark backgrounds.
- Do: Add cool subtle rim lighting to the dark studio render to trace metallic edges and lift the product off the backdrop.

### Motivated / practical lighting — `motivated-practical-lighting` · `visual-style` · Zero fake studio fill
Ensuring every light in the frame traces back to a plausible on-screen source (lamp, neon sign, window) instead of floating studio fill.
- Do: Light the night room with motivated practical lighting using only a warm desk lamp and cool window neon.

### Golden hour / blue hour — `golden-hour-blue-hour` · `visual-style` · Natural magic light
Low warm amber sun just after sunrise/before sunset (golden hour) and indigo dusk contrasting warm practicals (blue hour).
- Do: Shoot exteriors during golden hour low amber sidelight or blue hour indigo dusk with warm glowing interiors.

### Dolly zoom (Vertigo shot) — `dolly-zoom-vertigo-shot` · `visual-style` · Dolly + reverse zoom
Tracking forward or back while zooming the opposite way so the subject holds size while the background warps dramatically.
- Do: Trigger a slow dolly zoom (Vertigo shot) as the protagonist realizes the truth: subject fixed, hallway stretches back.

### Rack focus — `rack-focus` · `visual-style` · Single-take attention shift
Pulling focus smoothly from a foreground object to a background subject within one unbroken shot to redirect attention without cutting.
- Do: Use a rack focus from the glowing phone screen in front to the character's reaction behind without cutting the shot.

### Split diopter — `split-diopter` · `visual-style` · Two sharp focal planes
A half-lens close-up filter keeping both an extreme foreground detail and a distant subject razor-sharp in the same frame.
- Do: Compose the standoff with a split diopter so the foreground prop on the left and distant doorway stay tack-sharp.

### Dutch angle — `dutch-angle` · `visual-style` · Signals unease & pace
Tilting the camera horizon intentionally along the roll axis to communicate unease, chaos, urgency, or dynamic imbalance.
- Do: Use a subtle 15° Dutch angle during the chase sequence to signal tension and disorientation.

### Whip pan / crash zoom — `whip-pan-crash-zoom` · `visual-style` · High-energy cut pace
A high-speed blurred camera pan bridging scenes (whip pan) or sudden snap zoom into a surprised face (crash zoom).
- Do: Bridge the two locations with a fast whip pan and punch into the punchline with a crisp crash zoom.

### Anamorphic lens — `anamorphic-lens` · `visual-style` · Widescreen film optics
Ultra-wide 2.39:1 aspect ratio, subtle horizontal blue streaks, and oval bokeh delivering signature widescreen cinema character.
- Do: Grade the product film with anamorphic lens aesthetics: 2.39:1 scope, restrained blue flare streaks, and oval bokeh.

### Tilt-shift — `tilt-shift` · `visual-style` · Scale-model illusion
A razor-thin tilted focal plane that makes full-scale cityscapes and vehicles read like crafted miniature dioramas.
- Do: Apply tilt-shift shallow depth of field to the overhead traffic shot so real streets look like a miniature model.

### Leading lines — `leading-lines` · `visual-style` · Guides eye to subject
Using hallways, roads, rails, or light bands to pull the viewer's eye straight from frame edges toward the focal subject.
- Do: Use corridor perspective and floor light strips as leading lines converging onto the subject at the focal point.

### Rule of thirds — `rule-of-thirds` · `visual-style` · Off-center harmony
Dividing the frame into a 3×3 grid and anchoring subjects along thirds or intersections rather than stiff dead-center.
- Do: Place the portrait subject on the right third line with calm soft-focus copy space across the left two-thirds.

### Frame within a frame — `frame-within-a-frame` · `visual-style` · Layered portal depth
Nesting natural borders—doorways, windows, arches, or silhouettes—inside the shot for layered depth and voyeuristic focus.
- Do: Shoot the subject through a blurred wooden cafe window using frame within a frame composition for added depth.

### Speed ramp — `speed-ramp` · `visual-style` · High-impact pacing
Smoothly ramping clip speed between rapid fast-forward and dramatic slow-motion inside one continuous take.
- Do: Add a smooth speed ramp into the product demo reveal, sweeping fast then dropping to 0.3x slow motion on the key interaction.

### Negative space — `negative-space` · `visual-style` · Less-is-more focus
Keeping clean empty space around the subject so visuals breathe with luxury calm while giving headlines an effortless home.
- Do: Reserve at least 40% clean negative space on the right half of the hero visual so product and title both breathe.
