# Game Feel & Mechanics

> Eliminate sluggish controls and flat feedback in interactive experiences. 40 terms.

Index: [llms.txt](../../llms.txt) · JSON: [game-feel.json](../../api/domains/game-feel.json)
### Coyote time — `coyote-time` · `mechanism`
A brief grace window (around 80-150ms) after walking off a ledge where pressing jump still works, removing the frustration of missed edge jumps.
- Do: Add 120ms of coyote time to platforming jumps so players can still jump right after leaving a ledge.

### Hitstop — `hitstop` · `mechanism`
Freezing the frame for 2-5 frames on impact to sell the weight, force, and tactile crunch of a heavy strike.
- Do: Add a 4-frame hitstop freeze and subtle screen shake on heavy enemy hits to amplify impact feel.

### Impact frame — `impact-frame` · `visual-style`
Inserting 1-2 high-contrast black-and-white silhouette or inverted flash frames at the peak of a heavy hit to spike visual punch.
- Do: Flash a 2-frame high-contrast black-and-white impact frame when the ultimate slash lands to heighten burst energy.

### Input buffering — `input-buffering` · `mechanism`
Remembering a button pressed slightly before landing or before recovery ends, then firing it on the first valid frame so controls feel responsive.
- Do: Add 150ms of input buffering to jump and dodge so pressing slightly before landing triggers seamlessly.

### Favor the shooter — `favor-the-shooter` · `mechanism` · RTT 120ms comp
A netcode lag-compensation rule where the server accepts a hit if it connected on the shooter's screen, cutting down on phantom misses.
- Contrast: Avoid "Server time misses" -> Prefer "Local hit rewound"
- Do: Use a favor the shooter hit-detection policy with server rewind verification to reduce high-ping misses.

### Bullet magnetism — `bullet-magnetism` · `mechanism`
Subtly bending a projectile's path toward a nearby target when the crosshair barely misses, improving flow in fast-paced or controller shooters.
- Do: Add light bullet magnetism for controller and fast-paced modes so grazing shots land more reliably.

### Hit confirmation — `hit-confirmation` · `mechanism` · 4 channels < 30ms
Layering crosshair shifts, crisp hit sounds, floating damage numbers, and target flashes at the moment of impact for unmistakable feedback.
- Contrast: Avoid "HP bar only, subtle" -> Prefer "Synced audio & visual"
- Do: Complete the hit confirmation chain: flash the crosshair red, play a crisp hit sound, and pop damage numbers.

### Air strafing — `air-strafing` · `mechanism` · Adjustable landing
Letting players steer or even build momentum while airborne, raising the skill ceiling for platformers, shooters, and movement games.
- Contrast: Avoid "Locked jump arc" -> Prefer "Side accel mid-air"
- Do: Tune jump physics with smooth air strafing so players are not locked into a fixed arc after takeoff.

### Momentum preservation — `momentum-preservation` · `mechanism` · Speed kept ≥ 88%
Carrying existing velocity through jumps, slides, grapples, and dashes instead of resetting speed to zero, keeping movement fluid.
- Contrast: Avoid "Speed resets on swap" -> Prefer "Inertia flows across"
- Do: Implement momentum preservation between slide and jump so the player keeps horizontal slide speed into the air.

### Weight transfer — `weight-transfer` · `mechanism` · Weight shift 18°
Shifting pitch, roll, or posture during acceleration, braking, and turns so characters and vehicles feel grounded instead of weightless.
- Contrast: Avoid "Flat weightless glide" -> Prefer "Tilt & rebound cues"
- Do: Add weight transfer physics to braking and cornering: pitch the nose down on stops and roll the body into turns.

### Drift forgiveness — `drift-forgiveness` · `mechanism` · Corner grace ±12°
Quietly correcting slip angle and grip during arcade drifts so corners look stylish and feel controllable instead of spinning out.
- Contrast: Avoid "Slight slip hits wall" -> Prefer "Snaps to exit line"
- Do: Tune arcade racing physics with drift forgiveness to gently straighten over-rotated drifts instead of hitting the wall.

### Active ragdolls — `active-ragdolls` · `mechanism` · Anim / physics blend
Blending physics simulation with animated muscles so hit or falling characters brace, balance, and roll back up naturally.
- Contrast: Avoid "Stiff canned reaction" -> Prefer "Joints react to force"
- Do: Use active ragdolls for knockdowns so characters reach out to catch themselves and roll back onto their feet.

### Systemic interactions — `systemic-interactions` · `pattern` · > 10 rule combos
Giving objects real properties like fire, water, electricity, and wind so gameplay emerges from interacting rules rather than rigid scripts.
- Do: Design props with systemic interactions: fire ignites crates, water conducts electricity and puts out flames.

### Silhouette readability — `silhouette-readability` · `visual-style` · Read in < 150ms
Designing characters so players can tell friend from foe, class, and weapon type at a glance even as a solid black outline.
- Do: Refine enemy silhouettes for silhouette readability so melee and ranged units stand apart even in chaotic fights.

### The 40 second rule — `the-40-second-rule` · `principle` · ≤ 40s per hook
Spacing points of interest so a player heading in any direction spots a new event, landmark, or curiosity roughly every 40 seconds.
- Do: Distribute map points of interest using the 40 second rule so players always see a new goal within 40 seconds.

### Visual weenies — `visual-weenies` · `principle` · Arrow-free guiding
Placing striking distant landmarks—towers, glowing trees, or ruins—that naturally pull players forward without waypoint arrows.
- Do: Place a glowing tower at the goal as a visual weenie so players orient naturally without minimap arrows.

### Sightlines — `sightlines` · `principle` · Target read in 3s
Shaping architecture and terrain to control what players can see, blocking unfair sniping lanes while framing dramatic landmark reveals.
- Do: Rework level sightlines to prevent spawn sniping while opening a panoramic landmark reveal around the corner.

### Diegetic UI — `diegetic-ui` · `visual-style` · Zero floating HUD
Building health, ammo, and maps right into in-world objects like spine bars or weapon displays instead of floating HUD panels.
- Do: Replace corner HUD panels with diegetic UI: show ammo on the weapon side and health as a glowing bar on the suit.

### Invisible tutorial — `invisible-tutorial` · `principle` · 0 popup prompts
Teaching mechanics through safe, well-arranged level geometry instead of interrupting the player with text popups.
- Do: Cut the opening popup text and build an invisible tutorial gap that teaches dash-jumping naturally in a safe space.

### Loot gradient — `loot-gradient` · `pattern` · 5 color beam tiers
Color-coding drops by rarity tier (white to orange) with escalating beams and audio cues to make progression immediately legible.
- Do: Design a clear loot gradient with distinct beam colors, pickup chimes, and affix counts for each rarity tier.

### Variable ratio rewards — `variable-ratio-rewards` · `principle` · Random spikes drive
Dropping high-value rewards on an unpredictable random schedule, sustaining curiosity and replay drive longer than fixed intervals.
- Do: Use variable ratio rewards on chest drops with rare surprise spikes to keep repeat runs exciting.

### Pity timer — `pity-timer` · `mechanism` · Hard pity at 90
Tracking consecutive misses without a top-tier drop and forcing a guaranteed win at a threshold to stop brutal bad-luck streaks.
- Do: Add a pity timer to boss drops and gacha pulls that ramps odds after 30 misses and guarantees a drop at the cap.

### Economy sink — `economy-sink` · `pattern` · Net inflation ~ 0%
Adding gold drains like repairs, rerolls, or trade taxes to absorb surplus currency and keep late-game economies from inflating.
- Do: Add economy sinks such as gear upgrades and market taxes to balance late-game gold faucets and drains.

### Encumbrance — `encumbrance` · `mechanism` · Caps at 70% / 100%
Capping carry weight or bag space so players must weigh hauling extra loot against staying light and nimble to survive.
- Do: Add an encumbrance system for extraction runs that slows movement and raises stamina cost when overweight.

### Rubber banding — `rubber-banding` · `mechanism` · Keeps races close
Dynamically narrowing gaps between leaders and trailers to keep races tense; in networking, also describes snapping back after lag.
- Do: Add subtle rubber banding to racing AI to keep packs close without feeling unfair or scripted.

### Oneshot protection — `oneshot-protection` · `mechanism` · 0.8s 1-HP shield
Leaving a healthy player at 1 HP with brief invulnerability when hit by lethal damage, preventing sudden unfair instant deaths.
- Do: Add oneshot protection: lethal hits taken above 80% HP leave the player at 1 HP with 0.5s of invulnerability.

### AI director — `ai-director` · `pattern` · Flow wave pacing
A background system that tracks health, ammo, and tension to pace enemy waves and supply drops in a satisfying wave of intensity.
- Do: Build a lightweight AI director that tunes the next wave strength and supply drops based on player HP and kill rate.

### Screen shake / trauma — `screen-shake-trauma` · `mechanism`
Driving camera shake offset and roll from a decaying trauma value rather than fixed jitter, making hits and blasts feel physical.
- Do: Replace fixed camera jitter with trauma-driven screen shake that spikes with proximity and decays quadratically.

### Camera lead / look-ahead — `camera-lead-look-ahead` · `mechanism` · +25% view ahead
Shifting the camera ahead of the player's movement vector so upcoming hazards and enemies stay visible instead of surprising you.
- Do: Add camera lead to the 2D follow cam so accelerating right smoothly reveals 20% more view ahead.

### Apex hang / gravity modulation — `apex-hang-gravity-modulation` · `mechanism` · Apex gravity ×0.45
Lowering gravity briefly near the jump peak and increasing it while falling, turning floaty arcs into crisp, controllable jumps.
- Contrast: Avoid "Floaty symmetric arc" -> Prefer "Crisp hang & drop"
- Do: Polish jump feel with apex hang near the top of the arc and heavier gravity on release or descent.

### Corner correction — `corner-correction` · `mechanism` · Grace nudge 6-10px
Gently nudging a jumping character sideways by a few pixels when the head barely clips a ceiling corner, avoiding abrupt bonks.
- Contrast: Avoid "2px clip kills jump" -> Prefer "Slides past corner"
- Do: Add corner correction to the platformer controller so clipping an overhead edge by 4px slides past cleanly.

### Animation cancelling — `animation-cancelling` · `mechanism` · Saves 180ms lock
Letting players interrupt attack recovery frames with a dodge, jump, or follow-up move to dramatically boost combat responsiveness.
- Contrast: Avoid "Locked in recovery" -> Prefer "Dodge cancels on hit"
- Do: Open animation cancelling during post-hit recovery frames so players can dodge or jump out of attacks immediately.

### Squash and stretch — `squash-and-stretch` · `visual-style`
The classic animation principle of stretching on takeoff and squashing on landing while keeping volume constant to add elasticity and life.
- Do: Add subtle squash and stretch on jump takeoff and landing so character motion feels springy rather than rigid.

### Juice — `juice` · `principle` · Tactile yet clean
Stacking particles, micro-shake, springy deformation, sound cues, and flashes so every tiny interaction feels lively and rewarding.
- Do: Add more juice to scoring and button clicks with particle bursts, number bounces, and rising-pitch chimes.

### Core loop — `core-loop` · `pattern` · 30s tight cycle
The tight repeated cycle—explore, fight, loot, upgrade—that players perform every few seconds or minutes and that defines the fun.
- Do: Focus first on polishing a 30-second core loop connecting movement, combat, pickups, and upgrade feedback.

### Client-side prediction — `client-side-prediction` · `pattern` · Perceived lag ~ 0ms
Executing player movement locally before the server replies, then reconciling afterward so online controls feel instantaneous.
- Do: Use client-side prediction with server reconciliation for online movement so local input feels instant and stays synced.

### Rollback netcode — `rollback-netcode` · `pattern` · Stutter-free sync
Advancing local frames on predicted remote inputs, then rewinding and resimulating instantly when late real inputs differ.
- Do: Use rollback netcode for 1v1 duels so matches keep zero-delay local feel even at 100ms ping.

### Wavedash — `wavedash` · `mechanism` · Fast micro-slide
A fighting-game technique turning a low diagonal air-dodge into a fast ground slide for rapid spacing and micro-positioning.
- Contrast: Avoid "Slow normal walk" -> Prefer "Friction turns to dash"
- Do: Support wavedash momentum in the platform fighter controller so diagonal ground air-dodges preserve horizontal slide.

### Whiff punish — `whiff-punish` · `mechanism` · 240ms punish gap
Baiting an opponent into missing an attack through precise spacing, then striking inside their recovery window.
- Contrast: Avoid "Safe spam swings" -> Prefer "Whiffs leave openings"
- Do: Tune move recovery frames and hurtboxes so players can bait misses and land crisp whiff punishes.

### Counter-strafe — `counter-strafe` · `mechanism` · Spread snaps to 0
In tactical shooters, tapping the opposite movement key while strafing to kill inertia instantly and regain first-shot accuracy.
- Contrast: Avoid "Inertia skews shots" -> Prefer "Tap stop hits true"
- Do: Give FPS movement crisp deceleration and counter-strafe stopping so reversing direction snaps accuracy back to zero spread.
