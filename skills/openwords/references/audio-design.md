# 音频与声音设计 (Audio & Sound Design)

> 通过空间音频、遮挡、闪避与动态配乐补齐听觉沉浸感。 共 21 词。

返回索引：[llms.txt](../llms.txt) · JSON：[audio-design.json](../api/domains/audio-design.json)
### 声音遮挡 (Sound occlusion) — `sound-occlusion` · `mechanism`
当声源与听者之间隔着墙壁或障碍物时，自动应用低通滤波让声音变闷衰减，实现真实的听声辨位沉浸感。
- 执行：给空间音效加上 sound occlusion：敌人隔墙开火或走动时自动做低通滤波，穿过门洞时再恢复清脆。

### 音频优先级 / 声道限流 (Audio prioritization) — `audio-prioritization` · `mechanism` · 最多保留 16 声道
同屏爆发几十个音效时优先保留关键提示音（大招预警、近处脚步、人声），自动裁剪次要杂音防止爆音糊成一团。
- 执行：实现 audio prioritization 混音策略：高优先级保住警报和近身交互音，超过 16 路并发时自动淡出远处环境音。

### 音频闪避 (Audio ducking) — `audio-ducking` · `mechanism`
当人声旁白、语音对话或重要系统提示出现时，自动平滑压低背景音乐音量，播完后再自然恢复。
- 执行：为语音播报和视频配音加上 audio ducking：人声触发时背景音乐自动在 200ms 内压低 12dB，结束平滑回升。

### 空间音频与头部相关传输函数 (Spatial audio / HRTF) — `spatial-audio-hrtf` · `mechanism` · 听声辨位 360°
利用双耳时间差、强度差与耳廓频响特征，在普通耳机里也能精准还原声音来自前后左右上下的三维方位感。
- 执行：为 3D 交互场景接入 HRTF spatial audio，让提示音和环境声随视角转动呈现精准的三维方位变化。

### 混响分区 (Reverb zones) — `reverb-zones` · `mechanism` · 混响尾音平滑过渡
根据所处空间材质与大小动态切换混响特性（如空旷教堂长回声、狭小木屋短干声），瞬间拉满空间真实感。
- 执行：为不同房间配置差异化 reverb zones，角色从户外走进隧道或大厅时脚步声混响平滑过渡。

### 音高与音量微随机化 (Randomized variation (pitch/volume)) — `randomized-variation-pitch-volume` · `mechanism` · 告别机关枪重复
同一音效（脚步、点击、射击）每次播放时对音高和音量做 ±5% 微小随机抖动，彻底消除机械重复感。
- 执行：给 UI 点击和脚步音效加入 randomized variation，每次触发在 ±5% 音高范围内微随机，避免听觉疲劳。

### 自适应动态配乐 (Adaptive / dynamic music) — `adaptive-dynamic-music` · `pattern` · 按态势无痕叠轨
背景音乐按不同乐器分轨实时混合，随场景紧张度、战斗状态或进度无缝加减轨，而非生硬切歌。
- 执行：设计 adaptive music 分轨逻辑：探索时只播环境铺底轨，进入倒计时或战斗时在节拍点无缝叠入鼓点与弦乐。

### 拟音艺术 (Foley) — `foley` · `mechanism` · 消除无声塑料感
为画面里的脚步、衣料摩擦、杯盘碰撞、开关按键等细微物理动作专门录制的同步环境音效，是消除视频「无声塑料感」的关键。
- 执行：在 AI 视频和交互原型提示词中补上具体的 Foley 拟音描述（如雨滴敲窗、鞋底踩碎石、机械键盘清脆回弹），瞬间拉满真实临场感。

### 叙事内音乐与声源 (Diegetic music / sound) — `diegetic-music-sound` · `mechanism` · 声源来自画面内部
声音来自画面世界内部真实存在的发声体（如房间里的黑胶唱片机、街角乐手、角色耳机漏音），而非画面外凭空响起的配乐。
- 执行：场景配乐改用 diegetic music：从街角老式收音机传出略带底噪的爵士乐，镜头靠近时声音变清晰、远离时自然衰减。

### 侧链压缩 (Sidechain compression) — `sidechain-compression` · `mechanism` · 自动平滑压低 6dB
用一个音轨（如底鼓或人声旁白）的音量信号去自动触发另一音轨（如贝斯或背景音乐）的瞬间压低，既让出清晰频段又营造律动呼吸感。
- 执行：混音方案里对背景音乐加上对人声旁白的 sidechain compression：人声一响背景乐自动平滑压低 6dB，停顿时自然回升。

### 混响预延迟 (Reverb pre-delay) — `reverb-pre-delay` · `mechanism` · 15–60ms 黄金区间
干声响起后到第一波空间混响反射声到达之间的极短时间间隔（通常 15–60ms）；恰当的预延迟既保留宏大空间感，又不会让主唱或台词被混响糊掉。
- 执行：给人声大厅混响设置 35ms 的 reverb pre-delay，既保留空旷空间尾音，又确保每个字的唇齿音清晰贴耳不发浑。

### 频率掩蔽效应 (Frequency masking) — `frequency-masking` · `mechanism` · 300Hz–2kHz 错峰
两个乐器或声源在同一频段能量重叠时，响度更大或更浑浊的那个会彻底「盖住」另一个的清晰度；混音的核心就是用 EQ 错峰让位。
- 执行：排查这段配乐和旁白的 frequency masking 问题：在背景吉他 300Hz–2kHz 人声核心区用 EQ 温和衰减 3dB，让旁白立刻透出来。

### 低频振荡器调制 (LFO (Low-Frequency Oscillator)) — `lfo-low-frequency-oscillator` · `mechanism` · 0.1–20Hz 次声调制
低于人耳听觉下限（通常 0.1–20Hz）的周期波形信号，不直接发声，而是用来持续自动调制音量、滤波器截止频率或声像，赋予电子音效有机呼吸与律动感。
- 执行：给这段合成器铺底音色加上 0.25Hz 正弦波 LFO 调制低通滤波器，制造缓慢深邃的呼吸起伏感，消除死板静态感。

### 参考音轨混音校准 (Reference track mixing) — `reference-track-mixing` · `pattern` · 等响度 A/B 校准
在混音与母带阶段反复与同风格商业标杆音轨做等响度 A/B 对比，防止人耳听觉疲劳导致的低频过轰或高频刺耳。
- 执行：请按 reference track mixing 工作流帮我检查这段播客/配乐的频谱平衡、响度（LUFS）与立体声宽度，对照商业级标准指出偏差。

### 变调处理 (Pitch shifting) — `pitch-shifting` · `mechanism` · 时长不变精确变调
在不改变音频播放时长的前提下精确升降音高，是影视与游戏音效师把日常录音（如关门声、水滴声）变成巨兽咆哮或科幻 UI 提示音的核心武器。
- 执行：把录制的金属碰撞干声做 -8 半音 pitch shifting 变调处理并叠加短混响，合成厚重低沉的科幻重型闸门闭合音效。

### 室内环境底噪 (Room tone) — `room-tone` · `mechanism` · 消除剪辑死寂断层
一个空间在没有对白和动作声时仍然存在的持续底噪，例如空调、房间反射和远处环境声。剪辑和混音时铺上匹配的 room tone，可以避免片段之间突然变成死寂。
- 执行：请为这段剪辑补上匹配的 Room tone：说明它应来自同一空间，并保持在对白之下，填补片段之间的死寂。

### 响度单位 (LUFS) — `lufs` · `verification` · 统一感知响度标准
衡量节目整体响度的单位，用来让不同内容在不同设备和平台上听起来的响度更一致。它关注的是感知响度，而不只是峰值有没有超标。成片常按目标平台的 LUFS 标准交付。
- 执行：请把 [成片] 的整体响度调整到目标 LUFS，并同时检查峰值，避免只看峰值而忽略听感响度。

### 双耳立体声 (Binaural audio) — `binaural-audio` · `mechanism` · 360° 贴耳空间声场
模拟人类双耳间距、耳廓反射与头部遮挡（类似人工头麦克风录制或 HRTF 渲染）的 3D 音频技术：戴上普通立体声耳机即可精确听出声音在耳边 360° 的上下、前后与贴耳距离（如耳畔低语、脚步从背后绕到左耳），沉浸感远超普通左右声道立体声。
- 执行：请为这款 [恐怖游戏/冥想 App/广播剧] 设计一段 Binaural audio（双耳立体声）声场脚本，标明每个音效的方位角、仰角与贴耳距离变化，并提醒用户佩戴耳机。

### 动态余量 (Headroom) — `headroom` · `principle` · 预留 6–12 dB 呼吸空间
音频信号日常峰值与 0 dBFS 数字削波失真红线之间预留的安全缓冲空间（混音阶段通常留 6–12 dB，播客/视频成片真峰值留 -1 dBTP）。不留 Headroom 会导致声音发炸、破音、压扁毫无呼吸感，且经平台二次转码后失真更严重。
- 执行：我导出的 [播客/短视频配音/电子音乐] 听起来发刺、发糊、高潮破音，请按 Headroom（动态余量）规范帮我检查每一轨的 Gain Staging 电平目标，并给出导出前的安全真峰值设置。

### 瞬态塑形 (Transient shaping) — `transient-shaping` · `mechanism` · 独立雕琢冲击与尾韵
不依赖音量阈值，而是直接把声音拆成“起音冲击瞬间（Attack/瞬态）”和“延音尾韵（Sustain）”分别增强或削弱的音频处理技术；用来让鼓点更有拳拳到肉的颗粒感、把刺耳的键盘敲击/齿音变圆润、或干净地削掉过长的房间混响尾音。
- 执行：这段 [UI 交互音效/鼓组/动作片打击音] 听起来软绵绵的、发糊，请用 Transient shaping（瞬态塑形）帮我写出增强 Attack 冲击力、收紧 Sustain 尾音的参数方案。

### 卷积混响 (Convolution reverb) — `convolution-reverb` · `mechanism` · 真实空间 IR 数学卷积
通过采集真实物理空间（如大教堂、老式地铁站、木质客厅、汽车驾驶舱或经典硬件弹簧）的脉冲响应（Impulse Response, IR），用数学卷积把干声原汁原味地“放进”那个真实空间里的混响技术，比传统算法混响更逼真贴合画面。
- 执行：这段棚拍后期配音（ADR）贴在 [地下车库/复古影院] 实拍画面里显得特别假、像飘在画面外面，请用 Convolution reverb（卷积混响）匹配对应空间的脉冲响应（IR）与干湿比把它融进现场。
