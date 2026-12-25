# 建筑空间与工业设计 CMF (Architecture & Industrial CMF)

> 用阳极氧化铝、CNC 倒角、长虹玻璃、悬挑与亲生物设计精准控制工业与空间质感。 共 22 词。

返回索引：[llms.txt](../llms.txt) · JSON：[cmf-architecture.json](../api/domains/cmf-architecture.json)
### 阳极氧化铝 (Anodized aluminum) — `anodized-aluminum` · `visual-style` · 膜厚：10–25μm 阳极
通过电化学在铝表面形成致密氧化膜，呈现苹果工业风特有的冷冽细腻哑光金属质感与高耐磨色泽。
- 执行：将产品外壳材质锁定为 bead-blasted anodized aluminum（喷砂阳极氧化铝），呈现细腻冷冽的银灰哑光金属反射，杜绝廉价塑料感。

### 拉丝各向异性金属 (Anisotropic brushed metal) — `anisotropic-brushed-metal` · `visual-style` · 光学：角度流动高光
表面带有方向性微米级细密拉丝纹理，高光会随观察角度和光源方向呈扇形流动，是精密仪器与高端音频设备的标志性质感。
- 执行：旋钮顶面采用 anisotropic brushed steel（拉丝各向异性精钢），在左上主光下呈现细腻流动的放射状金属高光。

### CNC 倒角高光 (CNC chamfer) — `cnc-chamfer` · `pattern` · 倒角：锋利收边高光
用 CNC 精密铣削在金属边缘切出 45° 微斜边，精准捕捉环境光形成一条锋利克制的亮线，瞬间拉高工业产品的精密质感。
- 执行：机身边缘加上 0.5mm 亮面 CNC chamfer 倒角，捕捉一缕锋利的边缘轮廓高光，与大面积哑光机身形成材质反差。

### 圆角过渡（倒圆） (Fillet) — `fillet` · `pattern` · 曲率：平滑漫射过渡
工业设计与 CAD 中在两个相交面之间创建的平滑弧面过渡，既分散结构应力，又带来温润贴合手掌的握持触感。
- 执行：产品外壳转角改用大曲率连续 fillet 圆角过渡，消除锋利割手感，同时在边缘形成柔和渐变的漫反射高光。

### 喷砂微哑表面 (Bead-blasted matte) — `bead-blasted-matte` · `visual-style` · 光泽：低反光均匀雾面
通过高速微细玻璃珠/氧化铝喷砂处理形成的均匀细颗粒哑光面，触感干爽柔和、漫反射均匀且不刺眼。
- 执行：金属背板采用细腻的 bead-blasted matte 喷砂微哑工艺，光线柔和散射，杜绝生硬的镜面杂乱反光。

### PVD 真空镀膜 (PVD coating) — `pvd-coating` · `visual-style` · 特性：深色高硬镀层
物理气相沉积镀膜工艺，在金属表面镀出极薄、高硬度、高耐磨的镜面金属色泽（如深空黑、烟熏钛、香槟金），常用于高端腕表与旗舰手机中框。
- 执行：中框采用 smoked titanium PVD coating（烟熏钛金真空镀膜），在暗调布光下呈现深邃克制的镜面金属光泽。

### 长虹玻璃（竖纹压花玻璃） (Fluted glass) — `fluted-glass` · `visual-style` · 光学：竖向拉丝光带
表面带有规律竖向柱面棱纹的半透明玻璃，能将背后光影与轮廓折射成极具秩序感的柔和竖向抽象光斑，广泛用于现代建筑隔断与高质感 UI 动效。
- 执行：背景隔断采用 fluted glass 长虹玻璃，让后方的暖色灯影透过竖向棱纹折射出克制柔和的朦胧光带。

### 陶瓷釉面质感 (Ceramic / Celadon glaze) — `ceramic-celadon-glaze` · `visual-style` · 质感：玉质柔润半光泽
温润如玉、高光边缘柔和过渡的浅色釉面材质（如青瓷釉），兼具温润手工艺温度与极简高级感。
- 执行：产品外壳采用 celadon ceramic glaze 青瓷釉面质感，表面呈微温润半光泽，在漫射天光下展现柔和的次表面层次。

### 液态金属质感 (Liquid metal finish) — `liquid-metal-finish` · `visual-style` · 反射：超高镜面流光
如同流动水银般的超高反射率曲面金属质感，能将环境光影丝滑扭曲包裹在有机流线形态上。
- 执行：主视觉雕塑采用 liquid metal finish 液态金属材质，流畅曲面精准映射深空黑与冷白软箱光带，营造极简未来感。

### 亲肤微磨砂涂层 (Soft-touch matte coating) — `soft-touch-matte-coating` · `visual-style` · 光泽：超哑柔肤涂层
哑光细腻、温润阻尼且不易留指纹的软触感高分子表面涂层，常用于高端耳机、相机手柄与桌面硬件。
- 执行：握持区改用深炭灰 soft-touch matte coating 亲肤微磨砂涂层，与金属按键形成温润与冰冷的触觉对撞。

### 建筑体块组合 (Architectural massing) — `architectural-massing` · `pattern` · 层级：先体块后立面
建筑设计的顶层骨架：在细化门窗装饰之前，先定义整体三维几何体块的体量、比例、穿插与虚实关系，决定建筑远观的雕塑感与气场。
- 执行：先聚焦 architectural massing 建筑体块组合：用三个错落穿插的极简几何体块构成主体轮廓，靠体量比例而非立面装饰出彩。

### 悬挑结构 (Cantilever) — `cantilever` · `pattern` · 结构：凌空悬挑灰空间
一端固定、另一端完全无柱凌空伸出的建筑结构形态，制造违背重力直觉的轻盈悬浮体块张力与戏剧化灰空间。
- 执行：现代极简住宅采用大胆的清水混凝土 cantilever 悬挑结构，二层体块凌空探出水面 6 米，强化轻盈与重量并存的视觉张力。

### 亲生物设计 (Biophilic design) — `biophilic-design` · `pattern` · 体验：自然共鸣舒适感
将自然采光、通风、原木石材、水景与原生绿植有机融入建筑与室内空间，从底层空间关系而非表面贴绿来提升人的专注力与身心舒适度。
- 执行：按 biophilic design 原则设计办公中庭：引入顶部自然漫射天光、贯穿室内外的原生绿植庭院与温润原木材质。

### 门窗立面布局 (Fenestration) — `fenestration` · `pattern` · 节奏：窄框错落框景
建筑外立面上窗户、幕墙与开口的尺寸、比例、节奏与排列设计，直接决定立面韵律感、采光品质与能耗表现。
- 执行：优化建筑外立面的 fenestration 门窗布局：采用极窄铝合金框与非对称错落开窗节奏，既框住远山景致又保持立面克制。

### 高侧窗采光带 (Clerestory) — `clerestory` · `pattern` · 光学：均匀天光洗墙
设在墙体高处近天花板位置的连续窄长窗带，能在保护私密性与完整展墙的前提下，把柔和均匀的自然天光引入室内深处。
- 执行：美术馆展厅顶部沿墙设置连续 clerestory 高侧窗，让柔和自然天光顺着清水混凝土墙面倾泻而下，零眩光干扰。

### 空间过渡门槛 (Spatial threshold) — `spatial-threshold` · `pattern` · 节奏：抑扬空间序列
两个不同性质空间（如喧嚣街道与静谧室内、公区与私区）之间的过渡缓冲带，通过压低挑高、光影明暗转换与材质变化制造仪式感。
- 执行：入口处设计一段压低挑高、光线微暗的 spatial threshold 过渡廊道，穿出后豁然开朗进入挑高天光大厅，强化空间情绪节奏。

### 材质真实性（清水混凝土） (Material honesty (Exposed concrete)) — `material-honesty-exposed-concrete` · `visual-style` · 理念：坦诚展露结构
不靠虚假贴皮和多余装饰掩盖结构，直接坦诚展露混凝土、原木、红砖或钢材的原生肌理与建造痕迹（如安藤忠雄清水混凝土）。
- 执行：室内空间遵循 material honesty 原则：保留原生清水混凝土模板印迹与天然橡木纹理，拒绝任何仿石材贴皮与冗余装饰线。

### 参数化设计 (Parametric design) — `parametric-design` · `pattern` · 逻辑：日照参数化响应
用数学算法与可变参数驱动建筑表皮或工业造型的生成，创造出传统手绘难以实现的流畅有机双曲面与梯度渐变镂空结构。
- 执行：展馆屋顶采用 parametric design 参数化铝板表皮，孔洞密度随日照角度平滑渐变，兼具遮阳功能与雕塑韵律。

### 人体尺度感 (Human scale) — `human-scale` · `pattern` · 锚点：真实比例参照物
建筑、家具或画面空间与真实人体身高、视平线和伸手距离之间的舒适比例关系；加入恰当人体参照物可瞬间让宏大空间显得真实可感。
- 执行：渲染图严格把控 human scale 人体尺度感：压低镜头至 1.6m 人眼视平线，并在中景加入一两个自然行走的人物剪影确立空间体量。

### 极简侘寂美学 (Wabi-sabi minimalism) — `wabi-sabi-minimalism` · `visual-style` · 基调：低饱和温润留白
源于日本美学：克制留白、低饱和大地色系、拥抱微瑕与自然老化痕迹（粗陶、亚麻、微水泥、风化原木），营造宁静松弛的高级感。
- 执行：整体室内与视觉采用 wabi-sabi minimalism 极简侘寂风：暖灰微水泥墙面配粗陶摆件与自然亚麻织物，大面积留白配斜射午后柔光。

### 博朗功能主义工业风 (Braun / Dieter Rams functionalism) — `braun-dieter-rams-functionalism` · `visual-style` · 原则：少即是多克制美
工业设计大师迪特·拉姆斯「少即是多」美学：浅灰哑光机身、精密刻度盘、整齐穿孔扬声器网格，配唯一一颗高饱和橙/红/绿功能点缀键。
- 执行：这款桌面音频控制台界面遵循 Braun / Dieter Rams functionalism 风格：暖灰磨砂底、精密等宽刻度与唯一一颗醒目橙色物理按键。

### 格栅光影 (Louver / Lattice shadow) — `louver-lattice-shadow` · `visual-style` · 节奏：午后斜阳条纹影
阳光穿过规律排列的竖向木格栅或百叶后，在地面和墙面上切割出极富建筑节奏感与时间流动感的明暗条纹。
- 执行：画面右侧引入午后斜阳穿过木质格栅形成的 louver shadow 格栅光影，在素净墙面上投射出利落有节奏的明暗条纹。
