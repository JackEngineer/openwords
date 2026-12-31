# Audio & Sound Design

> Add spatial depth, occlusion, ducking, and adaptive music for audio clarity. 21 terms.

Index: [llms.txt](../../llms.txt) · JSON: [audio-design.json](../../api/domains/audio-design.json)
### Sound occlusion — `sound-occlusion` · `mechanism`
Automatically applying a low-pass filter and attenuation when walls sit between source and listener, making spatial audio feel grounded.
- Do: Add sound occlusion so footsteps and gunfire behind walls sound muffled through a low-pass filter and clear up through doorways.

### Audio prioritization — `audio-prioritization` · `mechanism` · Cap at 16 voices
Keeping critical cues (alarms, nearby footsteps, voice) audible while ducking or culling low-priority noise when dozens of sounds trigger at once.
- Do: Build audio prioritization that protects alerts and voice lines while fading distant ambience beyond 16 active voices.

### Audio ducking — `audio-ducking` · `mechanism`
Smoothly lowering background music when dialogue, narration, or critical alerts play, then restoring it cleanly afterward.
- Do: Add audio ducking for voiceover cues: lower music by 12dB within 200ms when speech starts and ramp back smoothly.

### Spatial audio / HRTF — `spatial-audio-hrtf` · `mechanism` · 360° sound cues
Using ear timing, volume differences, and pinna filtering to recreate full 3D directionality through ordinary stereo headphones.
- Do: Integrate HRTF spatial audio in the 3D scene so cues and ambience track direction accurately as the camera turns.

### Reverb zones — `reverb-zones` · `mechanism` · Smooth tail blend
Swapping reverb profiles by room size and surface material—tight dry wood indoors, long tails in stone halls—for believable space.
- Do: Set up distinct reverb zones so footsteps blend smoothly from open air into tunnels and stone halls.

### Randomized variation (pitch/volume) — `randomized-variation-pitch-volume` · `mechanism` · No robotic repeats
Slightly jittering pitch and volume (±5%) each time a repeated sound plays so footsteps, clicks, and shots never sound robotic.
- Do: Add randomized variation to UI clicks and footsteps with ±5% pitch jitter to prevent ear fatigue.

### Adaptive / dynamic music — `adaptive-dynamic-music` · `pattern` · Seamless stem blend
Mixing live music stems by scene tension, combat state, or progress so drums and brass fade in smoothly instead of hard-cutting tracks.
- Do: Design adaptive music stems: play ambient pads while exploring, then fade in drums and strings on the beat for combat.

### Foley — `foley` · `mechanism` · Kills silent plasticity
Custom-recorded physical sound effects—footsteps, cloth rustle, switches—synced to on-screen motion to cure silent plastic video.
- Do: Specify tactile Foley cues in video prompts (rain on glass, gravel footsteps, crisp key clicks) to ground realism.

### Diegetic music / sound — `diegetic-music-sound` · `mechanism` · Born inside the scene
Sound originating inside the depicted world—vinyl player, street musician, headphones—reacting naturally to camera distance.
- Do: Switch the score to diegetic music coming from a corner vintage radio that clears up as the camera approaches.

### Sidechain compression — `sidechain-compression` · `mechanism` · Smooth 6dB auto-duck
Using the level of one track (such as a kick drum or voiceover) to automatically duck another (such as bass or background music), clearing sonic space while adding pumping groove.
- Do: Add sidechain compression from the voiceover to the background score so the music smoothly dips 6dB during speech and swells back naturally in pauses.

### Reverb pre-delay — `reverb-pre-delay` · `mechanism` · 15-60ms sweet spot
The brief gap (typically 15-60ms) between the dry direct sound and the onset of reverb reflections, preserving spacious depth without washing out vocal intelligibility.
- Do: Set a 35ms reverb pre-delay on the vocal hall reverb so every consonant stays crisp and upfront while the wide tail blooms behind it.

### Frequency masking — `frequency-masking` · `mechanism` · Carve 300Hz-2kHz
When two sounds compete in the same frequency band, the louder or muddier element hides the clarity of the other; clean mixing resolves it with surgical EQ carving.
- Do: Fix frequency masking between the guitar bed and narration by gently cutting 3dB in the 300Hz-2kHz vocal band so the voice steps forward clearly.

### LFO (Low-Frequency Oscillator) — `lfo-low-frequency-oscillator` · `mechanism` · 0.1-20Hz control wave
A sub-audible cyclic control signal (typically 0.1-20Hz) that shapes parameters like volume, filter cutoff, or panning over time, giving static synths organic movement and pulse.
- Do: Route a 0.25Hz sine-wave LFO to this synth pad's low-pass filter cutoff to create a slow, deep breathing sweep instead of a flat drone.

### Reference track mixing — `reference-track-mixing` · `pattern` · Matched-level A/B check
Repeatedly A/B-checking your mix at matched loudness against a commercial benchmark track in the same genre to guard against ear fatigue, boomy lows, or harsh highs.
- Do: Review this podcast mix using a reference track mixing workflow: compare spectral balance, LUFS loudness, and stereo width against commercial standards and flag any drift.

### Pitch shifting — `pitch-shifting` · `mechanism` · Shift pitch, keep timing
Raising or lowering audio pitch without altering playback duration—a staple technique for turning everyday foley (doors, water drops) into creature roars or sci-fi UI cues.
- Do: Apply -8 semitone pitch shifting and a short reverb tail to this dry metal clang recording to craft a heavy sci-fi blast-door seal.

### Room tone — `room-tone` · `mechanism` · Eliminate dead-air cuts
The subtle continuous ambient noise of a physical room when nobody speaks; laying matching room tone beneath edits prevents jarring pockets of digital dead silence.
- Do: Patch edit gaps with matching room tone recorded in the same space, keeping it gently under the dialogue bed to remove dead-air dropouts.

### LUFS — `lufs` · `verification` · Consistent perceived level
Loudness Units relative to Full Scale—a perceptual loudness standard ensuring consistent listening volume across videos, podcasts, and platforms instead of relying solely on peak meters.
- Do: Master [final cut] to the target platform LUFS integrated loudness while checking true-peak headroom so perceived volume stays consistent.

### Binaural audio — `binaural-audio` · `mechanism` · 360° headphone space
3D audio recorded via dummy-head microphones or HRTF rendering that replicates interaural timing, pinna reflections, and head shadow so ordinary headphones deliver pinpoint 360° spatial immersion.
- Do: Write a binaural audio spatial script for this horror game scene specifying azimuth, elevation, and close-ear distance cues for headphone playback.

### Headroom — `headroom` · `principle` · Keep 6–12 dB margin
The safety buffer kept between nominal peak levels and the 0 dBFS digital clipping ceiling (typically 6–12 dB while mixing, -1 dBTP on delivery) so mixes stay punchy and clean after codec transcoding.
- Do: Audit my podcast mix gain staging using headroom best practices: set track targets and export at -1 dBTP true peak to eliminate harsh clipping after platform compression.

### Transient shaping — `transient-shaping` · `mechanism` · Shape attack & sustain
Level-independent audio processing that separates initial attack transients from sustain tails so you can boost drum punch, soften harsh clicks, or tighten muddy room decay cleanly.
- Do: Sharpen these flat UI interaction clicks and drum hits using transient shaping: propose attack boost and sustain cut settings to add crispness without raising peak loudness.

### Convolution reverb — `convolution-reverb` · `mechanism` · Real-space IR convolution
Reverb built by convolving dry audio with a captured Impulse Response (IR) of a real physical room or hardware unit, placing studio ADR seamlessly inside real-world locations.
- Do: Match this dry studio ADR dialogue to an underground garage location using convolution reverb: select an authentic IR profile, wet/dry blend, and early-reflection EQ.
