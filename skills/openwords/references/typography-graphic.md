# 字体排版与平面设计 (Typography & Graphic Design)

> 掌控字偶距、字阶、等宽数字与 OKLCH 色彩体系，告别粗糙排版。 共 23 词。

返回索引：[llms.txt](../llms.txt) · JSON：[typography-graphic.json](../api/domains/typography-graphic.json)
### 字偶距调整 (Kerning) — `kerning` · `visual-style` · Logo 与大标题精修
针对特定相邻字母组合（如 AV、To）单独微调间距，消除视觉疏密不均，大标题与 Logo 必备工艺。
- 执行：Hero 超大标题和 Logo 启用光学 kerning 并微调紧字距，消除大字号下字母间距松散的廉价感。

### 字距 / 字符间距 (Tracking / letter-spacing) — `tracking-letter-spacing` · `visual-style` · +0.08em / -0.025em
对整段或整行文字均匀增减字符间距：大写眉标需放宽字距显精致，大号展示标题宜略微收紧显紧凑。
- 执行：全大写小号分类标签增加 +0.08em 的 tracking，主标题使用 -0.025em 紧字距提升现代感。

### 行距 / 行高 (Leading / line-height) — `leading-line-height` · `visual-style` · 基线呼吸节奏
相邻两行文字基线之间的垂直距离：正文行高通常 1.5-1.7 保证易读，大标题行高收紧至 1.05-1.2 显凝聚力。
- 执行：规范全站 leading：正文行高 1.65 保证长文呼吸感，大号 H1 标题行高收紧至 1.1。

### 字阶 / 字体比例尺 (Type scale) — `type-scale` · `pattern` · 告别随意 px 字号
按固定数学比率（如 1.25 大三度或 1.333 完四度）定义从注释到主标题的字号阶梯，让层级和谐统一。
- 执行：按 1.25 modular type scale 重构整站字号体系，彻底清理散落各处的随意 px 字号。

### 行宽 / 单行字符数 (Measure / line length) — `measure-line-length` · `principle` · max-w-[65ch]
一段正文每行的最佳阅读宽度（英文约 45-75 字符，中文约 28-40 字），过宽会导致换行迷失视线。
- 执行：限制文章正文容器的 measure 为 max-w-[65ch]，确保大屏下阅读视线轻松不疲劳。

### 等宽数字 (Tabular numerals (tabular-nums)) — `tabular-numerals-tabular-nums` · `mechanism` · 数字列零横向跳动
让 0-9 每个数字占据完全相同宽度，倒计时、股价、表格金额动态跳动时数字不再左右抖动错位。
- 执行：所有价格、KPI 计数器和倒计时组件加上 CSS font-variant-numeric: tabular-nums，防止数值刷新时跳动。

### 光学字号适配 (Optical sizing) — `optical-sizing` · `visual-style` · 按字号自适应笔画
可变字体根据显示字号自动调整笔画粗细与字怀开口：小字号更宽厚易读，大标题更锐利优雅。
- 执行：引入支持 optical sizing 的可变字体并开启 font-optical-sizing: auto，兼顾小字清晰度与大标题精致度。

### 可变字体 (Variable fonts) — `variable-fonts` · `mechanism` · 连续轴调节字重
单个字体文件内连续无级调节字重、字宽与倾斜度，减少网络请求同时支持极细腻的排版层级与交互动效。
- 执行：用单一 variable font 替换多份静态字重文件，并在悬停导航时用微弱字重过渡替代生硬加粗。

### 标题平衡换行与防孤字 (Text wrap balance / pretty) — `text-wrap-balance-pretty` · `visual-style` · 消除单字落单末行
CSS 现代排版属性：balance 让多行标题各行长度尽量匀称，pretty 避免段落最后一行只落单一个孤零零的词。
- 执行：所有标题加上 text-wrap: balance，正文段落加上 text-wrap: pretty，消灭难看的最后一行孤字。

### 寡行与孤行 (Widows and orphans) — `widows-and-orphans` · `principle` · PDF 与长文规范
段落首行孤零零留在页底（孤行）或末行单独落在下一页顶（寡行），是长文与 PDF 排版最常见的瑕疵。
- 执行：在长文打印和 PDF 导出样式中设置 widows: 3; orphans: 3，避免分页处出现难看的单行文字。

### OKLCH 感知均匀色彩空间 (OKLCH perceptual color) — `oklch-perceptual-color` · `visual-style` · 切色相不失对比度
按人眼真实亮度感知设计的现代色彩空间，切换色相时明度与对比度保持严格一致，告别 HSL 黄亮蓝暗的坑。
- 执行：用 OKLCH 色彩空间生成整套品牌色板和语义 Token，确保不同色相的标签和按钮在暗色模式下亮度一致。

### 60-30-10 配色黄金法则 (60-30-10 color rule) — `60-30-10-color-rule` · `principle` · 黄金占比控噪
60% 主背景中性色、30% 辅助表面/文字色、10% 高饱和点缀色用于主操作，让界面克制、聚焦且不杂乱。
- 执行：按 60-30-10 color rule 重构页面配色：60% 暖白底色、30% 深灰层级、仅 10% 品牌主色留给核心 CTA。

### 微染色中性灰 (Tinted neutrals) — `tinted-neutrals` · `visual-style` · 温润统一灰阶
不在界面中使用冰冷死板的纯灰（#888），而是在灰阶中混入极微量品牌色相（暖灰或冷靛灰），瞬间显高级。
- 执行：把纯黑纯灰全部替换成带微量冷蓝倾向的 tinted neutrals 中性色阶，让页面质感更柔和统一。

### 垂直韵律 (Vertical rhythm) — `vertical-rhythm` · `pattern` · 对齐 8pt 垂直基线
所有段落间距、标题上下留白与组件高度都对齐同一基准网格步长（如 8pt），让整页排版具备音乐般的秩序感。
- 执行：按 8pt 基准网格统一全页 vertical rhythm，规范标题与正文、卡片与模块间的垂直间距比例。

### x字高 (X-height) — `x-height` · `visual-style` · x-height 越高小字越清晰
小写字母如 a、e、o、x 的主体高度。同样的字号下，x-height 更大的字体看起来更大、更易读；它解释了为什么标称字号相同，视觉大小却不同。
- 执行：请比较这两款字体的 X-height：同样字号下哪一款小写字母更高，正文阅读应如何调整字号。

### 小型大写字母 (Small caps) — `small-caps` · `visual-style` · font-variant: small-caps
外形像大写、但高度接近小写字母的字母形式。适合标签、缩写和需要强调但不想用全大写那么抢眼的文字。最好使用字体自带的小型大写，而不是把大写字母直接缩小。
- 执行：请把 [标签/缩写] 改成 Small caps：使用字体真正的小型大写，不要简单缩小普通大写字母。

### 字体搭配 (Font pairing) — `font-pairing` · `visual-style` · 气质呼应 × 角色分明
为标题、正文和辅助文字选择能够互相配合的字体。好的搭配通常在风格上有联系，在角色上有对比，避免两款字体过于相似却又互相冲突。
- 执行：请为 [品牌/页面] 做 Font pairing：指定标题字体和正文字体，并说明它们为什么协调、层级如何区分。

### 字重对比 (Weight contrast) — `weight-contrast` · `visual-style` · 跨档字重立清主次
通过粗体与细体、重字重与轻字重之间的差别建立层级。对比足够时，读者不用依赖颜色也能看出主次；对比太弱时，标题和正文会糊成一片。
- 执行：请用 Weight contrast 拉开 [标题] 和正文的层级：指定两者字重，并说明对比是否足够。

### 右缘参差 (Ragged right) — `ragged-right` · `visual-style` · 词距均匀易扫读
文本左对齐、右边缘不强制对齐，因此每行结尾自然参差。它能避免两端对齐造成的过大词间距，但需要控制行尾，避免出现很难看的长短变化。
- 执行：请把这段正文改为 Ragged right：保持左对齐，不要两端对齐，并检查右缘参差是否过于剧烈。

### 合字 / 连字 (Ligature) — `ligature` · `visual-style` · 消除字符碰撞的排印精修
字体设计中把两个或三个挨在一起容易打架的字符（如 `fi`、`fl`、`ff` 或代码字体里的 `=>`、`!==`、`->`）融合成一个优雅连体字形的排印细节；用对标准合字能立刻消除字母碰撞、赋予长文出版级高级感，而在等宽数字、密码或代码教学中则需明确开关策略。
- 执行：请在 CSS 中为我们的 [博客正文/品牌标题/代码块] 精细配置 Ligature（合字）：正文开启 `font-variant-ligatures: common-ligatures contextual`，在代码复制区或密码输入框则显式关闭以避免歧义。

### 视觉过冲 / 视错觉补偿 (Overshoot) — `overshoot` · `principle` · 1%–3% 光学齐平法则
字体与图标设计中的经典视错觉补偿手法：圆形（O、C、播放键外圈）和尖角（A、V、三角形）在数学高度上如果和方形（H、E）完全齐平，人眼会觉得它们“矮了一截”；故意让圆弧或尖角超出基准线 1%–3%（Overshoot），视觉上才真正对齐。
- 执行：这组 [Logo 字母 / 导航栏图标] 虽然数学像素完全对齐了，但圆图标和三角形看着明显比方图标小一圈，请用 Overshoot（视觉过冲）原则给圆形与尖角补上 1.5%–3% 的视觉补偿并给出精确坐标。

### 字怀 / 字符内部留白 (Counter (Typography)) — `counter-typography` · `visual-style` · 字符内白决定小屏易读性
字母或汉字内部被笔画完全封闭或半封闭围出来的负空间（如 `o`、`p`、`e`、`a`、`日`、`口` 里面的留白）；字怀开阔（Open counters）的字体在手机小屏、远距离路牌和暗黑模式下极易辨认、不易糊成黑团，而紧凑字怀则更显复古厚重。
- 执行：这款 [移动端正文/车载中控/数据仪表盘] 字体在 12px 暗黑模式下 `e`、`a`、`8`、`0` 全糊成一团了，请按 Counter (Typography)（字怀）开阔度标准帮我重新选型并对比 3 款高易读性字体。

### 升部与降部 (Ascender & Descender) — `ascender-and-descender` · `visual-style` · 掌控行距防撞与按钮居中
小写字母中向上伸出 x-height 顶线的部分（如 `b, d, f, h, k, l` 的升部）和向下伸出基线以下的部分（如 `g, j, p, q, y` 的降部）；它们的长短直接决定了行距安全底线、按钮文字是否显得“视觉偏上”，以及下划线会不会难看地切断字母尾巴。
- 执行：这个 [按钮文字/紧凑多行标题] 里的 `g`、`y` 降部跟下一行 `h`、`l` 升部撞在一起，而且按钮文字看着偏上，请按 Ascender & Descender（升部与降部）结构调整行高、CSS `text-box-trim` 与下划线避让。
