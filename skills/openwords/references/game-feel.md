# 游戏开发与手感 (Game Feel & Mechanics)

> 消除游戏与强交互产品「能跑但不好玩、手感发粘」的通病。 共 40 词。

返回索引：[llms.txt](../llms.txt) · JSON：[game-feel.json](../api/domains/game-feel.json)
### 土狼时间 (Coyote time) — `coyote-time` · `mechanism`
角色刚走出平台边缘的极短宽限期内（约 80-150ms），按跳跃仍可起跳，消除边缘起跳失败的挫败感。
- 执行：给平台跳跃加上 120ms 的 coyote time，玩家离开边缘瞬间按跳依然能正常起跳。

### 顿帧 / 卡肉 (Hitstop) — `hitstop` · `mechanism`
攻击命中瞬间刻意定格画面 2-5 帧，制造打击「砍进肉里」的重量感与力量反馈。
- 执行：重击命中敌人时加入 4 帧 hitstop 顿帧和轻微屏幕震动，增强打击手感。

### 冲击帧 (Impact frame) — `impact-frame` · `visual-style`
重击或爆发瞬间插入 1-2 帧高对比黑白剪影或反色闪光帧，瞬间拉满视觉张力与爆发力。
- 执行：大招斩击命中瞬间插入 2 帧黑白高对比 impact frame，突出爆发冲击感。

### 输入缓冲 (Input buffering) — `input-buffering` · `mechanism`
在落地前或前摇/后摇结束前提前按键，系统短暂记住指令并在可执行瞬间自动触发，消除手感发粘。
- 执行：为跳跃和闪避加上 150ms 的 input buffering，落地前提前按键也能无缝触发。

### 偏向射击者判定 (Favor the shooter) — `favor-the-shooter` · `mechanism` · RTT 120ms 补偿
联机射击延迟补偿策略：只要开枪者本地屏幕上瞄准命中，服务器即判定命中，减少延迟带来的空枪感。
- 对比：避开「纯服务器时间易空枪」 → 改为「本地命中即回溯判中」
- 执行：多人射击的命中判定采用 favor the shooter 策略并配合回溯校验，减少高延迟空枪。

### 子弹磁吸 (Bullet magnetism) — `bullet-magnetism` · `mechanism`
准星轻微偏离目标时，子弹轨迹在极小角度内自动向敌人微调吸附，提升快节奏或手柄射击爽感。
- 执行：给手柄和快节奏射击模式加入轻微 bullet magnetism，让边缘擦过的子弹更易命中。

### 命中确认反馈 (Hit confirmation) — `hit-confirmation` · `mechanism` · 4 通道 < 30ms
攻击命中瞬间叠加准星变色/扩散、清脆音效、伤害跳字与受击闪白等多感官反馈。
- 对比：避开「仅扣血条难以察觉」 → 改为「声光数字同步确认」
- 执行：补齐 hit confirmation 反馈链：命中时准星变红跳动、触发清脆音效并弹出伤害数字。

### 空中变向 / 空中控制 (Air strafing) — `air-strafing` · `mechanism` · 可微调落点
角色起跳滞空时仍允许微调方向甚至借力加速，提升跑酷与动作游戏的操作上限。
- 对比：避开「起跳后锁死抛物线」 → 改为「空中叠加侧向加速弧」
- 执行：优化跳跃物理，加入平滑的 air strafing 空中控制，避免起跳后轨迹完全锁死。

### 动量保持 (Momentum preservation) — `momentum-preservation` · `mechanism` · 速度保留 ≥ 88%
在跳跃、滑铲、钩索、冲刺等动作切换时保留原有速度惯性，不生硬归零，让连招行云流水。
- 对比：避开「动作切换速度清零」 → 改为「惯性顺滑延续至下段」
- 执行：滑铲接跳跃时做好 momentum preservation，保留滑铲初速度而不是重置水平速度。

### 重心转移 (Weight transfer) — `weight-transfer` · `mechanism` · 重心偏移 18°
加速、刹车、急停或转向时模拟物理重心前倾/后仰/侧倾，消除角色或载具像纸片飘的塑料感。
- 对比：避开「匀速滑行无质量感」 → 改为「启停可见倾角与回弹」
- 执行：给赛车和角色急停加入 weight transfer 物理反馈，刹车时车头下沉、过弯时车身侧倾。

### 漂移容错 (Drift forgiveness) — `drift-forgiveness` · `mechanism` · 弯道容错 ±12°
街机赛车过弯漂移时在底层平滑修正车身角度与抓地力，防打滑失控，兼顾帅气与易上手。
- 对比：避开「稍偏即撞墙失速」 → 改为「吸附最优出弯切线」
- 执行：调整赛车物理并加入 drift forgiveness，过弯角度略大时自动辅助回正而不是直接撞墙。

### 主动布娃娃物理 (Active ragdolls) — `active-ragdolls` · `mechanism` · 动画/物理混合
角色受击或跌倒时，物理引擎模拟的同时骨骼仍会主动发力撑地或保持平衡，比纯软塌塌倒地真实得多。
- 对比：避开「僵硬播放受击动画」 → 改为「关节随受力真实反馈」
- 执行：受击倒地效果改用 active ragdolls，角色被撞飞后会尝试伸手撑地并顺势翻滚起身。

### 系统性交互 / 涌现规则 (Systemic interactions) — `systemic-interactions` · `pattern` · 规则组合 > 10 种
不靠脚本写死剧情，而是给物体赋予火、水、电、风等底层属性，让规则自由组合涌现玩法。
- 执行：用 systemic interactions 设计场景道具：火可点燃木箱、水可导电并灭火，让规则自然组合。

### 剪影辨识度 (Silhouette readability) — `silhouette-readability` · `visual-style` · 150ms 内识别
即使把角色涂成纯黑只看轮廓，玩家依然能一眼分辨敌我、职业与武器类型。
- 执行：优化角色与敌人造型以提高 silhouette readability，混战中仅靠轮廓就能区分近战与远程怪。

### 开放世界 40 秒规则 (The 40 second rule) — `the-40-second-rule` · `principle` · ≤ 40s 一次惊喜
玩家朝任意方向探索时，每隔约 40 秒视野中就应出现新的兴趣点、事件或地标，避免跑图枯燥。
- 执行：按 the 40 second rule 排布地图兴趣点密度，确保玩家跑图不到 40 秒就能看到新目标。

### 视觉引导物 / 地标磁铁 (Visual weenies) — `visual-weenies` · `principle` · 免箭头自然导流
在远处放置醒目地标（高塔、发光巨树、废墟），不画任务箭头也能自然吸引玩家前往探索。
- 执行：在主线终点放置一座发光高塔作为 visual weenie，不用小地图箭头也能自然引导玩家方向。

### 视线规划 (Sightlines) — `sightlines` · `principle` · 3 秒锁定目标
通过建筑与地形刻意控制视野走廊，既防止狙击点通杀全图，又能制造转角遇奇观的构图震撼。
- 执行：重新规划关卡 sightlines，避免出生点被远距离直接架枪，并在转角处留出地标全景视野。

### 叙事内 UI (Diegetic UI) — `diegetic-ui` · `visual-style` · 零悬浮 HUD 遮挡
把血条、弹药、地图等状态融进世界内的真实物体（如背甲光条、枪身屏幕），告别遮挡画面的悬浮贴片。
- 执行：撤掉屏幕四角的 HUD 面板，改用 diegetic UI：把余弹数显示在枪身侧面，血量用背甲光条表示。

### 隐形教程 (Invisible tutorial) — `invisible-tutorial` · `principle` · 0 弹窗教学
不弹烦人的新手引导弹窗，通过安全可控的关卡地形布局让玩家在尝试中自然学会核心操作。
- 执行：删掉开场文字教学弹窗，设计一段 invisible tutorial 关卡，让玩家跳过小沟自然掌握冲刺跳。

### 战利品梯度 (Loot gradient) — `loot-gradient` · `pattern` · 5 阶色标与光柱
掉落物按稀有度分级（白/绿/蓝/紫/橙）并搭配递进光效与音效，持续给玩家变强的阶梯感。
- 执行：为掉落装备设计清晰的 loot gradient，不同稀有度配差异化光柱、音效与属性词条数量。

### 变比率奖励 (Variable ratio rewards) — `variable-ratio-rewards` · `principle` · 随机峰值强化期待
以不可预测的随机概率发放高价值奖励，比固定次数必得更能维持长期探索与刷图动力。
- 执行：宝箱掉落采用 variable ratio rewards 机制，搭配稀缺惊喜掉落提升重复游玩吸引力。

### 保底计时器 (Pity timer) — `pity-timer` · `mechanism` · 90 抽硬保底
记录玩家连续未获得高稀有度奖励的次数，达到阈值时强制出货，防止极端非酋体验导致弃坑。
- 执行：给抽卡和 Boss 掉落加上 pity timer 保底机制，连续 30 次未出稀有物品后概率递升直至必出。

### 经济回收口 (Economy sink) — `economy-sink` · `pattern` · 净通胀 ≈ 0%
设计修理费、洗词条、交易税等货币消耗池吸收多余金币，防止游戏后期货币贬值与通胀崩盘。
- 执行：在游戏经济系统里加入装备强化和交易税等 economy sink，平衡后期金币产出与消耗。

### 负重系统 (Encumbrance) — `encumbrance` · `mechanism` · 阈值 70% / 100%
通过背包重量或容量限制，迫使玩家在「贪心多捡」与「轻装保命撤离」之间做策略取舍。
- 执行：为搜打撤玩法引入 encumbrance 负重系统，超重后移速递减并增加耐力消耗。

### 橡皮筋回拉（难度/网络） (Rubber banding) — `rubber-banding` · `mechanism` · 维持胶着对抗
在竞速/竞技中动态收窄领先与落后方的差距以保持全程胶着；在网络语境下也指延迟校正导致的瞬移回弹。
- 执行：给竞速 AI 加入轻度 rubber banding 保持赛程胶着，同时避免过于明显让玩家觉得作弊。

### 一击保护 / 防暴毙机制 (Oneshot protection) — `oneshot-protection` · `mechanism` · 0.8s 锁血保护
玩家处于健康高血量状态吃到秒杀级伤害时，强制保留 1 点血并给短暂无敌帧，避免莫名暴毙。
- 执行：加入 oneshot protection：血量高于 80% 时受到致命伤强制留 1 HP 并触发 0.5 秒无敌。

### AI 导演系统 (AI director) — `ai-director` · `pattern` · 心流波浪调度
后台实时监测玩家血量、弹药与紧张度，动态调控刷怪节奏与补给投放，制造张弛有度的心流体验。
- 执行：实现一个轻量化 AI director，根据玩家剩余血量与击杀效率动态调节下一波敌人强度与补给。

### 屏幕震动与创伤值 (Screen shake / trauma) — `screen-shake-trauma` · `mechanism`
用衰减的「创伤值」驱动相机位移与旋转抖动，比固定抖动更有爆炸与重击的物理质感。
- 执行：用 trauma 驱动的 screen shake 替代固定抖动，爆炸越近创伤值越高并按平方平滑衰减。

### 相机前瞻 (Camera lead / look-ahead) — `camera-lead-look-ahead` · `mechanism` · 前方多留 25% 视野
镜头根据角色移动方向提前向行进前方偏移，让玩家看清前方地形与敌人，避免跑图撞墙。
- 执行：给 2D 横版跟随镜头加上 camera lead，角色朝右加速时镜头平滑向右前方预留 20% 视野。

### 跳跃顶点滞空与重力调制 (Apex hang / gravity modulation) — `apex-hang-gravity-modulation` · `mechanism` · 顶点重力 ×0.45
跳跃接近最高点时短暂降低重力、下落时加大重力，让跳跃曲线更干脆可控而非漂浮。
- 对比：避开「对称抛物线显飘忽」 → 改为「顶点停顿下落更干脆」
- 执行：优化跳跃手感：加入 apex hang 在最高点略微减缓重力，松开跳跃键或下落时加倍重力。

### 顶角边缘修正 (Corner correction) — `corner-correction` · `mechanism` · 容错偏移 6–10px
角色向上跳跃时头部仅轻微擦到天花板边角，自动向侧方滑开几像素而不被生硬撞停。
- 对比：避开「擦到 2px 即撞停坠落」 → 改为「自动推开边缘继续起跳」
- 执行：给平台跳跃角色加上 corner correction，头顶只蹭到障碍物边缘 4 像素时自动滑过不卡头。

### 动作取消 (Animation cancelling) — `animation-cancelling` · `mechanism` · 省去 180ms 僵直
允许玩家在攻击后摇阶段通过闪避、跳跃或连招打断当前动画，大幅提升动作响应速度。
- 对比：避开「必须播完收刀动画」 → 改为「命中后立即闪避接招」
- 执行：在攻击命中后的后摇帧开放 animation cancelling，允许玩家立刻用闪避或跳跃打断收招。

### 挤压与拉伸 (Squash and stretch) — `squash-and-stretch` · `visual-style`
起跳拉长、落地压扁的经典动画弹性变形，让角色与按钮瞬间拥有生命力与弹性。
- 执行：给角色起跳和落地加上 subtle 的 squash and stretch 缩放弹性，让动作不再僵硬。

### 游戏果汁感 / 丰盈反馈 (Juice) — `juice` · `principle` · 反馈叠加不喧宾
把粒子特效、微震动、弹性形变、音效与光效叠在一起，让每一次微小交互都充满愉悦的物理反馈。
- 执行：给得分、消除和按钮点击增加更多 juice：叠加粒子迸发、数字弹跳与音高递增的音效。

### 核心玩法循环 (Core loop) — `core-loop` · `pattern` · 30 秒内闭环体验
玩家每秒/每分钟重复执行的最核心行为闭环（如探索→战斗→掉落→变强），决定游戏是否好玩。
- 执行：先聚焦打磨 30 秒内的 core loop，确保移动、攻击、拾取与升级反馈形成完整闭环。

### 客户端预测 (Client-side prediction) — `client-side-prediction` · `pattern` · 感知延迟 ≈ 0ms
多人联机中客户端不等服务器回包就先本地执行移动与动作，事后再与权威服务器对齐，消除操作延迟。
- 执行：联机移动采用 client-side prediction 搭配 server reconciliation，本地操作零延迟且状态一致。

### 回滚网络代码 (Rollback netcode) — `rollback-netcode` · `pattern` · 无卡顿强同步
动作/格斗联机技术：本地先按预测输入推进帧，收到远端真实输入有偏差时瞬间回滚并重演至当前帧。
- 执行：双人实时对战采用 rollback netcode，在 100ms 延迟下依然保持本地零输入延迟的手感。

### 波浪滑步 (Wavedash) — `wavedash` · `mechanism` · 高速微移取消
格斗游戏中通过贴地斜向空中闪避转化为高速地面滑行的进阶身法，极大扩展微调站位与拉扯空间。
- 对比：避开「普通步行起停缓慢」 → 改为「借地面摩擦转为滑冲」
- 执行：在平台格斗移动系统里支持 wavedash 物理惯性，斜向贴地闪避时保留水平滑行速度。

### 挥空惩罚 (Whiff punish) — `whiff-punish` · `mechanism` · 破绽窗口 240ms
利用精准距离控制诱使对手攻击打空，在其收招硬直窗口内迅速反击的格斗博弈机制。
- 对比：避开「乱挥招式无惩罚成本」 → 改为「落空暴露可反打硬直」
- 执行：调整招式收招硬直与受击判定框，让玩家可以通过拉扯身位打出清晰的 whiff punish。

### 急停反拉 (Counter-strafe) — `counter-strafe` · `mechanism` · 弹道散布瞬归 0
FPS 中在横向移动时轻点反方向键瞬间抵消惯性归零，从而立刻获得最高射击精准度的机制。
- 对比：避开「惯性滑行子弹飞偏」 → 改为「反方向刹停即刻精准」
- 执行：给 FPS 移动手感加入清晰的惯性衰减与 counter-strafe 急停机制，急停瞬间恢复首发精准度。
