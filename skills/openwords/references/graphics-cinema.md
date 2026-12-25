# 图形渲染与影视摄影 (Graphics & Cinematography)

> 用光学物理与电影剪辑语言精准控制 3D 渲染、景深与视频节奏。 共 33 词。

返回索引：[llms.txt](../llms.txt) · JSON：[graphics-cinema.json](../api/domains/graphics-cinema.json)
### 基于物理的渲染 (PBR (Physically based rendering)) — `pbr-physically-based-rendering` · `visual-style` · 不同光下皆真实
依据真实光学能量守恒定律计算材质粗糙度、金属度与反光，让物体在任何光照环境下都自然真实不假。
- 执行：3D 场景材质全部切换到 PBR（roughness/metalness）工作流，确保不同光照下金属与布料质感真实。

### 全局光照 (Global illumination (GI)) — `global-illumination-gi` · `visual-style` · 暗部有柔和反弹光
不仅计算光源直接照射，还模拟光线在墙面与物体间多次反弹的间接漫反射，消除暗部死黑塑料感。
- 执行：开启轻量级 global illumination 间接光反弹，让室内阴影区域带有温暖的环境反射色而不是死黑。

### 环境光遮蔽 (Ambient occlusion (SSAO / GTAO)) — `ambient-occlusion-ssao-gtao` · `visual-style` · 消除物体悬浮感
模拟墙角、缝隙和物体接触处因光线被遮挡形成的柔和暗影，瞬间让 3D 物体「稳稳落在地面上」不再飘浮。
- 执行：给场景开启 GTAO ambient occlusion，增强物体接缝与脚底接触阴影，消除模型悬浮塑料感。

### 次表面散射 (Subsurface scattering (SSS)) — `subsurface-scattering-sss` · `visual-style` · 皮肤/蜡/玉石透光
光线穿透皮肤、玉石、树叶或蜡烛表层并在内部散射透出柔和红光/暖光的效果，是写实人像与自然材质的灵魂。
- 执行：给人物皮肤和树叶材质开启 subsurface scattering，逆光时耳朵与叶片边缘呈现通透暖光。

### 菲涅尔效应 (Fresnel effect) — `fresnel-effect` · `visual-style`
观察角度越贴近物体边缘（掠射角），表面反光越强烈；水、玻璃、车漆与角色轮廓光都离不开它。
- 执行：给水面和角色材质加入细腻的 Fresnel 边缘反光，让主体在暗背景中自然勾勒出立体轮廓。

### 色调映射 (Tone mapping (ACES / AgX)) — `tone-mapping-aces-agx` · `visual-style` · 高光保留色彩层次
将高动态范围（HDR）画面自然压缩到普通屏幕可显示范围，保留高光细节与电影级色彩过渡而不死白过曝。
- 执行：后处理管线改用 AgX 或 ACES tone mapping，避免强光区域色彩断层死白，整体画面更有胶片电影感。

### 景深与焦外散景 (Depth of field / bokeh) — `depth-of-field-bokeh` · `visual-style` · 浅景深突出主体
模拟真实大光圈镜头让焦点清晰、前景与背景柔和虚化出光斑，迅速突出视觉主体并拉出空间纵深。
- 执行：特写镜头开启物理 depth of field，主体保持锐利同时把远景灯光虚化成柔和 bokeh 光斑。

### 辉光与胶片晕光 (Bloom / halation) — `bloom-halation` · `visual-style` · 克制泛光不糊字
强光源边缘自然溢出柔和光晕（Bloom）或胶片特有的暖红微晕（Halation），营造梦幻或复古电影氛围。
- 执行：给霓虹灯和强高光区域叠加克制的 bloom 与轻微胶片 halation，提升夜景质感但不要糊成一团。

### 电影调色与查找表 (Colour grading / LUT) — `colour-grading-lut` · `visual-style` · 统一全片色温情绪
通过统一色彩映射表（LUT）调整画面冷暖、对比与暗部色调，瞬间确立赛博、胶片、清冷或温暖的视觉情绪。
- 执行：为整套画面应用一套低饱和暖高光+青暗部的 colour grading LUT，让所有场景情绪高度统一。

### 耶稣光 / 穿透光柱 (God rays / light shafts) — `god-rays-light-shafts` · `visual-style` · 瞬间拉满神圣氛围
阳光穿过云层、树冠或窗棂在空气微粒中形成清晰的斜向光柱，极具神圣感与空气透视深度。
- 执行：在森林树冠缝隙和教堂高窗处加入柔和 god rays 光柱，强化早晨空气感与空间层次。

### 空气透视 (Aerial perspective) — `aerial-perspective` · `visual-style` · 距离越远越偏蓝灰
远处山脉与建筑随距离增加逐渐降低对比度并偏蓝灰，利用大气散射自然拉开宏大场景的空间距离感。
- 执行：大场景远景加入细腻的 aerial perspective 大气雾效，让近中远三层山峦层次分明、极具纵深。

### 多细节层次 (LOD (Level of detail)) — `lod-level-of-detail` · `mechanism` · 帧率稳如直线
物体离镜头越远自动切换越低面数的模型与低分辨率贴图，在肉眼无感的前提下成倍提升渲染帧率。
- 执行：为所有 3D 植被和建筑生成 3 级 LOD，远距离自动降面数以稳住 60fps 帧率预算。

### J 剪 / L 剪（声画错位剪辑） (J-cut / L-cut) — `j-cut-l-cut` · `visual-style`
J-cut 是下个镜头声音先入画再切画面；L-cut 是画面已切走但上个镜头声音延续，让视频转场极其丝滑自然。
- 执行：写视频分镜脚本时在场景切换处使用 J-cut 和 L-cut 声画交错衔接，消除生硬的硬切感。

### 匹配剪辑 (Match cut) — `match-cut` · `visual-style` · 时空流畅跳跃
通过相似的形状、构图或动作轨迹将两个完全不同的时空镜头无缝衔接，制造惊艳的视觉叙事呼应。
- 执行：在转场脚本里设计一个 match cut：前镜头旋转的咖啡杯无缝衔接到后镜头旋转的数据仪表盘。

### 跳切 (Jump cut) — `jump-cut` · `visual-style` · 完播节奏更紧
删去口播或动作中的气口与停顿直接硬切，加快短视频叙事节奏、提升信息密度并留住观众注意力。
- 执行：口播视频剪辑规范采用紧凑 jump cut 去掉所有停顿气口，配合关键句 punch-in zoom 推近强调。

### 主镜头与空镜/素材画面 (A-roll / B-roll) — `a-roll-b-roll` · `visual-style` · 信息密而不枯燥
A-roll 是人物口播主线，B-roll 是穿插覆盖的演示、特写或场景画面，合理交替可极大提升观看留存。
- 执行：按每 5-8 秒切换一次的节奏为口播 A-roll 配上对应的产品操作与数据图表 B-roll 清单。

### 明暗对照法 (Chiaroscuro) — `chiaroscuro` · `visual-style` · 12:1 戏剧明暗比
源自文艺复兴油画与黑色电影的强烈高反差明暗布光，用深邃阴影衬托极亮主体，瞬间赋予画面戏剧张力与电影史诗感。
- 执行：人物特写采用 chiaroscuro 明暗对照布光：一侧脸颊被暖光精准照亮，另一侧没入深邃阴影，充满戏剧张力。

### 伦勃朗布光 (Rembrandt lighting) — `rembrandt-lighting` · `visual-style` · 雕塑感人像经典光
经典人像布光法：45 度高侧主光在人物暗侧脸颊下方投射出一个标志性的倒三角亮区，兼具立体雕塑感与自然情绪。
- 执行：人像生成与 3D 角色展示采用 Rembrandt lighting，在暗侧脸颊保留自然柔和的三角光斑，突出面部立体轮廓。

### 轮廓光 / 边缘勾边光 (Rim lighting) — `rim-lighting` · `visual-style` · 发丝与倒角勾边
从主体斜后方打出一道窄光勾勒人物发丝、肩线或产品边缘，瞬间将主体从深色背景中利落剥离出来。
- 执行：暗黑背景的产品渲染图加上一道柔和的冷色 rim lighting，清晰勾勒机身金属倒角边缘，让主体立刻跳出背景。

### 有理布光与实景光源 (Motivated / practical lighting) — `motivated-practical-lighting` · `visual-style` · 消除悬浮棚拍假亮
画面中的每一束光都来自镜头内可见或合理的真实光源（台灯、霓虹牌、窗光），彻底消除生硬虚假的「棚拍悬浮光」。
- 执行：室内夜景采用 motivated practical lighting：仅以桌角暖黄台灯和窗外冷蓝霓虹作为主光源，真实自然不假亮。

### 黄金时刻与蓝调时刻 (Golden hour / blue hour) — `golden-hour-blue-hour` · `visual-style` · 日落前后魔法光线
日出后/日落前 1 小时低角度暖金柔光（Golden hour），以及日落后天空呈深邃靛蓝配城市暖灯的冷暖撞色时刻（Blue hour）。
- 执行：户外建筑和旅行大片优先选用 golden hour 低角度暖金侧逆光，或 blue hour 靛蓝暮色配温暖室内灯光。

### 滑动变焦 / 希区柯克式眩晕镜头 (Dolly zoom (Vertigo shot)) — `dolly-zoom-vertigo-shot` · `visual-style` · 推轨+反向变焦
摄影机一边向前推（或后拉）一边反向变焦，前景主体大小不变但背景急剧拉伸压缩，制造震撼的心理眩晕与压迫感。
- 执行：在主角意识到真相的瞬间使用缓慢 dolly zoom（Vertigo shot）：人物居中大小不变，身后走廊急剧向远方拉伸。

### 移焦 / 焦点切换 (Rack focus) — `rack-focus` · `visual-style` · 单镜头内转移重心
在同一个连续镜头内，把清晰焦点从前景物体平滑转移到背景人物（或反之），不用剪辑即可精准引导观众视线与叙事重点。
- 执行：用 rack focus 衔接前景桌面手机通知与背景人物微表情，镜头不动却自然完成视觉重心转移。

### 分焦镜构图 (Split diopter) — `split-diopter` · `visual-style` · 半片近摄双锐平面
使用半片近摄滤镜让极近的前景特写与极远的背景人物同时保持绝对锐利对焦，极具惊悚片与大师级视觉张力。
- 执行：悬疑对峙镜头采用 split diopter 构图：画面左侧前景手枪与右侧远处推门而入的人物同时清晰锐利对焦。

### 荷兰角 / 倾斜构图 (Dutch angle) — `dutch-angle` · `visual-style` · 传递危机与紧迫感
刻意将相机沿水平轴倾斜一定角度，打破地平线稳定感，强烈传递不安、混乱、癫狂或动感张力。
- 执行：危机爆发和追逐片段切入轻微 15 度 Dutch angle 倾斜构图，直观传达失衡与紧迫感。

### 甩镜与急推变焦 (Whip pan / crash zoom) — `whip-pan-crash-zoom` · `visual-style` · 加速剪辑转场节奏
高速横摇带出动态模糊的转场（Whip pan），或瞬间猛推至人物惊愕特写（Crash zoom），极大幅度提速短视频与喜剧节奏。
- 执行：两个场景间用高速 whip pan 动态模糊衔接，在反转笑点瞬间配一个干脆的 crash zoom 急推面部特写。

### 变形宽银幕镜头质感 (Anamorphic lens) — `anamorphic-lens` · `visual-style` · 电影级宽银幕光学
2.39:1 超宽画幅、标志性水平蓝色拉丝眩光与椭圆形焦外光斑，一键赋予 AI 视频和图片顶级好莱坞电影感。
- 执行：商业宣传片与 AI 视频生成指定 anamorphic lens 质感：宽银幕构图、克制的水平眩光与柔和椭圆散景。

### 移轴微缩效果 (Tilt-shift) — `tilt-shift` · `visual-style` · 真实街景玩具化
通过极窄焦平面让真实城市、建筑或风景看起来像精致的微缩玩具模型，非常适合俯拍航拍与创意转场。
- 执行：俯拍城市车流时加入 tilt-shift 移轴浅景深效果，把真实街景拍出精致的微缩沙盘模型质感。

### 视觉引导线 (Leading lines) — `leading-lines` · `visual-style` · 透视线牵引目光
借助道路、走廊、栏杆或光影线条自然把观众目光从画面边缘一路牵引向核心主体，强化构图秩序与纵深。
- 执行：构图时善用走廊透视和地面光带作为 leading lines，把观众视线直接汇聚到画面黄金分割点上的主体。

### 三分法构图 (Rule of thirds) — `rule-of-thirds` · `visual-style` · 黄金交点非居中
用井字格将画面横竖三等分，把视觉主体和地平线放在交叉点或三分线上而非呆板正中，让画面自然舒展有呼吸感。
- 执行：人物半身像按 rule of thirds 放置在右侧三分线，左侧留出柔和虚化环境空间用于叠加文字排版。

### 框中框构图 (Frame within a frame) — `frame-within-a-frame` · `visual-style` · 双层画框纵深感
利用门框、窗户、拱门或前景剪影在画面内再套一层自然画框，瞬间增强层次纵深与窥视叙事感。
- 执行：透过前景虚化的咖啡馆木质窗框拍摄室内主角，用 frame within a frame 构图拉出强烈空间层次。

### 变速曲线 / 抽帧快慢切 (Speed ramp) — `speed-ramp` · `visual-style` · 高燃节奏杀手锏
在单镜头内平滑衔接极速快进与瞬间慢动作（如快速推进到动作最高点突然放慢），是高燃产品片与短视频节奏杀手锏。
- 执行：剪辑产品演示转场时加入丝滑 speed ramp：镜头快速拉近至关键交互瞬间平滑降至 0.3x 慢放定格细节。

### 负空间 / 刻意留白 (Negative space) — `negative-space` · `visual-style` · 少即是多视觉聚焦
在主体周围保留大面积干净克制的空白区域，不仅让视觉主体极具高级感与呼吸感，也为标题文案留出天然落脚点。
- 执行：海报和产品 Hero 图右侧保留至少 40% 干净 negative space，让产品本身成为绝对焦点且方便排版文字。
