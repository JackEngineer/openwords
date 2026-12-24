# 前端与视觉设计 (Frontend & Visual Design)

> 告别模板味，精准召唤版式网格、材质肌理与克制动效。 共 39 词。

返回索引：[llms.txt](../llms.txt) · JSON：[visual-design.json](../api/domains/visual-design.json)
### 九宫格缩放 (Nine-patch) — `nine-patch` · `mechanism`
将图片切分为 9 宫格，拉伸自适应尺寸时四角保持原样不变形，仅拉伸四边与中心，适合聊天气泡和游戏 UI 框。
- 执行：用 nine-patch（CSS border-image）方式切分这个复古像素按钮背景，保证任意宽度下圆角和边框不拉伸变形。

### 极客精装 / 视觉打磨 (Rice the design) — `rice-the-design` · `visual-style` · 1px 细线质感
源自 Linux 桌面美化圈，指把终端、仪表盘或工具界面打磨出极致的色彩、字体、间距与质感，彻底告别毛坯感。
- 执行：帮我 rice the design：优化配色对比、等宽字体排版、微边框与状态栏细节，让这个 CLI/仪表盘显得极度精致。

### 遮罩文字显现 (Masked text reveal) — `masked-text-reveal` · `visual-style` · transform + clip
通过 overflow:hidden 裁切容器让文字从底线平滑上浮显露，是高级官网首屏最常用的丝滑入场动效。
- 执行：首屏主标题用 masked text reveal 动效入场，每行文字从裁切线下方配合缓动曲线依次滑出。

### 交错入场动效 (Staggered entrance) — `staggered-entrance` · `visual-style` · 间隔 45ms
让列表项或卡片按 40-80ms 极短间隔依次显现，而不是整块同时蹦出，瞬间提升界面节奏感与高级感。
- 执行：功能卡片网格加上 staggered entrance，每个卡片间隔 60ms 依次淡入上移 12px。

### 毛玻璃拟态 (Glassmorphism) — `glassmorphism` · `visual-style`
半透明背景叠加 backdrop-filter 模糊、极细高光描边与柔和阴影，营造通透悬浮的层次质感。
- 执行：顶部悬浮导航栏采用克制的 glassmorphism 风格：半透明背景、12px 背景模糊和 1px 半透明高光边框。

### 色差 / 色散效果 (Chromatic aberration) — `chromatic-aberration` · `visual-style` · 边缘 2px 微色散
在文字或图像边缘制造细微的红蓝通道偏移分离，带来复古镜头、赛博朋克或强烈冲击感。
- 执行：在悬停或故障转场瞬间给大标题叠加轻微 chromatic aberration 红蓝边缘色散效果。

### 各向异性模糊 (Anisotropic blur) — `anisotropic-blur` · `visual-style` · 方向模糊核
不向四周均匀模糊，而是沿单一轴向（如水平或垂直）定向拉伸模糊，常用于速度感、转场与光晕质感。
- 执行：横向轮播切换瞬间加入轻微水平方向 anisotropic blur，营造顺滑的高速动势。

### 文字置换扭曲 (Text displacement) — `text-displacement` · `visual-style` · SVG 置换波纹
借助 SVG 滤镜或 Shader 让文字随光标或波动产生弯曲、涟漪或液态扭曲变形。
- 执行：给 Hero 区域的艺术字加上随鼠标距离衰减的 text displacement 涟漪扭曲交互。

### 体积光 / 丁达尔光束 (Volumetric lighting) — `volumetric-lighting` · `visual-style` · 光束景深感
在画面中渲染柔和穿透空气的光束与光晕衰减，赋予 UI 背景或 3D 场景强烈的电影纵深感。
- 执行：在深色首屏背景顶部加入柔和的 volumetric lighting 顶部光束，增强层次感但保持正文高可读性。

### 杂志编辑部排版风格 (Editorial design) — `editorial-design` · `visual-style` · 纸面阅读韵律
借鉴高端纸媒杂志的强留白、大衬线标题、多栏网格与图文反差，彻底摆脱千篇一律的 SaaS 模板味。
- 执行：首页改用 editorial design 风格：大胆的衬线大标题、不对称两栏网格、克制配色与充裕呼吸留白。

### 瑞士国际主义网格 (Swiss grid) — `swiss-grid` · `visual-style`
以严格数学比例网格、无衬线字体、左对齐和清晰结构线著称的经典现代主义平面排版体系。
- 执行：用 Swiss grid 规范重构整个页面布局：严格 12 列网格、1px 细结构分隔线、强对比无衬线字阶。

### 包豪斯几何风格 (Bauhaus) — `bauhaus` · `visual-style` · 红黄蓝极简秩序
强调形式追随功能，运用圆/方/三角基础几何形与红黄蓝黑原色块构建极简而有力的视觉辨识度。
- 执行：图标和插画区块采用 Bauhaus 视觉语言：纯几何色块、清晰功能分区与克制的红蓝黄点缀色。

### 孔版印刷质感 (Risograph) — `risograph` · `visual-style` · 正片叠底错位 3px
模拟油墨套印微偏移、颗粒网点与高饱和叠印色彩的复古独立出版物视觉风格。
- 执行：专题海报和插画背景做成 risograph 质感：双色专色叠印、细微纸张噪点和轻微套印错位。

### 双色调处理 (Duotone) — `duotone` · `visual-style` · 双色梯度统一视觉
将图片明暗映射到两种精选对比色上，既统一杂乱配图的视觉风格，又极具品牌识别度。
- 执行：所有文章封面图统一应用深靛蓝+暖米白的 duotone 双色调滤镜，让页面视觉高度一致。

### 点刻蚀版画风格 (Stippled etching) — `stippled-etching` · `visual-style` · 网点密度控明暗
通过疏密不同的微小圆点或短线勾勒明暗阴影，呈现复古博物志或手工版画般的精致纹理。
- 执行：为空状态和章节头图生成 stippled etching 点刻版画风格的黑白单色线稿插画。

### 等距视角 / 2.5D 轴测 (Isometric) — `isometric` · `visual-style` · 30° 等角投影
无近大远小透视变形的 30 度斜向立体投影，非常适合展示架构图、产品流程与微缩场景。
- 执行：用 isometric 等距视角画一张系统架构示意图，清晰展示前端、网关、队列与数据库的数据流。

### 异步 React 并发交互模式 (Async React) — `async-react` · `pattern` · INP 保持低延迟
利用 React 并发特性（Transitions、Suspense、useOptimistic）把异步加载与界面响应无缝解耦，防卡顿闪烁。
- 执行：用 Async React 模式（startTransition + Suspense + useOptimistic）重构筛选列表，切换条件不白屏闪烁。

### 便当盒网格布局 (Bento grid) — `bento-grid` · `visual-style` · 高密度优雅特性区
源自日式便当盒与苹果发布会的模块化不对称圆角卡片网格，极适合在首屏高密度又优雅地展示多维产品特性。
- 执行：用 bento grid 布局重构功能特性区：主特性占 2×2 大卡、次特性占 1×1 与 2×1 小卡，保持统一圆角与呼吸间距。

### 弹簧物理动效 (Spring physics) — `spring-physics` · `mechanism` · 弹簧物理动效曲线
用刚度（stiffness）、阻尼（damping）和质量驱动动画，而非固定时长贝塞尔曲线，手感更自然且天然支持中断回弹。
- 对比：避开「生硬固定时长曲线」 → 改为「带阻尼与速度继承自然回稳」
- 执行：把所有弹窗和卡片交互从固定 duration ease-in-out 改成 spring physics（适度阻尼无多余回弹），让交互更有物理手感。

### 动态排版动画 (Kinetic typography) — `kinetic-typography` · `visual-style` · 文字即视觉主角
将文字本身作为视觉主角，通过缩放、位移、遮罩、字重变化与节奏编排制造强烈的现代电影级张力。
- 执行：产品发布页首屏采用 kinetic typography 动态排版，随滚动或节拍依次呈现核心主张关键词。

### 超椭圆平滑圆角 (Squircles / corner smoothing) — `squircles-corner-smoothing` · `visual-style` · 温润硬件级圆角
曲率连续平滑过渡的苹果风圆角（非普通几何圆弧硬接直线），视觉上更圆润温润、极具精致硬件质感。
- 执行：App 图标和核心大卡片采用 squircles 平滑圆角（或 SVG clip-path 模拟 iOS corner smoothing），告别生硬圆角。

### CSS 容器查询 (Container queries) — `container-queries` · `pattern` · 按父容器宽度响应
让组件依据「自身父容器宽度」而非整个浏览器视口宽度自适应排版，真正实现组件放进侧边栏或主栏都完美适配。
- 执行：这个卡片组件改用 CSS container queries（@container）做响应式切换，放进窄侧栏自动竖排、放主栏自动横排。

### 流体响应式字号与间距 (Fluid typography & spacing) — `fluid-typography-and-spacing` · `visual-style` · 移动至 4K 丝滑过渡
利用 CSS clamp() 让字号与留白随屏幕宽度平滑线性缩放，告别断点切换时的突兀跳跃并大幅减少媒体查询代码。
- 执行：主标题和区块间距改用 CSS clamp() 实现 fluid typography & spacing，在移动端到 4K 屏之间平滑过渡。

### 累计布局偏移 (Layout shift (CLS)) — `layout-shift-cls` · `verification` · CLS ≈ 0 稳态体验
图片、字体或异步卡片晚加载导致页面内容突然下跳的糟糕体验；提前预留宽高比与骨架占位即可根治。
- 对比：避开「图片晚加载导致正文突然下跳: 读者正要点击按钮时突然点歪」 → 改为「预留 aspect-ratio 零抖动占位: 布局一次定型守住 Core Web Vitals」
- 执行：排查并消除首页的 layout shift（CLS）：为所有图片声明 aspect-ratio、固定异步区块高度并设置字体 fallback。

### 渐变暗幕 / 保护遮罩 (Scrims / overlays) — `scrims-overlays` · `visual-style` · 花底图白字依然清晰
在背景图与前景白色文字之间垫一层极其柔和的半透明深色渐变遮罩，既保留图片通透感又保证文字 100% 清晰可读。
- 执行：封面图文字下方加一层底部 60% 透明渐变 scrims 遮罩，确保无论图片多亮多花，白色标题都符合 WCAG AA 对比度。

### 共享元素过渡动画 (Shared element transitions) — `shared-element-transitions` · `visual-style` · 消除页面硬切割裂
列表卡片点击进入详情页时，封面图和标题平滑放大飞跃到新位置（如 View Transitions API），维持空间连续性。
- 执行：用 View Transitions API 或 Framer Motion layoutId 实现列表到详情的 shared element transitions，消除硬切割裂感。

### 滚动联动动效 (Scroll-linked animation) — `scroll-linked-animation` · `mechanism` · 可控沉浸滚动叙事
动画进度与页面滚动条位置实时绑定（非滚动触发后自动播放），带来丝滑可控的叙事沉浸体验。
- 执行：用 CSS scroll-timeline 或 Motion useScroll 实现产品展示区的 scroll-linked animation，随滚动平滑展开层级。

### 陈旧数据先显后台静默刷新 (Stale-while-revalidate (SWR)) — `stale-while-revalidate-swr` · `pattern` · 二次进入零白屏
进入页面先毫秒级渲染本地缓存旧数据消除白屏等待，同时后台静默拉取最新数据并无感更新视图。
- 执行：列表和详情接口接入 stale-while-revalidate 缓存策略，二次进入页面零白屏秒开并后台静默同步最新数据。

### 意图预加载 (Prefetch on intent) — `prefetch-on-intent` · `pattern` · 悬停 80ms 预加载
当用户鼠标悬停链接或手指触碰瞬间（点击前 100-300ms）就提前预拉下一页数据与代码，点下去瞬间秒开。
- 执行：给核心导航和列表项加上 prefetch on intent：鼠标悬停超过 80ms 时预拉详情数据，实现点击零延迟切换。

### 设计令牌 (Design tokens) — `design-tokens` · `pattern` · 语义 Token 驱动全站
将颜色、圆角、阴影、间距、字阶抽离为具语义的变量体系（如 --surface-elevated），实现全站风格与暗黑模式一键统一。
- 执行：先建立一套完整的语义化 design tokens（CSS 变量），禁止在组件代码里写死散落的十六进制色值和魔法像素。

### 多层柔和阴影与内高光描边 (Layered shadows & inset highlights) — `layered-shadows-and-inset-highlights` · `visual-style` · 告别脏黑厚重投影
用 2-3 层不同扩散半径的极淡阴影叠加 1px 顶部内高光边框，营造真实物理光照的通透立体层次，拒绝脏黑重阴影。
- 执行：卡片和弹窗改用 layered shadows 叠加 1px 顶部微弱 inset highlight，让深色模式下的界面层次清透立体。

### 数据墨水比 (Data-ink ratio) — `data-ink-ratio` · `principle` · 有效墨水占比最大化
信息图表宗师 Edward Tufte 核心准则：画面里真正用来表达数据的像素/墨水占总墨水的比例越高越好，坚决删掉多余边框、粗网格与装饰底纹。
- 执行：按 data-ink ratio 原则重构这张仪表盘折线图：去掉外边框、厚重背景色和多余水平网格线，把所有视觉权重留给数据趋势与关键标注。

### 图表垃圾 (Chartjunk) — `chartjunk` · `principle` · 零多余装饰干扰读数
数据可视化中一切无助于理解数据甚至误导读数的花哨装饰（如伪 3D 立体柱状图、渐变荧光阴影、密密麻麻的斑马网格与冗余图例）。
- 执行：彻底清理这个 BI 报表里的 chartjunk：禁用 3D 透视和炫彩渐变，改用克制的单色灰阶加 1 个高亮强调色突出异常拐点。

### 小多图矩阵 (Small multiples) — `small-multiples` · `visual-style` · 一眼看穿区域分化
把多组同维度数据放在统一坐标标尺下并排展示成一组迷你图表矩阵，比把 10 条折线挤成一团「意大利面图」清晰十倍。
- 执行：不要把 8 个大区的营收曲线全叠在一张图里，改用 small multiples 小多图矩阵统一 Y 轴刻度并排对比，一眼看穿区域分化。

### 微型火花线 (Sparkline) — `sparkline` · `visual-style` · 48×16px 承载趋势
嵌在文字段落或 KPI 数字卡片旁的极简无坐标轴迷你趋势折线，用极小空间提供丰富的历史走势上下文。
- 执行：在表格每一行的日活数字右侧嵌入一个 48×16px 的 sparkline 微型火花线，不占列宽却能一眼看出近 14 天走势。

### 桑基流向图 (Sankey diagram) — `sankey-diagram` · `visual-style` · 宽度精准映射损耗
用流动线条的宽度精确映射流量、资金、能量或用户漏斗在多节点间的分流与损耗比例，极适合展示转化路径与预算去向。
- 执行：把我们从广告渠道到注册、激活、付费与流失的全链路转化改画成 Sankey diagram 桑基流向图，直观暴露最大流失分叉口。

### 色相偏移（亮暖暗冷） (Hue shifting) — `hue-shifting` · `principle` · 暗部冷偏 10° 更通透
色彩科学秘诀：调制阴影和高光时不单靠加黑加白（会发灰发脏），而是让亮部色相微偏暖黄、暗部色相微偏冷蓝紫，瞬间获得高级通透感。
- 执行：设计这套图标与插画色阶时使用 hue shifting：阴影不要纯叠黑色，而是把色相向冷蓝偏移 10° 同时微提饱和度，让色彩通透有呼吸感。

### 电影青橙分离调色 (Teal and orange grading) — `teal-and-orange-grading` · `visual-style` · 冷暖互补拉满分离度
好莱坞经典互补色调色法：将暗部与阴影偏向冷青蓝（Teal），将肤色与高光偏向暖橙金（Orange），最大化画面立体分离度与电影感。
- 执行：给这组产品夜景大片加上克制的 teal and orange grading 青橙分离调色：暗部环境偏冷青，主体金属高光与人物肤色保持温润暖调。

### 暗黑模式海拔提亮 (Dark mode elevation) — `dark-mode-elevation` · `principle` · 越靠前表面明度越高
深色模式下投影几乎看不见，因此必须靠「层级越高、表面明度越亮」的阶梯灰阶（配合极细 1px 顶部微亮边）来清晰区分浮层、弹窗与卡片前后关系。
- 执行：优化暗黑模式层级：遵循 dark mode elevation 原则，用 #0B0D10 → #14181F → #1E242E 三级明度阶梯加 1px 顶部微光边区分底板、卡片与弹窗。
