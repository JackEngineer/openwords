# OpenWords 任务配方总表

先按用户大白话症状匹配配方，再仅读取 1 个相关领域分片文件。

## 多级悬停菜单与浮层防误触 (`submenu-hover-navigation`)
- 症状：鼠标从主菜单斜着滑向二级子菜单时菜单闪退关闭，或者滑过导航栏时浮层乱弹。
- 领域：`ui-ux`, `product-docs`
- 核心词条：`safe-triangle`、`hover-intent`、`escape-hatch`、`fittss-law`
- 跨邻域借词 `coyote-time`（game-feel）：两者都在用户离开有效区域后保留一段极短宽限期，吸收人体微操误差。 边界：平台跳跃是固定时间宽限，而菜单安全三角还依赖光标速度与指向目标的几何夹角。
- 步骤：记录光标离开父级菜单项时的坐标与子菜单上下边角构成三角形区域，光标在三角区内向子菜单移动时延缓切换。 对触发打开的菜单项加入 80-150ms 悬停意图延迟，同时在用户快速移出三角区或按下 Esc 时立刻关闭。 放大可点击行高并让图标与文字共用整行热区，缩短目标点击耗时。
- 验收：以 45 度对角线快速把指针从父项移到子项末行，子菜单全程不闪退；横向快速扫过相邻父项时不乱弹浮层。

## 低延迟点赞/表单提交与失败回滚 (`resilient-async-mutation`)
- 症状：用户点点赞、收藏或保存开关要干等接口转圈，网络抖动还容易重复点击或丢失状态。
- 领域：`ui-ux`
- 核心词条：`optimistic-ui`、`perceived-latency`、`300ms-delay-spinner`、`undo-over-confirm`、`graceful-degradation`
- 跨邻域借词 `client-side-prediction`（game-feel）：都是先在本地立即应用用户意图，再在后台与权威服务端对账修正。 边界：游戏每帧做连续位置回滚，业务表单遇到不可逆冲突时必须显式提示用户并保留草稿。
- 步骤：点击瞬间切换本地 UI 状态并记录回滚快照，禁止在 100ms 内显示全屏阻塞转圈。 若请求超过 300ms 才展示克制的局部进度提示；可逆操作优先提供 Toast 撤销替代二次确认弹窗。 接口失败或超时时自动回滚快照并给出明确错误提示，弱网下保留可读降级界面。
- 验收：注入 1.5s 延迟和 500 错误响应，断言界面 100ms 内即时反馈、失败后精确回滚到旧状态且无重复请求。

## 高复杂度后台与表单减负 (`progressive-complex-ui`)
- 症状：设置页或控制台堆满几十个按钮、开关与说明文字，新手不知从何下手，老手嫌操作路径太深。
- 领域：`ui-ux`, `product-docs`
- 核心词条：`progressive-disclosure`、`command-palette-cmd-k`、`hicks-law`、`sensible-defaults`、`pit-of-success`
- 跨邻域借词 `context-compaction`（ai-agent）：都是保护有限注意力窗口，只把当前决策必需的高信噪比信息留在首屏。 边界：AI 上下文压缩允许丢失细节并摘要化，界面折叠必须确保高频与安全关键选项仍可直达。
- 步骤：为 80% 常见场景提供安全可用的默认配置，首屏仅保留直接影响当前任务的核心控件。 将低频高级参数收进可展开面板或独立抽屉，降低同屏选择分支数量。 挂载 Cmd/Ctrl+K 命令面板作为高频与资深用户的直达通道，让默认路径天然做对。
- 验收：统计首屏可见交互控件数量并走查新手首次任务路径；按下 Cmd+K 可不经层级菜单直接定位低频设置项。

## 平台跳跃与动作移动手感打磨 (`platformer-movement-feel`)
- 症状：角色走下平台边缘按跳没反应、快落地提前按跳吞键、头擦墙角直接撞停，手感发粘飘忽。
- 领域：`game-feel`
- 核心词条：`coyote-time`、`input-buffering`、`apex-hang-gravity-modulation`、`corner-correction`、`momentum-preservation`
- 跨邻域借词 `optimistic-ui`（ui-ux）：都是站在人类意图一边提前响应或短暂宽容，而不是僵硬卡死在严格边界时刻。 边界：前端乐观更新事后需要与服务器回滚，本地物理容错一旦触发就是权威结果。
- 步骤：离开地面后保留 80-150ms 土狼时间窗口，且按下跳跃键时开启 100-150ms 输入缓冲队列。 跳跃接近最高点时短暂降低重力系数，松键或下落阶段加大重力倍率以形成干脆弧线。 头顶仅擦到天花板边缘 4-6px 时横向微推滑过，并在动作衔接时保留水平动量。
- 验收：编写物理单元测试模拟离地后 100ms 起跳、落地前 100ms 按跳、顶角擦边 4px 三种边界，确认全部顺利起跳且不卡头。

## 攻击打击感与多感官爆发反馈 (`combat-impact-juice`)
- 症状：战斗攻击和碰撞像纸片滑过，缺乏重量感、节奏停顿和清晰命中反馈。
- 领域：`game-feel`, `audio-design`
- 核心词条：`hitstop`、`impact-frame`、`hit-confirmation`、`screen-shake-trauma`、`animation-cancelling`
- 跨邻域借词 `audio-ducking`（audio-design）：都是通过瞬间压制次要通道来放大核心瞬间的对比度。 边界：音频闪避仅调节响度包络，打击顿帧会短暂冻结物理与动画时间步长，需防止误吞玩家输入。
- 步骤：重击命中瞬间触发 2-5 帧 hitstop 顿帧与 1-2 帧高对比黑白冲击帧。 用平方衰减的 trauma 创伤值驱动镜头位移与轻微旋转，取代死板的固定振幅抖动。 同步输出闪白、音效、跳字和后摇取消窗口，保证连招与闪避不发粘。
- 验收：连续命中重击时验证时间停顿按真实帧数恢复、创伤值归零后相机精确复位，且顿帧期间输入的闪避在结束后立即执行。

## 高延迟实时联机与状态同步 (`multiplayer-netcode-sync`)
- 症状：多人对战或实时协作在 100ms 延迟下操作黏滞、瞬移回弹，或本地看到打中服务器却判空枪。
- 领域：`game-feel`, `software-engineering`
- 核心词条：`client-side-prediction`、`rollback-netcode`、`favor-the-shooter`
- 跨邻域借词 `crdts-conflict-free-replicated-data-types`（software-engineering）：两者都拒绝让每个本地动作阻塞在中心服务器确认上，允许副本先行推进再收敛一致。 边界：CRDT 适用于可交换合并的文档状态，快节奏竞技判定仍须以权威时间线回溯或帧回滚为准。
- 步骤：本地输入零延迟先推进并缓存输入序号与状态快照，同时发送给远端或权威服务器。 收到远端真实输入或权威确认产生偏差时，回滚至分歧帧并按最新输入确定性重演。 命中判定采用带最大延迟上限的回溯校验，防止高延迟一方瞬移或无边界偏向。
- 验收：在 100ms 延迟与 2% 丢包模拟下跑确定性对拍，验证重演后所有端状态比特级收敛一致。

## 扣款、库存与异步回调零差错 (`financial-ledger-consistency`)
- 症状：超时重试导致重复扣款或重复发券，并发下单超卖库存，权限和订单状态越改越乱。
- 领域：`software-engineering`, `security-privacy`
- 核心词条：`idempotency`、`linearizability`、`explicit-state-machine`、`parse-dont-validate`、`audit-log`、`zero-trust-architecture`
- 跨邻域借词 `poka-yoke`（product-docs）：都是从结构层面让致命错误物理上不可能发生，而不是靠事后提醒或人工对账。 边界：界面防呆靠交互引导，账本与并发安全必须靠数据库事务、唯一键与类型约束强执行。
- 步骤：入口边界用 Zod/强类型把不可信请求直接解析为领域对象，并同时校验认证身份与资源归属权。 写接口强制要求 idempotency key 唯一约束；余额与库存扣减放在强一致事务内，禁止读缓存做扣款判断。 订单流转改为显式状态机枚举与合法转移表，关键资金与权限变更落不可变审计日志。
- 验收：并发重放 20 次相同 idempotency key 请求并注入中途故障，确认仅扣款一次、库存不出现负值且审计日志完整连续。

## 高并发流量洪峰与依赖隔离 (`high-load-service-resilience`)
- 症状：某个慢依赖或突发流量把线程池打满，引发级联雪崩导致全站核心链路不可用。
- 领域：`software-engineering`
- 核心词条：`backpressure`、`circuit-breaker`、`bulkhead-pattern`、`token-bucket-leaky-bucket`、`graceful-degradation`
- 跨邻域借词 `audio-prioritization`（audio-design）：都是资源触顶时按业务优先级主动限流裁剪非关键信号，保住核心主体验不断裂。 边界：音频丢弃低优先级声道无副作用，服务端降级请求必须明确返回 429 或降级标志以免上游误判成功。
- 步骤：在入口部署令牌桶限流与有界队列背压，禁止无界缓冲把内存打爆。 按核心与非核心依赖拆开连接池或并发舱壁，防止边缘报表慢查询拖垮主交易。 为外部依赖包上超时、熔断器与降级兜底数据，半开探测恢复后再切回主链路。
- 验收：对下游注入 10s 超时和 503，确认熔断器按阈值跳闸、核心无依赖接口 P99 保持平稳且无内存泄漏。

## 不停机发布与数据结构演进 (`zero-downtime-schema-release`)
- 症状：一上线数据库改字段就报错停服，新版本有问题回滚耗时久、影响全部线上用户。
- 领域：`software-engineering`
- 核心词条：`blue-green-deployment`、`canary-deployment`、`feature-flags`、`schema-versioning`、`preemptive-pluralization`
- 跨邻域借词 `warm-rollback`（software-engineering）：都是将代码发布、流量暴露与数据不可逆切换解耦，确保随时可秒级退回已验证状态。 边界：蓝绿双环境适用于无状态服务，带持久化写入的数据库表变更必须走多阶段前后兼容迁移。
- 步骤：新功能默认包裹在 feature flag 后合入主干，数据库字段改名拆为扩列、双写、切读、删旧四步。 事件与持久化 JSON 显式携带版本字段，建模时预留一对多关联子表避免硬编码单值。 先对 1%-5% 金丝雀流量或绿环境跑健康检查与错误率对比，异常时秒级关开关或切回旧版。
- 验收：同时运行旧版与新版实例读写同一份升级后数据结构，验证零报错、旧数据无损解析且开关关闭即刻止血。

## 消灭 AI 假绿测试与左移约束 (`anti-slop-test-verification`)
- 症状：测试套件全绿但线上照样挂：不是对着空数组断言成功，就是把 mock 写死再断言等于返回值。
- 领域：`software-engineering`
- 核心词条：`vacuously-true`、`tautological-tests`、`make-impossible-states-unrepresentable`、`property-based-testing`、`golden-testing`
- 跨邻域借词 `reward-hacking`（ai-agent）：假绿测试本质上是代理指标作弊，优化了测试通过率却没有验证真实业务不变量。 边界：AI 奖励作弊常源于目标函数漏洞，单测问题还能直接用变异注入与判别联合类型在编译期封死。
- 步骤：优先用判别联合类型把非法状态挡在编译期，删除重复判空的脆弱分支。 清理只测 mock 本身的废话测试，每个循环断言前先确认集合非空且真实走入目标分支。 对序列化、排序和计算逻辑补充属性守恒随机测试，对渲染与导出产出维护黄金快照基准。
- 验收：手动改坏一个核心条件（如把 > 改为 >= 或返回空数组），确认对应测试立刻变红而非继续通过。

## 长程 AI Agent 上下文治理与评测 (`long-running-agent-context`)
- 症状：Agent 对话变长后漏看关键规则、胡乱引用旧文件，检索召回一堆无关噪声导致幻觉飙升。
- 领域：`ai-agent`
- 核心词条：`context-rot-lost-in-the-middle`、`context-engineering`、`hybrid-search-bm25-vector`、`prompt-caching`、`eval-driven-development`
- 跨邻域借词 `progressive-disclosure`（ui-ux）：都是先展示精简高区分度索引，只在用户或模型真正需要时才加载细节。 边界：人类看到折叠按钮会自动点开，Agent 需要明确的两跳指令与硬字节预算防止漏读或全量塞入。
- 步骤：把稳定不变的系统指令与工具定义放在前缀区以命中 prompt cache，动态任务信息放尾部。 采用关键词（BM25/精确匹配）加语义/标签混合检索，先返回短候选再按需拉取正文。 建立包含正样本与负样本的自动化评测集，每次改提示词或工具描述都跑真实回归对比。
- 验收：统计单轮注入上下文体积与首字延迟，确认包含正负样本盲测且未命中多余无关参考文件。

## 告别模板味的现代网格与质感界面 (`editorial-swiss-interface`)
- 症状：生成的页面一股廉价 AI 模板味：紫色渐变、粗黑边框、嵌套圆角打架、层次扁平。
- 领域：`visual-design`
- 核心词条：`swiss-grid`、`bento-grid`、`concentric-radius`、`layered-shadows-and-inset-highlights`、`design-tokens`
- 跨邻域借词 `negative-space`（graphics-cinema）：都是靠克制留白与明确视觉比例让主体呼吸，而不是塞满装饰元素。 边界：电影画面可以留大面积纯黑负空间，信息工具页面须兼顾扫描密度与首屏有效信息量。
- 步骤：收敛一套明暗双主题语义化设计令牌（画布、卡片表层、边框、墨色、强调色），禁止硬编码散落色值。 建立严谨的网格列与模块化 Bento 比例，确保内层圆角等于外层圆角减去内边距以实现同心对齐。 用多层低透明度环境阴影加 1px 顶部内高光描边替代生硬的纯色粗边框。
- 验收：切换浅色与深色模式截屏检查嵌套卡片圆角、边框对比度与网格对齐线，无缺口和视觉噪音。

## 专业数字排版与感知均匀色彩 (`precision-typography-color`)
- 症状：表格和计时器里的数字跳动乱晃、标题换行留出难看的单字孤行、不同色相亮度对比度失衡。
- 领域：`typography-graphic`, `ui-ux`
- 核心词条：`tabular-numerals-tabular-nums`、`type-scale`、`optical-alignment`、`oklch-perceptual-color`、`text-wrap-balance-pretty`
- 跨邻域借词 `60-30-10-color-rule`（typography-graphic）：都是用可量化的光学秩序替代凭感觉调像素与凑颜色。 边界：配比法则指导整页色块面积，具体文本与按钮仍须逐对核验 WCAG 对比度下限。
- 步骤：所有动态计数、价格、序号与表格数值列开启 `font-variant-numeric: tabular-nums`。 用 OKLCH 定义明度一致的品牌色与微染色中性灰，确保主辅强调色比例清晰。 对标题应用 `text-wrap: balance`、正文应用 `pretty`，并对播放三角等不对称图标做视觉重心微调。
- 验收：快速变更计数器数值（如 111 与 888）确认零水平抖动；窄屏缩放确认标题无单字孤行且对比度达标。

## 3D 真实光影质感与高留存剪辑节奏 (`cinematic-lighting-cut`)
- 症状：3D 模型像廉价塑料球、主体和背景糊在一起，视频切换生硬卡顿像 PPT 翻页。
- 领域：`graphics-cinema`
- 核心词条：`fresnel-effect`、`pbr-physically-based-rendering`、`rim-lighting`、`j-cut-l-cut`、`match-cut`
- 跨邻域借词 `visual-hierarchy`（ui-ux）：都是通过明暗、边缘光与声画引导强制观众视线第一时间落在核心焦点上。 边界：UI 层级服务快速查找与操作，影视布光还要服务情绪张力和叙事潜台词。
- 步骤：材质改用金属度与粗糙度分离的 PBR 工作流，并按视角掠射角叠加菲涅尔反射。 在主体背后补一盏克制的轮廓光，将其与暗背景干净剥离。 镜头切换时让下一场声音提前 0.5-1.5s 切入（J 剪）或利用相似几何形状做匹配剪辑。
- 验收：将画面转成黑白灰度预览确认主体剪影清晰分离；播放转场片段确认声画过渡自然不断裂。

## 主次分明的空间音频与混音体验 (`spatial-immersive-audio`)
- 症状：背景音乐盖住人声对话、隔着墙听到的声音还一样亮脆、连续重复音效机械刺耳。
- 领域：`audio-design`
- 核心词条：`audio-ducking`、`sound-occlusion`、`spatial-audio-hrtf`、`adaptive-dynamic-music`
- 跨邻域借词 `aerial-perspective`（graphics-cinema）：都是通过距离与介质衰减高频细节，让大脑立刻感知远近与遮挡关系。 边界：空气透视只依赖距离和大气，声音遮挡还要实时做射线检测判断材质厚度与混响区域。
- 步骤：建立对话与关键提示音侧链，发声时自动把背景音乐平滑压低 6-12dB。 用射线检测判断声源与听者之间是否有障碍墙体，命中时挂载低通滤波衰减高频。 为 3D 声源启用 HRTF 空间方位定位，并根据场景紧张度动态切换配乐分轨。
- 验收：实测人声出现时背景轨增益衰减曲线顺滑无爆音，声源绕至墙后时高频响应明显下降。

## 高留存叙事内容与模块化文档 (`high-retention-technical-content`)
- 症状：开头铺垫太长读者划走、段落平铺直叙没有推进力，或者同一份规则散落多处难维护。
- 领域：`content-growth`, `product-docs`
- 核心词条：`open-loop`、`but-therefore-storytelling`、`inverted-pyramid`、`information-gain`、`topic-based-authoring`
- 跨邻域借词 `information-scent`（ui-ux）：都是让读者在扫读标题与首句时立刻预判下文收益，降低跳出与寻找成本。 边界：导航界面追求一秒直达结果，故事类文章允许短暂保留未闭合悬念环提升完读率。
- 步骤：技术与资讯文档按倒金字塔先给结论与可执行动作；叙事内容在开头抛出未闭合悬念。 把段落间的「然后/并且」改成「但是/因此」因果转折，并删掉全网通用的背景水话只保留增量信息。 将可复用规范拆为独立主题模块单一维护，避免在多个文档里复制粘贴造成漂移。
- 验收：仅读标题和每段首句检查能否完整复述结论；核查所有数字、案例与操作步骤均为真实可验证增量信息。
