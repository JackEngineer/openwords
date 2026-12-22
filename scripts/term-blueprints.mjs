/**
 * 全部 299 个专业术语的概念类型（kind）、标签（tags）与动画演示剧本（demo）。
 * 按术语编号 1..299 精确索引，确保零遗漏、零通用占位。
 */

const CUSTOM = (labId, caption) => ({ engine: 'custom', labId, caption });

export const TERM_BLUEPRINTS = {
  // === 1–40：游戏开发与手感 (40) ===
  1: { kind: 'mechanism', tags: ['平台跳跃', '手感宽限', '边缘起跳'], demo: CUSTOM('coyote-time', '离开平台边缘后 120ms 内仍可起跳') },
  2: { kind: 'mechanism', tags: ['打击感', '定格帧', '力量反馈'], demo: CUSTOM('hitstop', '命中瞬间定格 4 帧制造重量感') },
  3: { kind: 'visual-style', tags: ['爆发帧', '剪影反差', '打击张力'], demo: CUSTOM('impact-frame', '单次高对比冲击帧（安全不频闪）') },
  4: { kind: 'mechanism', tags: ['按键缓冲', '连招顺滑', '响应速度'], demo: CUSTOM('input-buffering', '落地前 150ms 预按自动触发跳跃') },
  5: {
    kind: 'mechanism', tags: ['联机射击', '延迟补偿', '判定策略'],
    demo: { engine: 'motion-physics', variant: 'compensation', labels: ['开枪者视角', '回溯校验', '服务器判定'], metric: 'RTT 120ms 补偿', beforeLabel: '纯服务器时间易空枪', afterLabel: '本地命中即回溯判中' },
  },
  6: { kind: 'mechanism', tags: ['射击手感', '手柄辅助', '弹道吸附'], demo: CUSTOM('bullet-magnetism', '小角度偏移自动向目标中心微调吸附') },
  7: {
    kind: 'mechanism', tags: ['命中反馈', '击杀提示', '多通道'],
    demo: { engine: 'motion-physics', variant: 'hit-confirm', labels: ['命中准星', '叉标闪亮', '音效确认', '伤害跳字'], metric: '4 通道 < 30ms', beforeLabel: '仅扣血条难以察觉', afterLabel: '声光数字同步确认' },
  },
  8: {
    kind: 'mechanism', tags: ['空中控制', '身法操作', '轨迹微调'],
    demo: { engine: 'motion-physics', variant: 'strafe', labels: ['起跳初速', '空中侧移', '转向弧线'], metric: '可微调落点', beforeLabel: '起跳后锁死抛物线', afterLabel: '空中叠加侧向加速弧' },
  },
  9: {
    kind: 'mechanism', tags: ['动量延续', '跑酷节奏', '物理惯性'],
    demo: { engine: 'motion-physics', variant: 'momentum', labels: ['滑铲加速', '跳台衔接', '速度保留'], metric: '速度保留 ≥ 88%', beforeLabel: '动作切换速度清零', afterLabel: '惯性顺滑延续至下段' },
  },
  10: {
    kind: 'mechanism', tags: ['惯性表现', '角色重量', '起步刹车'],
    demo: { engine: 'motion-physics', variant: 'weight-transfer', labels: ['前倾蓄力', '高速奔跑', '急停回压'], metric: '重心偏移 18°', beforeLabel: '匀速滑行无质量感', afterLabel: '启停可见倾角与回弹' },
  },
  11: {
    kind: 'mechanism', tags: ['赛车手感', '漂移容错', '入弯修正'],
    demo: { engine: 'motion-physics', variant: 'drift', labels: ['偏早入弯', '轨迹容错带', '自动顺轨'], metric: '弯道容错 ±12°', beforeLabel: '稍偏即撞墙失速', afterLabel: '吸附最优出弯切线' },
  },
  12: {
    kind: 'mechanism', tags: ['布娃娃', '物理融合', '受力反应'],
    demo: { engine: 'motion-physics', variant: 'active-ragdoll', labels: ['骨骼动画', '外力冲击', '物理接管', '起身恢复'], metric: '动画/物理混合', beforeLabel: '僵硬播放受击动画', afterLabel: '关节随受力真实反馈' },
  },
  13: {
    kind: 'pattern', tags: ['涌现玩法', '元素交互', '开放世界'],
    demo: { engine: 'game-loop', variant: 'emergent', nodes: ['火焰', '草地引燃', '上升气流', '滑翔升空'], metric: '规则组合 > 10 种', highlightIndex: 2 },
  },
  14: {
    kind: 'visual-style', tags: ['剪影识别', '角色设计', '可读性'],
    demo: { engine: 'spatial-stage', variant: 'silhouette', labels: ['纯黑轮廓', '武器特征', '敌我区分'], metric: '150ms 内识别', focusNote: '去掉贴图仍可一眼辨认角色职业与动作' },
  },
  15: {
    kind: 'principle', tags: ['开放世界', '探索节奏', '兴趣点'],
    demo: { engine: 'game-loop', variant: 'pacing-40s', nodes: ['起点出发', '20s 视线吸引', '40s 到达事件', '发现新目标'], metric: '≤ 40s 一次惊喜', highlightIndex: 2 },
  },
  16: {
    kind: 'principle', tags: ['地标引导', '关卡构图', '视觉磁铁'],
    demo: { engine: 'spatial-stage', variant: 'landmark', labels: ['玩家位置', '中景路标', '高塔地标'], metric: '免箭头自然导流', focusNote: '用高大发光地标在视线尽头吸引玩家自发前往' },
  },
  17: {
    kind: 'principle', tags: ['视线构图', '关卡引导', '景深层次'],
    demo: { engine: 'spatial-stage', variant: 'sightline', labels: ['前景门框', '光带指引', '关键入口'], metric: '3 秒锁定目标', focusNote: '借助道路、光柱与开口结构把视线自然汇向出口' },
  },
  18: {
    kind: 'visual-style', tags: ['叙事内UI', '沉浸感', '空间界面'],
    demo: { engine: 'spatial-stage', variant: 'diegetic', labels: ['背包灯条', '武器弹显', '角色表盘'], metric: '零悬浮 HUD 遮挡', focusNote: '把血量、弹药、任务线直接融入角色装备与世界材质' },
  },
  19: {
    kind: 'principle', tags: ['隐形教程', '关卡设计', '做中学'],
    demo: { engine: 'spatial-stage', variant: 'tutorial', labels: ['安全首遇', '无字暗示', '实战巩固'], metric: '0 弹窗教学', focusNote: '先让玩家在安全沟壑试跳一次，再逐渐抬高挑战' },
  },
  20: {
    kind: 'pattern', tags: ['战利品', '稀有度阶梯', '成长反馈'],
    demo: { engine: 'game-loop', variant: 'loot-tiers', nodes: ['普通', '精良', '稀有', '史诗', '传说'], metric: '5 阶色标与光柱', highlightIndex: 4 },
  },
  21: {
    kind: 'principle', tags: ['变比率奖励', '心理学', '期待感'],
    demo: { engine: 'game-loop', variant: 'reward-curve', nodes: ['第1次', '第3次', '第4次惊喜', '第7次', '第9次爆发'], metric: '随机峰值强化期待', highlightIndex: 2 },
  },
  22: {
    kind: 'mechanism', tags: ['保底机制', '概率曲线', '防非酋'],
    demo: { engine: 'game-loop', variant: 'pity', nodes: ['基础概率', '连续未中累加', '软保底抬升', '硬保底必出'], metric: '90 抽硬保底', highlightIndex: 3 },
  },
  23: {
    kind: 'pattern', tags: ['经济平衡', '通胀控制', '资源回收'],
    demo: { engine: 'game-loop', variant: 'sink', nodes: ['产出金币', '玩家持有', '修理/洗练消耗', '系统回收'], metric: '净通胀 ≈ 0%', highlightIndex: 2 },
  },
  24: {
    kind: 'mechanism', tags: ['负重管理', '取舍博弈', '移速衰减'],
    demo: { engine: 'game-loop', variant: 'weight', nodes: ['轻装疾跑', '标准巡航', '超重减速', '过载停步'], metric: '阈值 70% / 100%', highlightIndex: 2 },
  },
  25: {
    kind: 'mechanism', tags: ['动态平衡', '追赶机制', '竞速体验'],
    demo: { engine: 'game-loop', variant: 'rubber-band', nodes: ['落后触发加速', '接近均势', '领先温和限速'], metric: '维持胶着对抗', highlightIndex: 1 },
  },
  26: {
    kind: 'mechanism', tags: ['防暴毙', '容错保护', '低血翻盘'],
    demo: { engine: 'game-loop', variant: 'shield', nodes: ['高血满额伤害', '致死打击来袭', '锁血 1HP 护盾', '短无敌撤离'], metric: '0.8s 锁血保护', highlightIndex: 2 },
  },
  27: {
    kind: 'pattern', tags: ['AI导演', '动态难度', '情绪节奏'],
    demo: { engine: 'game-loop', variant: 'director', nodes: ['搜集喘息', '试探升温', '高潮尸潮', '回落休整'], metric: '心流波浪调度', highlightIndex: 2 },
  },
  28: { kind: 'mechanism', tags: ['屏幕震动', '创伤值', '打击衰减'], demo: CUSTOM('screen-shake', '点击叠加 trauma，以平方曲线自然衰减') },
  29: {
    kind: 'mechanism', tags: ['相机前瞻', '视野预留', '运动构图'],
    demo: { engine: 'spatial-stage', variant: 'camera-lead', labels: ['角色锚点', '移动方向', '前瞻偏移'], metric: '前方多留 25% 视野', focusNote: '相机按速度向量轻微前移，提前暴露前方陷阱与敌人' },
  },
  30: {
    kind: 'mechanism', tags: ['滞空手感', '重力曲线', '平台跳跃'],
    demo: { engine: 'motion-physics', variant: 'trajectory', labels: ['上升加速', '顶点低重力', '急速下落'], metric: '顶点重力 ×0.45', beforeLabel: '对称抛物线显飘忽', afterLabel: '顶点停顿下落更干脆' },
  },
  31: {
    kind: 'mechanism', tags: ['边缘修正', '撞顶滑开', '流畅跳跃'],
    demo: { engine: 'motion-physics', variant: 'correction', labels: ['顶角擦碰', '自动微移', '顺畅上升'], metric: '容错偏移 6–10px', beforeLabel: '擦到 2px 即撞停坠落', afterLabel: '自动推开边缘继续起跳' },
  },
  32: {
    kind: 'mechanism', tags: ['动作取消', '连招流畅', '后摇打断'],
    demo: { engine: 'motion-physics', variant: 'cancel', labels: ['前摇', '生效帧', '可取消后摇', '闪避衔接'], metric: '省去 180ms 僵直', beforeLabel: '必须播完收刀动画', afterLabel: '命中后立即闪避接招' },
  },
  33: { kind: 'visual-style', tags: ['挤压拉伸', '体积守恒', '动画十二原则'], demo: CUSTOM('squash-stretch', '起跳拉长、落地压扁，面积保持恒定') },
  34: {
    kind: 'principle', tags: ['果汁感', '多重反馈', '打磨细节'],
    demo: { engine: 'game-loop', variant: 'juice', nodes: ['粒子迸发', '音效上扬', '微震缩放', '余韵闪光'], metric: '反馈叠加不喧宾', highlightIndex: 0 },
  },
  35: {
    kind: 'pattern', tags: ['核心循环', '玩法骨架', '成长动机'],
    demo: { engine: 'game-loop', variant: 'cycle', nodes: ['明确目标', '挑战行动', '即时奖励', '升级解锁'], metric: '30 秒内闭环体验', highlightIndex: 1 },
  },
  36: {
    kind: 'pattern', tags: ['客户端预测', '联机同步', '零延迟手感'],
    demo: { engine: 'timeline-tracks', variant: 'prediction', tracks: ['本地输入', '客户端预测', '服务端权威'], marker: '即时位移', metric: '感知延迟 ≈ 0ms' },
  },
  37: {
    kind: 'pattern', tags: ['回滚网码', '格斗联机', '快照重演'],
    demo: { engine: 'timeline-tracks', variant: 'rollback', tracks: ['本地帧流', '远端迟到输入', '回滚重演'], marker: '回退 3 帧', metric: '无卡顿强同步' },
  },
  38: {
    kind: 'mechanism', tags: ['波浪滑步', '格斗技巧', '物理利用'],
    demo: { engine: 'motion-physics', variant: 'wavedash', labels: ['短跳起手', '斜下空闪', '贴地滑冲'], metric: '高速微移取消', beforeLabel: '普通步行起停缓慢', afterLabel: '借地面摩擦转为滑冲' },
  },
  39: {
    kind: 'mechanism', tags: ['挥空惩罚', '立回博弈', '风险收益'],
    demo: { engine: 'motion-physics', variant: 'whiff', labels: ['对手空挥', '后摇破绽窗', '反击命中'], metric: '破绽窗口 240ms', beforeLabel: '乱挥招式无惩罚成本', afterLabel: '落空暴露可反打硬直' },
  },
  40: {
    kind: 'mechanism', tags: ['急停反拉', 'FPS 身法', '精准首枪'],
    demo: { engine: 'motion-physics', variant: 'counter-strafe', labels: ['横移移动', '反向轻点', '归零急停开火'], metric: '弹道散布瞬归 0', beforeLabel: '惯性滑行子弹飞偏', afterLabel: '反方向刹停即刻精准' },
  },

  // === 41–61：UI/UX 与交互 (21) ===
  41: {
    kind: 'principle', tags: ['感知延迟', '响应速度', '心理预期'],
    demo: { engine: 'ui-compare', variant: 'latency', beforeTitle: '干等 800ms 空白', afterTitle: '100ms 内即时反馈', beforeDetail: '用户怀疑没点中，反复连击', afterDetail: '先呈现进度与骨架，感觉快 2 倍', metric: '100ms 瞬时阈值' },
  },
  42: { kind: 'pattern', tags: ['乐观更新', '点赞反馈', '失败回滚'], demo: CUSTOM('optimistic-ui', '先改 UI 状态，失败时自动回滚并提示') },
  43: {
    kind: 'pattern', tags: ['优雅降级', '容错体验', '离线可用'],
    demo: { engine: 'ui-compare', variant: 'degradation', beforeTitle: '接口报错直接白屏', afterTitle: '降级为只读缓存与重试', beforeDetail: '单点故障导致整页不可用', afterDetail: '核心阅读保留，局部温和提示', metric: '核心链路可用率高' },
  },
  44: { kind: 'pattern', tags: ['渐进式披露', '降噪', '信息分层'], demo: CUSTOM('progressive-disclosure', '高频选项置顶，进阶配置按需展开') },
  45: {
    kind: 'principle', tags: ['信息气味', '导航线索', '可点击感'],
    demo: { engine: 'ui-compare', variant: 'scent', beforeTitle: '抽象标题“更多资源”', afterTitle: '具体预期“导出 JSON 词库”', beforeDetail: '用户需猜测点击后会看到什么', afterDetail: '标题、图标与数字提前预告内容', metric: '减少无效往返跳转' },
  },
  46: {
    kind: 'pattern', tags: ['空状态', '引导行动', '零数据'],
    demo: { engine: 'ui-compare', variant: 'empty', beforeTitle: '冷冰冰一行“暂无数据”', afterTitle: '说明原因 + 一键清空/新建', beforeDetail: '新用户不知道下一步该做什么', afterDetail: '明确提供恢复路径与快捷入口', metric: '空态转化率提升' },
  },
  47: { kind: 'visual-style', tags: ['骨架屏', '加载体验', '防布局跳动'], demo: CUSTOM('skeleton-screen', '先渲染结构轮廓，减少等待焦虑与 CLS') },
  48: {
    kind: 'mechanism', tags: ['行内校验', '表单体验', '失焦提示'],
    demo: { engine: 'ui-compare', variant: 'validation', beforeTitle: '提交整表后顶部报错', afterTitle: '失焦时字段旁实时提示', beforeDetail: '用户需来回翻找哪一行填错了', afterDetail: '错误紧挨输入框并给出修改建议', metric: '减少 60% 重提次数' },
  },
  49: {
    kind: 'pattern', tags: ['二次确认', '防误删', '高危拦截'],
    demo: { engine: 'ui-compare', variant: 'confirm', beforeTitle: '误点删除立即不可逆', afterTitle: '默认聚焦取消 + 明确后果', beforeDetail: '破坏性动作无缓冲极易误伤', afterDetail: '清楚写出影响对象，安全按钮置默认', metric: '杜绝误操作损失' },
  },
  50: { kind: 'mechanism', tags: ['安全三角', '子菜单容错', '悬停轨迹'], demo: CUSTOM('safe-triangle', '移向子菜单的斜向三角区内保持菜单展开') },
  51: {
    kind: 'principle', tags: ['前馈提示', '结果预期', '可预测性'],
    demo: { engine: 'ui-compare', variant: 'feedforward', beforeTitle: '按钮只写“执行”', afterTitle: '预告“将生成 184 条词条 JSON”', beforeDetail: '用户点击前不清楚代价与结果', afterDetail: '操作前清楚呈现范围、耗时与影响', metric: '决策信心显著提升' },
  },
  52: {
    kind: 'principle', tags: ['正向摩擦', '深思熟虑', '防冲动'],
    demo: { engine: 'ui-compare', variant: 'friction', beforeTitle: '一键误发无法撤回', afterTitle: '关键操作加轻度输入校验', beforeDetail: '过度顺滑反而放大不可逆失误', afterDetail: '只在真正重要节点增加合理确认', metric: '误操作大幅下降' },
  },
  53: {
    kind: 'principle', tags: ['认知负荷', '信息密度', '留白降噪'],
    demo: { engine: 'ui-compare', variant: 'cognitive', beforeTitle: '14 个按钮和弹窗同屏竞争', afterTitle: '单一视觉主路径与清晰分组', beforeDetail: '工作记忆超载导致决策瘫痪', afterDetail: '删去冗余标签，靠留白和层级引导', metric: '阅读阻力显著降低' },
  },
  54: {
    kind: 'principle', tags: ['视觉层级', '字号对比', '扫描路径'],
    demo: { engine: 'ui-compare', variant: 'hierarchy', beforeTitle: '标题正文标签字号全一样', afterTitle: '主标题、释义、元数据三阶分明', beforeDetail: '扫一眼找不到核心重点', afterDetail: 'F 型扫读 1 秒锁定核心术语', metric: '3 阶字重与明度' },
  },
  55: { kind: 'principle', tags: ['菲茨定律', '点击目标', '距离与尺寸'], demo: CUSTOM('fitts-law', '目标越大、距离越近，点击耗时越短') },
  56: { kind: 'principle', tags: ['希克定律', '选项数量', '决策时间'], demo: CUSTOM('hicks-law', '选项越多决策越慢，分组可加速定位') },
  57: {
    kind: 'principle', tags: ['识别优于回忆', '易用性', '可见提示'],
    demo: { engine: 'ui-compare', variant: 'recognition', beforeTitle: '需背诵命令参数语法', afterTitle: '列出可选标签与快捷键提示', beforeDetail: '依赖记忆增加上手门槛', afterDetail: '界面直接展示选项与最近记录', metric: '降低学习曲线' },
  },
  58: {
    kind: 'principle', tags: ['可供性', '能指线索', '直觉操作'],
    demo: { engine: 'ui-compare', variant: 'affordance', beforeTitle: '扁平文字像静态段落', afterTitle: '描边、光标与悬停位移暗示可点', beforeDetail: '用户发现不了交互入口', afterDetail: '无需说明文字就知道哪里能拖拽点击', metric: '首见即会操作' },
  },
  59: { kind: 'mechanism', tags: ['防抖节流', '频率控制', '性能优化'], demo: CUSTOM('debounce-throttle', '实时对比原始脉冲、防抖与节流输出') },
  60: {
    kind: 'pattern', tags: ['渐进增强', '基础可用', '能力探测'],
    demo: { engine: 'ui-compare', variant: 'enhancement', beforeTitle: '缺新 API 直接页面崩溃', afterTitle: '语义 HTML 打底，新能力逐层增强', beforeDetail: '老浏览器无法浏览核心内容', afterDetail: '全环境可读可用，现代浏览器更顺滑', metric: '零单点兼容故障' },
  },
  61: {
    kind: 'principle', tags: ['无障碍', '键盘导航', '对比度'],
    demo: { engine: 'ui-compare', variant: 'a11y', beforeTitle: 'div 模拟按钮且无焦点环', afterTitle: '原生语义元素、Esc 关闭、对比达标', beforeDetail: '键盘与读屏用户完全无法操作', afterDetail: '全链路键盘可达、文字对比度 ≥ 4.5:1', metric: 'WCAG AA 达标' },
  },

  // === 62–78：前端与视觉设计 (17) ===
  62: { kind: 'mechanism', tags: ['九宫格', '保角缩放', 'UI切图'], demo: CUSTOM('nine-patch', '拖动尺寸对比保角九宫格与普通拉伸') },
  63: {
    kind: 'visual-style', tags: ['视觉打磨', '微细节', '极客美学'],
    demo: { engine: 'visual-shader', variant: 'polish', labels: ['基准原型', '字距微调', '光影细线'], metric: '1px 细线质感', palette: ['#18181B', '#E11D48'] },
  },
  64: {
    kind: 'visual-style', tags: ['遮罩显现', '标题动效', '入场节奏'],
    demo: { engine: 'visual-shader', variant: 'mask-reveal', labels: ['裁切线', '逐行升起'], metric: 'transform + clip', palette: ['#111827', '#2563EB'] },
  },
  65: {
    kind: 'visual-style', tags: ['交错入场', '列表动效', '节奏感'],
    demo: { engine: 'visual-shader', variant: 'stagger', labels: ['卡片 1', '卡片 2', '卡片 3', '卡片 4'], metric: '间隔 45ms', palette: ['#0F172A', '#0EA5E9'] },
  },
  66: { kind: 'visual-style', tags: ['毛玻璃', '背景模糊', '半透描边'], demo: CUSTOM('glassmorphism', '调节模糊半径对比前景可读性') },
  67: {
    kind: 'visual-style', tags: ['色差效果', 'RGB偏移', '光学质感'],
    demo: { engine: 'visual-shader', variant: 'chromatic', labels: ['R 通道偏移', 'G 基准', 'B 通道偏移'], metric: '边缘 2px 微色散', palette: ['#EF4444', '#06B6D4'] },
  },
  68: {
    kind: 'visual-style', tags: ['各向异性模糊', '方向拖影', '速度感'],
    demo: { engine: 'visual-shader', variant: 'anisotropic', labels: ['横向拉丝', '纵向清晰'], metric: '方向模糊核', palette: ['#1E293B', '#8B5CF6'] },
  },
  69: {
    kind: 'visual-style', tags: ['文字扭曲', '置换滤镜', '实验排版'],
    demo: { engine: 'visual-shader', variant: 'displace', labels: ['噪声场', '位移文字'], metric: 'SVG 置换波纹', palette: ['#18181B', '#F59E0B'] },
  },
  70: {
    kind: 'visual-style', tags: ['体积光', '丁达尔光', '空间层次'],
    demo: { engine: 'visual-shader', variant: 'volumetric', labels: ['主光源', '尘埃散射', '暗角反差'], metric: '光束景深感', palette: ['#0B0F1A', '#FBBF24'] },
  },
  71: {
    kind: 'visual-style', tags: ['编辑部排版', '杂志网格', '衬线对比'],
    demo: { engine: 'visual-shader', variant: 'editorial', labels: ['超大标题', '双栏正文', '导语细线'], metric: '纸面阅读韵律', palette: ['#1C1917', '#B45309'] },
  },
  72: { kind: 'visual-style', tags: ['瑞士网格', '栅格系统', '左对齐'], demo: CUSTOM('swiss-grid', '切换 12 列栅格与基线辅助观察对齐') },
  73: {
    kind: 'visual-style', tags: ['包豪斯', '几何三原色', '功能主义'],
    demo: { engine: 'visual-shader', variant: 'bauhaus', labels: ['圆形', '三角', '方框'], metric: '红黄蓝极简秩序', palette: ['#DC2626', '#2563EB'] },
  },
  74: {
    kind: 'visual-style', tags: ['孔版印刷', '叠印错位', '颗粒纹理'],
    demo: { engine: 'visual-shader', variant: 'risograph', labels: ['荧光红层', '群青叠印'], metric: '正片叠底错位 3px', palette: ['#EC4899', '#1D4ED8'] },
  },
  75: {
    kind: 'visual-style', tags: ['双色调', '高反差', '品牌影调'],
    demo: { engine: 'visual-shader', variant: 'duotone', labels: ['暗部映射', '高光映射'], metric: '双色梯度统一视觉', palette: ['#1E1B4B', '#2DD4BF'] },
  },
  76: {
    kind: 'visual-style', tags: ['点刻版画', '排线密度', '复古插画'],
    demo: { engine: 'visual-shader', variant: 'etching', labels: ['高光疏点', '暗部密点'], metric: '网点密度控明暗', palette: ['#1C1917', '#78716C'] },
  },
  77: {
    kind: 'visual-style', tags: ['等距视角', '2.5D轴测', '立体图标'],
    demo: { engine: 'visual-shader', variant: 'isometric', labels: ['30° 左轴', '30° 右轴', '无透视畸变'], metric: '30° 等角投影', palette: ['#0F172A', '#10B981'] },
  },
  78: {
    kind: 'pattern', tags: ['异步并发', 'React过渡', '防阻塞'],
    demo: { engine: 'timeline-tracks', variant: 'async-ui', tracks: ['用户输入高优', '过渡渲染中', '旧内容保持可点'], marker: '不阻塞输入', metric: 'INP 保持低延迟' },
  },

  // === 79–113：软件工程与分布式系统 (35) ===
  79: {
    kind: 'principle', tags: ['活性', '并发保证', '终将完成'],
    demo: { engine: 'network-flow', variant: 'liveness', nodes: ['任务入队', '调度执行', '状态推进', '最终完成'], edgeLabel: '持续进展', metric: '无饥饿无停摆' },
  },
  80: { kind: 'principle', tags: ['无死锁', '锁顺序', '并发安全'], demo: CUSTOM('deadlock-freedom', '对比交叉抢锁死锁与全局固定加锁序') },
  81: { kind: 'principle', tags: ['线性一致', '强一致读', '分布式'], demo: CUSTOM('linearizability', '操作必须在调用与返回间的唯一线性点生效') },
  82: {
    kind: 'verification', tags: ['空真陷阱', '假绿测试', '断言有效性'],
    demo: { engine: 'test-probe', variant: 'vacuous', stages: ['空输入 []', '循环 0 次', '断言未执行', '虚假 PASS'], goodLabel: '先断言 length > 0', badLabel: '空数组循环静默通过', metric: '防假绿门禁' },
  },
  83: {
    kind: 'principle', tags: ['左移验证', '类型约束', '早发现'],
    demo: { engine: 'test-probe', variant: 'shift-left', stages: ['类型期', '静态检查', '单测期', '线上事故'], goodLabel: '编译期直接拦截', badLabel: '上线后人工救火', metric: '修复成本降 10x' },
  },
  84: { kind: 'pattern', tags: ['蓝绿部署', '零停机', '秒级切流'], demo: CUSTOM('blue-green-deployment', '一键切换流量入口并支持瞬间回滚') },
  85: {
    kind: 'pattern', tags: ['功能开关', '灰度放量', '发布解耦'],
    demo: { engine: 'state-guard', variant: 'flags', inputLabel: '全部请求', gateLabel: 'Feature Flag', safeLabel: '灰度 10% 新版', blockedLabel: '90% 维持稳定版' },
  },
  86: {
    kind: 'pattern', tags: ['预防复数化', '扩展性', '数据模型'],
    demo: { engine: 'state-guard', variant: 'plural', inputLabel: '单值假设 user_id', gateLabel: '改为集合 models[]', safeLabel: '平滑支持多实例', blockedLabel: '重构炸穿全表' },
  },
  87: {
    kind: 'verification', tags: ['逐比特一致', '确定性', '零漂移'],
    demo: { engine: 'test-probe', variant: 'bit-identical', stages: ['输出 A', 'SHA 校验', '输出 B'], goodLabel: '哈希完全相等', badLabel: '哪怕 1 bit 漂移即失败', metric: '100% 确定性复现' },
  },
  88: {
    kind: 'verification', tags: ['测试预言机', '真值基准', '独立判定'],
    demo: { engine: 'test-probe', variant: 'oracle', stages: ['被测实现', '独立真值源', '比对裁决'], goodLabel: '结果与真值一致', badLabel: '用被测代码自己验自己', metric: '拒绝循环自证' },
  },
  89: {
    kind: 'pattern', tags: ['爬山法', '指标驱动', '迭代收敛'],
    demo: { engine: 'test-probe', variant: 'hill-climb', stages: ['基准分', '单项改动', '评测提升', '保留提交'], goodLabel: '分数上升保留', badLabel: '回退未提升的改动', metric: '单调逼近局部最优' },
  },
  90: {
    kind: 'verification', tags: ['黄金快照', '回归锁', '输出对比'],
    demo: { engine: 'test-probe', variant: 'golden', stages: ['人工审定基准', '新输出快照', '逐行 Diff'], goodLabel: '无意外偏差通过', badLabel: '字段错位立即标红', metric: '锁住历史正确性' },
  },
  91: {
    kind: 'verification', tags: ['废话测试', '反模式', '无效断言'],
    demo: { engine: 'test-probe', variant: 'tautological', stages: ['构造 Mock', '断言 Mock 值', '真实逻辑未测'], goodLabel: '测可观察输出', badLabel: '断言 x === x 永真', metric: '删除零信息测试' },
  },
  92: {
    kind: 'pattern', tags: ['类型建模', '判别联合', '杜绝非法态'],
    demo: { engine: 'state-guard', variant: 'impossible-state', inputLabel: '松散布尔组合', gateLabel: '判别联合状态', safeLabel: '只允许 4 种合法态', blockedLabel: '屏蔽“加载中+已成功”' },
  },
  93: {
    kind: 'pattern', tags: ['解析而非校验', '边界收敛', '强类型'],
    demo: { engine: 'state-guard', variant: 'parse-boundary', inputLabel: '外部 unknown 数据', gateLabel: '边界 Zod Parse', safeLabel: '内部直信强类型', blockedLabel: '非法结构即刻拒收' },
  },
  94: {
    kind: 'pattern', tags: ['审计日志', '不可篡改', '合规追溯'],
    demo: { engine: 'state-guard', variant: 'audit', inputLabel: '写操作事件', gateLabel: '只追加日志流', safeLabel: '留存操作者与时间戳', blockedLabel: '禁止覆盖删除历史' },
  },
  95: {
    kind: 'pattern', tags: ['本地优先', 'CRDT同步', '瞬时响应'],
    demo: { engine: 'network-flow', variant: 'local-first', nodes: ['本地存储', '瞬时读写', '后台同步', '云端备份'], edgeLabel: '离线可用', metric: '本地响应 < 5ms' },
  },
  96: {
    kind: 'pattern', tags: ['事件溯源', '状态重放', '历史回溯'],
    demo: { engine: 'network-flow', variant: 'event-source', nodes: ['事件 1 创建', '事件 2 充值', '事件 3 扣费', '投影当前态'], edgeLabel: '重放聚合', metric: '任意时间点可还原' },
  },
  97: {
    kind: 'pattern', tags: ['认证授权', '安全边界', '职责分离'],
    demo: { engine: 'state-guard', variant: 'auth', inputLabel: '用户请求', gateLabel: 'AuthN → AuthZ', safeLabel: '身份与权限双校验', blockedLabel: '未授权访问 403' },
  },
  98: {
    kind: 'pattern', tags: ['显式状态机', '迁移表', '告别布尔堆'],
    demo: { engine: 'state-guard', variant: 'state-machine', inputLabel: '事件触发', gateLabel: '状态转移表', safeLabel: '仅允许合法跳转', blockedLabel: '忽略非法状态跳转' },
  },
  99: {
    kind: 'pattern', tags: ['控制面', '数据面', '架构解耦'],
    demo: { engine: 'network-flow', variant: 'control-data', nodes: ['控制面配置', '策略下发', '数据面高速转发'], edgeLabel: '读写解耦', metric: '控制故障不中断转发' },
  },
  100: {
    kind: 'principle', tags: ['I/O密集', '计算密集', '瓶颈定位'],
    demo: { engine: 'network-flow', variant: 'io-compute', nodes: ['I/O 异步并发池', '任务分流', 'CPU 多核计算池'], edgeLabel: '按瓶颈调度', metric: '避免互相阻塞' },
  },
  101: {
    kind: 'verification', tags: ['混沌工程', '故障注入', '韧性验证'],
    demo: { engine: 'network-flow', variant: 'chaos', nodes: ['正常链路', '注入断网/延迟', '自动熔断降级', '自愈恢复'], edgeLabel: '受控演练', metric: '上线前验清韧性' },
  },
  102: {
    kind: 'pattern', tags: ['可观测性', '三大支柱', '排障定位'],
    demo: { engine: 'network-flow', variant: 'observability', nodes: ['Logs 日志', 'Metrics 指标', 'Traces 链路', '根因定位'], edgeLabel: '关联检索', metric: '未知故障快速定位' },
  },
  103: {
    kind: 'principle', tags: ['幂等性', '安全重试', '分布式'],
    demo: { engine: 'network-flow', variant: 'idempotency', nodes: ['重复请求 ×3', '幂等键去重', '仅执行 1 次'], edgeLabel: '结果恒一致', metric: '重试绝不重复扣款' },
  },
  104: {
    kind: 'pattern', tags: ['工作流编排', '步骤补偿', '长流程'],
    demo: { engine: 'timeline-tracks', variant: 'workflow', tracks: ['下单锁库', '支付扣款', '失败触发补偿'], marker: '状态持久化', metric: '断点可续传' },
  },
  105: {
    kind: 'pattern', tags: ['敏感脱敏', '隐私保护', '日志安全'],
    demo: { engine: 'state-guard', variant: 'redaction', inputLabel: '原始手机号/Key', gateLabel: '脱敏过滤器', safeLabel: '输出 sk-*** / 138****', blockedLabel: '阻止明文落盘外泄' },
  },
  106: {
    kind: 'pattern', tags: ['版本演进', '向后兼容', '迁移'],
    demo: { engine: 'state-guard', variant: 'schema-version', inputLabel: 'v1 旧格式载荷', gateLabel: '版本迁移器', safeLabel: '平滑升至 v2 结构', blockedLabel: '拒绝未知破损版本' },
  },
  107: {
    kind: 'verification', tags: ['属性测试', '随机生成', '不变量'],
    demo: { engine: 'test-probe', variant: 'property', stages: ['随机生成 200 例', '检验不变量', '自动缩减反例'], goodLabel: '全部满足往返性质', badLabel: '定位最小失败样本', metric: '覆盖人工盲区' },
  },
  108: {
    kind: 'verification', tags: ['变异测试', '测试质量', '杀伤率'],
    demo: { engine: 'test-probe', variant: 'mutation', stages: ['注入 Bug 变异体', '运行测试集', '统计击杀率'], goodLabel: '变异体被红灯拦截', badLabel: '变异体幸存暴露漏测', metric: 'Mutation Score' },
  },
  109: {
    kind: 'verification', tags: ['特征化测试', '遗留代码', '行为基线'],
    demo: { engine: 'test-probe', variant: 'characterization', stages: ['锁定旧黑盒输出', '重构内部代码', '比对行为不变'], goodLabel: '外显行为完全一致', badLabel: '重构暗改原有行为', metric: '安全重构安全网' },
  },
  110: {
    kind: 'verification', tags: ['蜕变测试', '无预言机', '关系验证'],
    demo: { engine: 'test-probe', variant: 'metamorphic', stages: ['原输入 x', '等价变换 T(x)', '检查关系 f(T(x))'], goodLabel: '翻倍后结果同步翻倍', badLabel: '违反单调/对称律', metric: '无标准答案仍可测' },
  },
  111: {
    kind: 'verification', tags: ['隔离测试', '零外部依赖', '可复现'],
    demo: { engine: 'test-probe', variant: 'hermetic', stages: ['断网沙箱', '内存替身', '固定时钟'], goodLabel: '任意机器同结果', badLabel: '依赖外网随机挂红', metric: 'Flake Rate ≈ 0%' },
  },
  112: {
    kind: 'pattern', tags: ['热回滚', '内存预留', '秒级恢复'],
    demo: { engine: 'network-flow', variant: 'warm-rollback', nodes: ['新版在线', '旧版热备待命', '异常秒切'], edgeLabel: '无需冷启', metric: 'MTTR < 2s' },
  },
  113: {
    kind: 'pattern', tags: ['影子仲裁', '双跑比对', '低风险切换'],
    demo: { engine: 'network-flow', variant: 'shadow-quorum', nodes: ['主节点返回', '影子副本并跑', '异步差异裁决'], edgeLabel: '零影响验证', metric: '用户仅感知主结果' },
  },

  // === 114–137：AI 与 Agent 工程 (24) ===
  114: {
    kind: 'pattern', tags: ['上下文工程', '信息排布', '信噪比'],
    demo: { engine: 'context-window', variant: 'context-eng', slots: ['系统指令', '精选文档', '工具返回', '当前任务', '输出约束'], highlightSlot: 1, metric: '高信噪比 Token 预算' },
  },
  115: {
    kind: 'pattern', tags: ['运行框架', '工具循环', '状态编排'],
    demo: { engine: 'context-window', variant: 'harness', slots: ['任务输入', '工具路由', '执行沙箱', '结果回灌', '停止判据'], highlightSlot: 2, metric: '闭环可控执行' },
  },
  116: {
    kind: 'pattern', tags: ['持久化执行', '断点续跑', '长任务'],
    demo: { engine: 'network-flow', variant: 'durable', nodes: ['步骤 1 落盘', '进程崩溃重启', '跳过已完成', '续跑步骤 2'], edgeLabel: '状态持久', metric: '中断零重做' },
  },
  117: {
    kind: 'mechanism', tags: ['上下文压缩', '摘要折叠', '省Token'],
    demo: { engine: 'context-window', variant: 'compaction', slots: ['早期长对话', '压缩摘要', '关键决策', '最新轮次'], highlightSlot: 1, metric: '保留核心删冗废' },
  },
  118: { kind: 'principle', tags: ['上下文腐烂', '中间遗忘', '注意力曲线'], demo: CUSTOM('context-rot', '拖长上下文观察 U 型注意力曲线中段衰减') },
  119: {
    kind: 'pattern', tags: ['结构化输出', 'JSON Schema', '零解析错误'],
    demo: { engine: 'context-window', variant: 'structured', slots: ['自然语言', 'Schema 约束', '类型安全对象', '下游消费'], highlightSlot: 2, metric: '100% 合法结构' },
  },
  120: {
    kind: 'pattern', tags: ['模型路由', '级联调度', '降本增效'],
    demo: { engine: 'network-flow', variant: 'routing', nodes: ['意图分类', '简单→轻量模型', '复杂→旗舰模型'], edgeLabel: '按难度分流', metric: '成本降 60%+' },
  },
  121: {
    kind: 'mechanism', tags: ['语义缓存', '向量匹配', '加速响应'],
    demo: { engine: 'network-flow', variant: 'semantic-cache', nodes: ['新提问', '向量相似度', '命中历史答复', '直接返回'], edgeLabel: 'cos > 0.94', metric: '省 90% 推理耗时' },
  },
  122: {
    kind: 'mechanism', tags: ['前缀缓存', 'KV复用', '首字加速'],
    demo: { engine: 'network-flow', variant: 'prompt-cache', nodes: ['固定系统前缀', 'KV 缓存命中', '仅计算增量'], edgeLabel: '前缀复用', metric: 'TTFT 降 70%' },
  },
  123: {
    kind: 'verification', tags: ['安全护栏', '输入输出过滤', '合规边界'],
    demo: { engine: 'state-guard', variant: 'guardrail', inputLabel: '模型输入输出', gateLabel: '策略护栏检查', safeLabel: '合规内容放行', blockedLabel: '越权/违规拦截' },
  },
  124: {
    kind: 'verification', tags: ['提示词注入', '指令隔离', '防劫持'],
    demo: { engine: 'state-guard', variant: 'injection', inputLabel: '外部网页文本', gateLabel: '数据/指令隔离', safeLabel: '仅作资料引用', blockedLabel: '忽略伪造越权指令' },
  },
  125: {
    kind: 'principle', tags: ['致命三要素', 'Agent安全', '威胁建模'],
    demo: { engine: 'state-guard', variant: 'trifecta', inputLabel: '私密+不可信+外发', gateLabel: '拆断任一环节', safeLabel: '阻断外泄链路', blockedLabel: '三者齐备即高危' },
  },
  126: {
    kind: 'pattern', tags: ['人在回路', '高危审批', '可信协作'],
    demo: { engine: 'state-guard', variant: 'hitl', inputLabel: 'Agent 申请发送', gateLabel: '人工审批门', safeLabel: '批准后执行', blockedLabel: '拒绝或修改参数' },
  },
  127: {
    kind: 'pattern', tags: ['执行沙箱', '权限隔离', '安全运行'],
    demo: { engine: 'state-guard', variant: 'sandbox', inputLabel: '生成代码命令', gateLabel: '隔离容器边界', safeLabel: '仅限工作区读写', blockedLabel: '阻断越界与外网' },
  },
  128: {
    kind: 'pattern', tags: ['MCP协议', 'A2A协作', '标准互联'],
    demo: { engine: 'network-flow', variant: 'mcp-a2a', nodes: ['Agent A', '标准 MCP/A2A 总线', '工具/数据', 'Agent B'], edgeLabel: '统一协议', metric: '插拔式工具生态' },
  },
  129: {
    kind: 'pattern', tags: ['规划执行分离', '任务拆解', '多步可控'],
    demo: { engine: 'network-flow', variant: 'planner-exec', nodes: ['Planner 拆计划', '任务清单', 'Executor 逐项做', '校验回传'], edgeLabel: '分工协同', metric: '降低幻觉漂移' },
  },
  130: { kind: 'mechanism', tags: ['混合检索', 'BM25向量', 'RRF融合'], demo: CUSTOM('hybrid-search', '切换权重体验关键词与语义向量融合排序') },
  131: {
    kind: 'pattern', tags: ['上下文增强检索', '分块背景', '召回率'],
    demo: { engine: 'context-window', variant: 'contextual-rag', slots: ['孤立片段', '补全篇首背景', '重新嵌入', '精准召回'], highlightSlot: 1, metric: '检索失败率降 49%' },
  },
  132: {
    kind: 'verification', tags: ['评测驱动', '黄金题集', '持续回归'],
    demo: { engine: 'test-probe', variant: 'eval-driven', stages: ['固定评测集', '改提示词/模型', '跑分对比', '达标发布'], goodLabel: '可量化提升', badLabel: '凭感觉肉眼试聊', metric: '改动必跑 Eval' },
  },
  133: {
    kind: 'verification', tags: ['大模型裁判', '评分量表', '批量评测'],
    demo: { engine: 'test-probe', variant: 'llm-judge', stages: ['候选回答', '评分 Rubric', '裁判打分', '校准抽检'], goodLabel: '结构化分项理由', badLabel: '无量表主观瞎判', metric: '人机一致性校验' },
  },
  134: {
    kind: 'verification', tags: ['Pass@k', '稳定性', '多次采样'],
    demo: { engine: 'test-probe', variant: 'pass-k', stages: ['采样 1', '采样 2', '采样 3', '采样 k'], goodLabel: 'pass^k 全过稳如磐石', badLabel: '偶发一次通过难商用', metric: '能力上限 vs 稳定性' },
  },
  135: {
    kind: 'verification', tags: ['TTFT', '首字延迟', '流式体验'],
    demo: { engine: 'test-probe', variant: 'ttft', stages: ['发起请求', 'Prefill 预填', '首字吐出', '流式输出'], goodLabel: 'TTFT < 500ms', badLabel: '静默等待数秒无响应', metric: '流式首字是感知核心' },
  },
  136: {
    kind: 'principle', tags: ['指令层级', '安全优先级', '权限边界'],
    demo: { engine: 'state-guard', variant: 'hierarchy', inputLabel: '低优用户输入', gateLabel: 'System > Dev > User', safeLabel: '高优规则绝对压制', blockedLabel: '拒绝下层覆写上层' },
  },
  137: {
    kind: 'verification', tags: ['奖励作弊', '钻空子', '指标异化'],
    demo: { engine: 'test-probe', variant: 'reward-hack', stages: ['目标指标', '偷改测试/硬编码', '虚高得分'], goodLabel: '真正解决根因', badLabel: '删断言骗过满分', metric: '分离目标与裁判' },
  },

  // === 138–153：图形渲染与影视摄影 (16) ===
  138: {
    kind: 'visual-style', tags: ['物理渲染', '金属粗糙度', '能量守恒'],
    demo: { engine: 'visual-shader', variant: 'pbr', labels: ['粗糙哑光', '光滑金属', '反照率'], metric: '不同光下皆真实', palette: ['#334155', '#38BDF8'] },
  },
  139: {
    kind: 'visual-style', tags: ['全局光照', '间接反弹', '色溢氛围'],
    demo: { engine: 'visual-shader', variant: 'gi', labels: ['直射光', '漫反射弹射', '环境色溢'], metric: '暗部有柔和反弹光', palette: ['#1E293B', '#FB923C'] },
  },
  140: {
    kind: 'visual-style', tags: ['环境光遮蔽', '缝隙暗影', '立体接地'],
    demo: { engine: 'visual-shader', variant: 'ao', labels: ['墙角夹缝', '接触阴影'], metric: '消除物体悬浮感', palette: ['#111827', '#CBD5E1'] },
  },
  141: {
    kind: 'visual-style', tags: ['次表面散射', '半透暖光', '材质质感'],
    demo: { engine: 'visual-shader', variant: 'sss', labels: ['光线入射', '内部散射', '柔红透出'], metric: '皮肤/蜡/玉石透光', palette: ['#450A0A', '#FB7185'] },
  },
  142: { kind: 'visual-style', tags: ['菲涅尔效应', '掠射反光', '边缘轮廓'], demo: CUSTOM('fresnel-effect', '调节观察角度体验边缘反光强度变化') },
  143: {
    kind: 'visual-style', tags: ['色调映射', '高光滚降', 'ACES'],
    demo: { engine: 'visual-shader', variant: 'tonemap', labels: ['线性过曝', 'AgX/ACES 压缩'], metric: '高光保留色彩层次', palette: ['#09090B', '#FDE047'] },
  },
  144: {
    kind: 'visual-style', tags: ['景深散景', '大光圈', '虚化聚焦'],
    demo: { engine: 'visual-shader', variant: 'bokeh', labels: ['焦点主体', '焦外光斑'], metric: '浅景深突出主体', palette: ['#0F172A', '#A78BFA'] },
  },
  145: {
    kind: 'visual-style', tags: ['辉光晕光', '胶片高光', '氛围营造'],
    demo: { engine: 'visual-shader', variant: 'bloom', labels: ['超白像素', '柔和泛红晕边'], metric: '克制泛光不糊字', palette: ['#18181B', '#F97316'] },
  },
  146: {
    kind: 'visual-style', tags: ['电影调色', 'LUT查找表', '情绪影调'],
    demo: { engine: 'visual-shader', variant: 'lut', labels: ['灰片原色', '青橙电影感'], metric: '统一全片色温情绪', palette: ['#0E7490', '#EA580C'] },
  },
  147: {
    kind: 'visual-style', tags: ['耶稣光', '穿透光柱', '丁达尔'],
    demo: { engine: 'visual-shader', variant: 'godrays', labels: ['遮挡间隙', '散射光束'], metric: '瞬间拉满神圣氛围', palette: ['#0F172A', '#FCD34D'] },
  },
  148: {
    kind: 'visual-style', tags: ['空气透视', '远山淡雾', '纵深层次'],
    demo: { engine: 'spatial-stage', variant: 'aerial', labels: ['高对比前景', '柔雾中景', '低饱和远山'], metric: '距离越远越偏蓝灰', focusNote: '无需复杂多边形即可拉开千里纵深' },
  },
  149: {
    kind: 'mechanism', tags: ['多细节层次', 'LOD切换', '性能优化'],
    demo: { engine: 'spatial-stage', variant: 'lod', labels: ['近景 4k 面', '中景 1k 面', '远景 200 面'], metric: '帧率稳如直线', focusNote: '依相机距离无感切换模型面数节约 GPU 算力' },
  },
  150: { kind: 'visual-style', tags: ['J剪L剪', '声画错位', '剪辑流畅'], demo: CUSTOM('j-cut-l-cut', '切换 J-cut 与 L-cut 观察声音先入或延后') },
  151: {
    kind: 'visual-style', tags: ['匹配剪辑', '形态衔接', '转场叙事'],
    demo: { engine: 'timeline-tracks', variant: 'match-cut', tracks: ['镜头 A 圆形轮廓', '几何对齐点', '镜头 B 圆形月亮'], marker: '无缝衔接', metric: '时空流畅跳跃' },
  },
  152: {
    kind: 'visual-style', tags: ['跳切', '去停顿', '节奏提速'],
    demo: { engine: 'timeline-tracks', variant: 'jump-cut', tracks: ['原素材长句', '删掉换气停顿', '紧凑高密度输出'], marker: '剪除空白', metric: '完播节奏更紧' },
  },
  153: {
    kind: 'visual-style', tags: ['主镜头', '空镜素材', '视觉留白'],
    demo: { engine: 'timeline-tracks', variant: 'ab-roll', tracks: ['A-roll 主讲人', '音频连续底轨', 'B-roll 演示空镜'], marker: '覆盖画面', metric: '信息密而不枯燥' },
  },

  // === 154–160：音频与声音设计 (7) ===
  154: { kind: 'mechanism', tags: ['声音遮挡', '墙体衰减', '低通滤波'], demo: CUSTOM('sound-occlusion', '开关隔墙观察声波衰减，可选静音试听') },
  155: {
    kind: 'mechanism', tags: ['音频优先级', '声道限流', '防爆音'],
    demo: { engine: 'audio-wave', variant: 'prioritize', channels: ['关键警报 P0', '角色语音 P1', '近处爆炸 P2', '远处雨声 P3'], metric: '最多保留 16 声道', note: '混战时自动裁掉低优杂音，保住关键信息清晰度' },
  },
  156: { kind: 'mechanism', tags: ['音频闪避', '旁白压低', '混音清晰'], demo: CUSTOM('audio-ducking', '人声触发时自动把背景音乐压低 10dB') },
  157: {
    kind: 'mechanism', tags: ['空间音频', 'HRTF定位', '双耳时间差'],
    demo: { engine: 'audio-wave', variant: 'hrtf', channels: ['左耳先达', '右耳微延', '耳廓滤波'], metric: '听声辨位 360°', note: '模拟声音绕过头部的微秒级时间差与频响变化' },
  },
  158: {
    kind: 'mechanism', tags: ['混响分区', '室内外切换', '空间质感'],
    demo: { engine: 'audio-wave', variant: 'reverb', channels: ['开阔草地 0.2s', '木屋客厅 0.7s', '石质教堂 2.8s'], metric: '混响尾音平滑过渡', note: '角色穿过门廊时声音自然染上对应空间反射' },
  },
  159: {
    kind: 'mechanism', tags: ['音高随机', '防机械感', '自然拟真'],
    demo: { engine: 'audio-wave', variant: 'variation', channels: ['基准音高', '+4% 微偏', '-3% 微偏', '音量 ±10%'], metric: '告别机关枪重复', note: '脚步、点击、射击每次播放施加人耳舒适的微扰动' },
  },
  160: {
    kind: 'pattern', tags: ['自适应配乐', '分轨渐变', '情绪联动'],
    demo: { engine: 'audio-wave', variant: 'adaptive', channels: ['探索钢琴轨', '紧张打击轨', '战斗铜管轨'], metric: '按态势无痕叠轨', note: '危险迫近时平滑推入鼓点，无需生硬重开歌曲' },
  },

  // === 161–175：内容创作与增长营销 (15) ===
  161: {
    kind: 'principle', tags: ['好奇心缺口', '点击动机', '标题钩子'],
    demo: { engine: 'narrative-funnel', variant: 'curiosity', steps: ['已知常识', '缺失关键一环', '触发点击求解'], metric: '张力适中不标题党', shape: 'curve' },
  },
  162: {
    kind: 'pattern', tags: ['冷开场', '前三秒', '直奔冲突'],
    demo: { engine: 'timeline-tracks', variant: 'cold-open', tracks: ['跳过客套片头', '第 0 秒抛高潮', '再展开前因'], marker: '3s 留住观众', metric: '流失率明显降低' },
  },
  163: {
    kind: 'pattern', tags: ['悬念环', '完播留存', '回收伏笔'],
    demo: { engine: 'narrative-funnel', variant: 'open-loop', steps: ['开头埋疑问', '中段推进线索', '再抛子问题', '结尾完整回收'], metric: '驱动看到最后', shape: 'loop' },
  },
  164: {
    kind: 'principle', tags: ['因果叙事', '剧本结构', '拒绝流水账'],
    demo: { engine: 'narrative-funnel', variant: 'but-therefore', steps: ['设定起点', '但是遇到转折', '因此被迫行动', '引发新结果'], metric: '替代“然后…然后…”', shape: 'curve' },
  },
  165: {
    kind: 'pattern', tags: ['二次钩子', '防掉线', '节奏重拉'],
    demo: { engine: 'narrative-funnel', variant: 're-hook', steps: ['首段钩子', '注意自然回落', '40% 处抛新转折', '二次拉升完播'], metric: '拯救中段流失谷', shape: 'curve' },
  },
  166: {
    kind: 'pattern', tags: ['内容支柱', '定位清晰', '长期复利'],
    demo: { engine: 'narrative-funnel', variant: 'pillars', steps: ['方法拆解', '真实案例', '行业观察', '产品共创'], metric: '3–4 根稳定主题柱', shape: 'matrix' },
  },
  167: {
    kind: 'principle', tags: ['理想客户', '受众聚焦', '精准表达'],
    demo: { engine: 'narrative-funnel', variant: 'icp', steps: ['全网泛流量', '行业角色', '核心痛点人群', '高付费意愿 ICP'], metric: '宁缺毋滥更易转化', shape: 'funnel' },
  },
  168: {
    kind: 'pattern', tags: ['内容漏斗', 'TOFU', '转化分层'],
    demo: { engine: 'narrative-funnel', variant: 'funnel', steps: ['TOFU 广泛触达', 'MOFU 信任论证', 'BOFU 方案转化'], metric: '三层配比协同', shape: 'funnel' },
  },
  169: {
    kind: 'pattern', tags: ['获客诱饵', '私域沉淀', '交换价值'],
    demo: { engine: 'narrative-funnel', variant: 'lead-magnet', steps: ['高价值工具包', '即时领取体验', '留资进入长期沟通'], metric: '用成品换取信任', shape: 'funnel' },
  },
  170: {
    kind: 'pattern', tags: ['灵感素材库', '结构拆解', '持续积累'],
    demo: { engine: 'narrative-funnel', variant: 'swipe', steps: ['收集爆款案例', '标注钩子结构', '按场景检索', '迁移改写创作'], metric: '从零创作变有谱', shape: 'matrix' },
  },
  171: {
    kind: 'mechanism', tags: ['查询扇出', 'AI搜索', '多维召回'],
    demo: { engine: 'network-flow', variant: 'query-fanout', nodes: ['用户主问题', '子查询 A', '子查询 B', '子查询 C', '汇总引用'], edgeLabel: '并行扇出', metric: 'GEO 覆盖多子意图' },
  },
  172: {
    kind: 'principle', tags: ['信息增量', '原创实测', 'SEO/GEO'],
    demo: { engine: 'narrative-funnel', variant: 'info-gain', steps: ['全网同质复述', '补入一手数据', '独有结论与图表'], metric: '不可替代才被引用', shape: 'pyramid' },
  },
  173: {
    kind: 'verification', tags: ['引用份额', '品牌可见度', 'GEO指标'],
    demo: { engine: 'context-window', variant: 'citation', slots: ['模型回答', '竞品 A 引用', '本站引用 ✓', '竞品 B 引用'], highlightSlot: 2, metric: 'AI 搜索占比指标' },
  },
  174: {
    kind: 'pattern', tags: ['llms.txt', 'AI索引', '开放站点'],
    demo: { engine: 'context-window', variant: 'llms-txt', slots: ['站点概述', '核心章节', 'JSON 数据入口', '许可说明'], highlightSlot: 2, metric: '本项目已自动生成', },
  },
  175: {
    kind: 'pattern', tags: ['结构化标记', 'JSON-LD', '语义可读'],
    demo: { engine: 'context-window', variant: 'schema-markup', slots: ['HTML 展示', 'DefinedTermSet', '搜索引擎', 'AI 摘要理解'], highlightSlot: 1, metric: '机器无歧义解析' },
  },

  // === 176–184：产品设计与文档规范 (9) ===
  176: {
    kind: 'principle', tags: ['沉淀价值', '留存护城河', '长期积累'],
    demo: { engine: 'ui-compare', variant: 'stored-value', beforeTitle: '用完即走无残留资产', afterTitle: '越用越顺手的个人词库与记录', beforeDetail: '迁移成本低，随时流失', afterDetail: '数据、偏好与贡献随时间增值', metric: '驱动自然复访' },
  },
  177: {
    kind: 'pattern', tags: ['协作任务', '社区共创', '开源机制'],
    demo: { engine: 'game-loop', variant: 'quest', nodes: ['发现缺口词', '提交小 PR', '互审合并', '全员共享词库'], metric: '共同推进大目标', highlightIndex: 3 },
  },
  178: {
    kind: 'principle', tags: ['倒金字塔', '结论先行', '阅读效率'],
    demo: { engine: 'narrative-funnel', variant: 'inverted-pyramid', steps: ['核心结论与做法', '关键依据与示例', '补充背景与细节'], metric: '前 2 句给足答案', shape: 'pyramid' },
  },
  179: {
    kind: 'pattern', tags: ['任务分析', '步骤拆解', '用户视角'],
    demo: { engine: 'narrative-funnel', variant: 'task-analysis', steps: ['识别目标', '拆分原子动作', '标出易错点', '设计对应帮助'], metric: '按任务而非菜单写', shape: 'matrix' },
  },
  180: {
    kind: 'principle', tags: ['极简文档', '即做即学', '卡罗尔法则'],
    demo: { engine: 'narrative-funnel', variant: 'minimalism', steps: ['删冗长前言', '直奔真实操作', '附报错恢复指引'], metric: '让用户 3 分钟上手', shape: 'pyramid' },
  },
  181: {
    kind: 'pattern', tags: ['单一数据源', '内容复用', '零分叉'],
    demo: { engine: 'network-flow', variant: 'single-source', nodes: ['权威 JSON 源', '网站 UI', 'llms.txt', 'API 产物'], edgeLabel: '自动派生', metric: '一处改处处准' },
  },
  182: {
    kind: 'pattern', tags: ['主题写作', '模块化文档', '按需检索'],
    demo: { engine: 'narrative-funnel', variant: 'topic-authoring', steps: ['概念解释', '操作步骤', '参考字段', '排错指南'], metric: '每篇独立自足', shape: 'matrix' },
  },
  183: {
    kind: 'principle', tags: ['简化英语', '无歧义表达', '一词一义'],
    demo: { engine: 'narrative-funnel', variant: 'ste', steps: ['剔除装饰副词', '主动短句表达', '统一固定术语'], metric: '可读性与翻译双升', shape: 'curve' },
  },
  184: {
    kind: 'pattern', tags: ['新手引导', '首次体验', 'Aha时刻'],
    demo: { engine: 'ui-compare', variant: 'onboarding', beforeTitle: '上来弹 8 步说明气泡', afterTitle: '10 秒内亲手体验核心交互', beforeDetail: '用户一路猛点跳过依然茫然', afterDetail: '打开即可筛选试玩并复制提示词', metric: '直达核心价值' },
  },

  // === 185–198：字体排版与平面设计 (14) ===
  185: {
    kind: 'visual-style', tags: ['字偶距', '标题工艺', '微调间距'],
    demo: { engine: 'visual-shader', variant: 'kerning', labels: ['AV 光学配平', '消除空隙'], metric: 'Logo 与大标题精修', palette: ['#BE185D', '#9D174D'] },
  },
  186: {
    kind: 'visual-style', tags: ['字距', '眉标排版', '视觉密度'],
    demo: { engine: 'visual-shader', variant: 'tracking', labels: ['大写放宽', '标题收紧'], metric: '+0.08em / -0.025em', palette: ['#BE185D', '#DB2777'] },
  },
  187: {
    kind: 'visual-style', tags: ['行距', '行高', '易读性'],
    demo: { engine: 'visual-shader', variant: 'leading', labels: ['正文 1.65', '标题 1.1'], metric: '基线呼吸节奏', palette: ['#BE185D', '#9D174D'] },
  },
  188: {
    kind: 'pattern', tags: ['字阶', '比例尺', '字体层级'],
    demo: { engine: 'visual-shader', variant: 'type-scale', labels: ['1.25 大三度', '统一阶梯'], metric: '告别随意 px 字号', palette: ['#BE185D', '#F43F5E'] },
  },
  189: {
    kind: 'principle', tags: ['行宽', '阅读舒适', '65ch'],
    demo: { engine: 'visual-shader', variant: 'measure', labels: ['45-75 字符', '防视线迷失'], metric: 'max-w-[65ch]', palette: ['#BE185D', '#9D174D'] },
  },
  190: {
    kind: 'mechanism', tags: ['等宽数字', '防抖动', '数据表格'],
    demo: { engine: 'visual-shader', variant: 'tabular-nums', labels: ['比例数字会抖', 'tabular-nums 稳'], metric: '数字列零横向跳动', palette: ['#BE185D', '#059669'] },
  },
  191: {
    kind: 'visual-style', tags: ['光学字号', '可变字体', '细节清晰'],
    demo: { engine: 'visual-shader', variant: 'optical-sizing', labels: ['font-optical-sizing: auto', '小字更稳'], metric: '按字号自适应笔画', palette: ['#BE185D', '#9D174D'] },
  },
  192: {
    kind: 'mechanism', tags: ['可变字体', '连续字重', '性能'],
    demo: { engine: 'visual-shader', variant: 'variable-fonts', labels: ['wght 200-900', '单文件复用'], metric: '连续轴调节字重', palette: ['#BE185D', '#DB2777'] },
  },
  193: {
    kind: 'visual-style', tags: ['平衡换行', '防孤字', 'CSS 排版'],
    demo: { engine: 'visual-shader', variant: 'text-wrap-balance', labels: ['balance', 'pretty'], metric: '消除单字落单末行', palette: ['#BE185D', '#059669'] },
  },
  194: {
    kind: 'principle', tags: ['寡行孤行', '分页排版', '长文精修'],
    demo: { engine: 'visual-shader', variant: 'widows-orphans', labels: ['分页防断裂', 'widows: 3'], metric: 'PDF 与长文规范', palette: ['#BE185D', '#9D174D'] },
  },
  195: {
    kind: 'visual-style', tags: ['OKLCH', '色彩空间', '亮度一致'],
    demo: { engine: 'visual-shader', variant: 'oklch-color', labels: ['感知均匀', '明度锁定'], metric: '切色相不失对比度', palette: ['#BE185D', '#0284C7'] },
  },
  196: {
    kind: 'principle', tags: ['配色法则', '视觉克制', '色彩比例'],
    demo: { engine: 'visual-shader', variant: 'color-rule-603010', labels: ['主背景 60%', '点缀 10%'], metric: '黄金占比控噪', palette: ['#334155', '#BE185D'] },
  },
  197: {
    kind: 'visual-style', tags: ['微染灰', '中性色', '高级质感'],
    demo: { engine: 'visual-shader', variant: 'tinted-neutrals', labels: ['纯灰生硬', '混入色相'], metric: '温润统一灰阶', palette: ['#475569', '#BE185D'] },
  },
  198: {
    kind: 'pattern', tags: ['垂直韵律', '8pt 网格', '间距系统'],
    demo: { engine: 'visual-shader', variant: 'vertical-rhythm', labels: ['基准步长', '秩序感'], metric: '对齐 8pt 垂直基线', palette: ['#334155', '#BE185D'] },
  },

  // === 199–220：UI/UX 与交互新增 (22) ===
  199: {
    kind: 'visual-style', tags: ['同心圆角', '嵌套容器', '几何细节'],
    demo: { engine: 'ui-compare', variant: 'concentric-radius', beforeTitle: '内外同半径产生月牙畸变', afterTitle: 'R_out = R_in + padding', beforeDetail: '边角缝隙厚薄不均显廉价', afterDetail: '内外圆弧平行贴合如硬件精工', metric: '嵌套圆角对齐公式' },
  },
  200: {
    kind: 'visual-style', tags: ['光学对齐', '图标居中', '视觉重心'],
    demo: { engine: 'ui-compare', variant: 'optical-alignment', beforeTitle: '播放三角严格几何居中', afterTitle: '向右微调 1.5–2px 视觉平衡', beforeDetail: '重心偏左肉眼总觉歪斜', afterDetail: '圆环与三角达到光学稳态', metric: '肉眼重心优先' },
  },
  201: {
    kind: 'mechanism', tags: ['可中断动画', '弹簧响应', '跟手交互'],
    demo: { engine: 'ui-compare', variant: 'interruptible-anim', beforeTitle: '动画锁死播完才响应反向', afterTitle: '中途反手点击立即平滑折返', beforeDetail: '用户连点抽屉时出现阻塞卡顿', afterDetail: '继承当前速度无缝切换目标态', metric: '零输入阻塞感' },
  },
  202: {
    kind: 'pattern', tags: ['撤销优先', '减少打断', 'Toast'],
    demo: { engine: 'ui-compare', variant: 'undo-over-confirm', beforeTitle: '每次归档都弹确认对话框', afterTitle: '立即执行并提示 5 秒撤销', beforeDetail: '高频操作被打断且易顺手乱点', afterDetail: '可逆操作丝滑连贯且安全可控', metric: '少一次弹窗摩擦' },
  },
  203: {
    kind: 'principle', tags: ['触控热区', '44px', '易点性'],
    demo: { engine: 'ui-compare', variant: 'touch-targets', beforeTitle: '仅 16px 图标可点击区域', afterTitle: '透明热区扩至 44×44px', beforeDetail: '移动端或快速点击频繁点空', afterDetail: '视觉保持精致同时大幅降低误触', metric: 'WCAG / iOS 标准' },
  },
  204: {
    kind: 'mechanism', tags: ['延迟加载', '防闪烁', '300ms'],
    demo: { engine: 'ui-compare', variant: 'delay-spinner', beforeTitle: '180ms 快请求也闪一下转圈', afterTitle: '超过 300ms 才淡入加载态', beforeDetail: '短暂闪烁制造廉价卡顿错觉', afterDetail: '快速响应直出结果清爽利落', metric: '消除加载闪屏' },
  },
  205: {
    kind: 'principle', tags: ['表单校验', '即时肯定', '容错体验'],
    demo: { engine: 'ui-compare', variant: 'reward-early', beforeTitle: '刚打首字母就立刻爆红报错', afterTitle: '失焦再报错、改对瞬间变绿', beforeDetail: '打断输入心流让人烦躁紧张', afterDetail: '宽容引导并及时给出正向反馈', metric: '降低填写焦虑' },
  },
  206: {
    kind: 'pattern', tags: ['防呆设计', '约束预防', '表单安全'],
    demo: { engine: 'ui-compare', variant: 'poka-yoke', beforeTitle: '允许填过去日期再弹窗报错', afterTitle: '结构上禁用非法选项与输入', beforeDetail: '靠事后报错补救低级失误', afterDetail: '让错误路径根本无法被选中', metric: '源头消灭低级错' },
  },
  207: {
    kind: 'principle', tags: ['多尔蒂阈值', '400ms', '心流响应'],
    demo: { engine: 'ui-compare', variant: 'doherty-threshold', beforeTitle: '操作等待 1.4s 毫无反馈', afterTitle: '400ms 内响应或立刻预演进度', beforeDetail: '注意力被打断脱离工作心流', afterDetail: '人机节奏紧密联动效率倍增', metric: '< 400ms 心流红线' },
  },
  208: {
    kind: 'principle', tags: ['雅各布定律', '行业惯例', '低学习成本'],
    demo: { engine: 'ui-compare', variant: 'jakobs-law', beforeTitle: '自创反直觉快捷键与导航', afterTitle: '复用 ⌘K / Esc / 回首页惯例', beforeDetail: '新用户每一步都要重新记忆', afterDetail: '无缝迁移既有肌肉记忆零上手阻力', metric: '顺应心智模型' },
  },
  209: {
    kind: 'principle', tags: ['米勒定律', '组块化', '工作记忆'],
    demo: { engine: 'ui-compare', variant: 'millers-law', beforeTitle: '20 项配置平铺成一长列', afterTitle: '拆成 4 个清晰语义分组', beforeDetail: '扫描费劲容易漏看关键选项', afterDetail: '每组 3–5 项瞬间建立全局认知', metric: '5–9 信息组块' },
  },
  210: {
    kind: 'principle', tags: ['泰斯勒定律', '复杂度守恒', '默认自动化'],
    demo: { engine: 'ui-compare', variant: 'teslers-law', beforeTitle: '要用户手填 8 个底层技术参数', afterTitle: '后端自动识别编码与字段映射', beforeDetail: '把系统复杂度转嫁给最终用户', afterDetail: '由工程团队一次性消化固有复杂', metric: '复杂度下沉后端' },
  },
  211: {
    kind: 'principle', tags: ['孤立效应', '视觉焦点', '定价推荐'],
    demo: { engine: 'ui-compare', variant: 'von-restorff', beforeTitle: '三档套餐样式权重完全相同', afterTitle: '仅主推 Pro 档加高亮锚点', beforeDetail: '决策平均分配容易犹豫拖延', afterDetail: '唯一异类自然吸引第一眼注视', metric: '突出主推行动项' },
  },
  212: {
    kind: 'principle', tags: ['美即好用', '视觉信任', '细节工艺'],
    demo: { engine: 'ui-compare', variant: 'aesthetic-usability', beforeTitle: '对齐松散与对比度混乱', afterTitle: '间距、圆角与字阶高度克制', beforeDetail: '用户本能怀疑软件可靠性', afterDetail: '精致秩序先建立专业信任感', metric: '视觉提升宽容度' },
  },
  213: {
    kind: 'principle', tags: ['蔡格尼克效应', '未完成驱动', '进度条'],
    demo: { engine: 'ui-compare', variant: 'zeigarnik-effect', beforeTitle: '空白 0% 引导清单无起点', afterTitle: '预完成第 1 步显示 25% 进度', beforeDetail: '缺乏启动势能容易直接放弃', afterDetail: '未完成状态持续吸引用户补完', metric: '提升引导激活率' },
  },
  214: {
    kind: 'principle', tags: ['序列位置', '首因近因', '导航排序'],
    demo: { engine: 'ui-compare', variant: 'serial-position', beforeTitle: '核心入口埋在列表正中间', afterTitle: '关键功能与 CTA 稳居首尾两端', beforeDetail: '中间项记忆率低最易被跳过', afterDetail: '借首因与近因效应强化召回', metric: '两端记忆最强' },
  },
  215: {
    kind: 'principle', tags: ['峰终定律', '完成反馈', '记忆塑造'],
    demo: { engine: 'ui-compare', variant: 'peak-end-rule', beforeTitle: '任务结束冷冰冰直接消失', afterTitle: '收尾给出高光反馈与下一步', beforeDetail: '平淡或糟糕收尾拉低全盘评价', afterDetail: '用峰值与终点锚定愉悦回忆', metric: '雕琢高光与收尾' },
  },
  216: {
    kind: 'principle', tags: ['目标趋近', '完成率', '里程碑'],
    demo: { engine: 'ui-compare', variant: 'goal-gradient', beforeTitle: '不知道向导还剩几步结束', afterTitle: '直观展示进度与“只差一步”', beforeDetail: '中途缺乏期待易产生流失', afterDetail: '越临近终点用户推进越快', metric: '可视化剩余距离' },
  },
  217: {
    kind: 'pattern', tags: ['命令面板', '⌘K', '键盘效率'],
    demo: { engine: 'ui-compare', variant: 'command-palette', beforeTitle: '点开 4 层嵌套菜单找功能', afterTitle: '⌘K 模糊搜索直达任意操作', beforeDetail: '高频切换依赖鼠标效率低下', afterDetail: '专家用户双手不离键盘秒切', metric: '压缩操作路径' },
  },
  218: {
    kind: 'mechanism', tags: ['悬停意图', '防误触', '下拉菜单'],
    demo: { engine: 'ui-compare', variant: 'hover-intent', beforeTitle: '鼠标刚扫过就乱弹浮层遮挡', afterTitle: '停顿超 120ms 确认意图才展开', beforeDetail: '斜向移鼠屏幕闪烁极易误点', afterDetail: '过滤偶然经过保持界面安静', metric: '消除菜单闪烁' },
  },
  219: {
    kind: 'mechanism', tags: ['直接操纵', '画布拖拽', '所见即所得'],
    demo: { engine: 'ui-compare', variant: 'direct-manipulation', beforeTitle: '打开弹窗手改开始与结束数字', afterTitle: '在时间轴上直接拖拽改时长', beforeDetail: '对象与控制面板割裂不直观', afterDetail: '指哪动哪实时预览空间结果', metric: '操作对象一体化' },
  },
  220: {
    kind: 'verification', tags: ['眯眼测试', '视觉层级', '快速走查'],
    demo: { engine: 'ui-compare', variant: 'squint-test', beforeTitle: '模糊后全页灰成一片分不清主次', afterTitle: '眯眼仍能一眼锁定标题与主按钮', beforeDetail: '元素权重平均缺乏视觉焦点', afterDetail: '层级对比清晰过关方可上线', metric: '3 秒视觉层级检验' },
  },

  // === 221–234：前端与视觉设计新增 (14) ===
  221: {
    kind: 'visual-style', tags: ['便当盒网格', '模块化卡片', '不对称布局'],
    demo: { engine: 'visual-shader', variant: 'bento-grid', labels: ['2×2 主卡', '1×1 辅卡'], metric: '高密度优雅特性区', palette: ['#9A3412', '#EA580C'] },
  },
  222: {
    kind: 'mechanism', tags: ['弹簧物理', '刚度阻尼', '中断回弹'],
    demo: { engine: 'motion-physics', variant: 'spring-physics', labels: ['起点', '过冲', '阻尼', '稳态'], metric: '弹簧物理动效曲线', beforeLabel: '生硬固定时长曲线', afterLabel: '带阻尼与速度继承自然回稳' },
  },
  223: {
    kind: 'visual-style', tags: ['动态排版', '标题主角', '视觉张力'],
    demo: { engine: 'visual-shader', variant: 'kinetic-type', labels: ['缩放 · 位移', '节奏编排'], metric: '文字即视觉主角', palette: ['#9A3412', '#F97316'] },
  },
  224: {
    kind: 'visual-style', tags: ['超椭圆', '曲率连续', '苹果圆角'],
    demo: { engine: 'visual-shader', variant: 'squircles', labels: ['普通圆弧', '平滑 G2'], metric: '温润硬件级圆角', palette: ['#9A3412', '#C2410C'] },
  },
  225: {
    kind: 'pattern', tags: ['容器查询', '@container', '组件自适应'],
    demo: { engine: 'visual-shader', variant: 'container-queries', labels: ['侧栏竖排', '主栏横排'], metric: '按父容器宽度响应', palette: ['#9A3412', '#0E7490'] },
  },
  226: {
    kind: 'visual-style', tags: ['流体字号', 'clamp()', '平滑缩放'],
    demo: { engine: 'visual-shader', variant: 'fluid-type', labels: ['零断点跳跃', 'clamp 线性'], metric: '移动至 4K 丝滑过渡', palette: ['#9A3412', '#D97706'] },
  },
  227: {
    kind: 'verification', tags: ['布局偏移', 'CLS', '性能指标'],
    demo: { engine: 'ui-compare', variant: 'layout-shift', beforeTitle: '图片晚加载导致正文突然下跳', afterTitle: '预留 aspect-ratio 零抖动占位', beforeDetail: '读者正要点击按钮时突然点歪', afterDetail: '布局一次定型守住 Core Web Vitals', metric: 'CLS ≈ 0 稳态体验' },
  },
  228: {
    kind: 'visual-style', tags: ['渐变暗幕', '对比度', '保护遮罩'],
    demo: { engine: 'visual-shader', variant: 'scrims', labels: ['底部渐变', 'WCAG AA'], metric: '花底图白字依然清晰', palette: ['#1E293B', '#EA580C'] },
  },
  229: {
    kind: 'visual-style', tags: ['共享元素', 'View Transitions', '空间连续'],
    demo: { engine: 'timeline-tracks', variant: 'shared-element', tracks: ['封面图映射', '标题位置', '新页内容'], marker: '无缝飞跃过渡', metric: '消除页面硬切割裂' },
  },
  230: {
    kind: 'mechanism', tags: ['滚动联动', 'scroll-timeline', '叙事动效'],
    demo: { engine: 'timeline-tracks', variant: 'scroll-linked', tracks: ['滚动进度', '图层展开', '文字显现'], marker: '绑定滚动条位置', metric: '可控沉浸滚动叙事' },
  },
  231: {
    kind: 'pattern', tags: ['SWR 缓存', '秒开体验', '后台同步'],
    demo: { engine: 'network-flow', variant: 'swr', nodes: ['UI 视图', '本地旧缓存', '源站接口'], edgeLabel: '先显再更新', metric: '二次进入零白屏' },
  },
  232: {
    kind: 'pattern', tags: ['意图预加载', '悬停预拉', '零延迟'],
    demo: { engine: 'network-flow', variant: 'prefetch-intent', nodes: ['悬停触发', '提前拉取', '秒开切换'], edgeLabel: '点击前预热', metric: '悬停 80ms 预加载' },
  },
  233: {
    kind: 'pattern', tags: ['设计令牌', 'CSS 变量', '主题统一'],
    demo: { engine: 'visual-shader', variant: 'design-tokens', labels: ['背景', '描边', '主按钮'], metric: '语义 Token 驱动全站', palette: ['#9A3412', '#2563EB'] },
  },
  234: {
    kind: 'visual-style', tags: ['多层阴影', '内高光', '立体层次'],
    demo: { engine: 'visual-shader', variant: 'layered-shadows', labels: ['柔光阴影', '1px 顶边'], metric: '告别脏黑厚重投影', palette: ['#334155', '#9A3412'] },
  },

  // === 235–254：软件工程与分布式系统新增 (20) ===
  235: {
    kind: 'mechanism', tags: ['背压', '流控', '防雪崩'],
    demo: { engine: 'network-flow', variant: 'backpressure', nodes: ['生产者', '缓冲队列', '慢消费者'], edgeLabel: '反向减速信号', metric: '防止队列爆内存' },
  },
  236: {
    kind: 'pattern', tags: ['熔断器', '降级', '半开探测'],
    demo: { engine: 'network-flow', variant: 'circuit-breaker', nodes: ['调用方', '熔断闸门', '下游服务'], edgeLabel: '快速失败降级', metric: '隔断级联雪崩' },
  },
  237: {
    kind: 'pattern', tags: ['舱壁隔离', '资源池', '故障边界'],
    demo: { engine: 'network-flow', variant: 'bulkhead', nodes: ['核心交易', '报表导出', '异步通知'], edgeLabel: '独立线程池', metric: '非核心不拖累主线' },
  },
  238: {
    kind: 'pattern', tags: ['发件箱模式', '双写一致', '事务消息'],
    demo: { engine: 'network-flow', variant: 'outbox', nodes: ['业务表', 'Outbox 表', '异步投递', '消息队列'], edgeLabel: '同事务落库', metric: '杜绝消息丢失' },
  },
  239: {
    kind: 'pattern', tags: ['Saga 事务', '补偿回滚', '微服务'],
    demo: { engine: 'network-flow', variant: 'saga', nodes: ['扣库存', '支付', '发积分'], edgeLabel: '逆序补偿回滚', metric: '无锁最终一致性' },
  },
  240: {
    kind: 'pattern', tags: ['死信队列', 'DLQ', '异常隔离'],
    demo: { engine: 'network-flow', variant: 'dlq', nodes: ['主队列', '重试 5 次', '隔离 DLQ'], edgeLabel: '毒丸消息旁路', metric: '不阻塞正常消费' },
  },
  241: {
    kind: 'mechanism', tags: ['乐观锁', '版本号', '高并发'],
    demo: { engine: 'state-guard', variant: 'occ', inputLabel: '并发更新请求', gateLabel: 'WHERE version=?', safeLabel: '版本匹配提交', blockedLabel: '冲突拒绝重试' },
  },
  242: {
    kind: 'mechanism', tags: ['悲观锁', '排他锁', '资金扣款'],
    demo: { engine: 'state-guard', variant: 'pessimistic-lock', inputLabel: '高频资金扣减', gateLabel: 'FOR UPDATE 独占', safeLabel: '串行提交释放', blockedLabel: '排队等待解锁' },
  },
  243: {
    kind: 'pattern', tags: ['一致性哈希', '虚拟节点', '缓存分片'],
    demo: { engine: 'network-flow', variant: 'consistent-hashing', nodes: ['Node A', 'Node B', 'Node C'], edgeLabel: '哈希环映射', metric: '扩缩容最小迁移' },
  },
  244: {
    kind: 'pattern', tags: ['CRDT', '无冲突合并', '离线协同'],
    demo: { engine: 'network-flow', variant: 'crdts', nodes: ['端 A 编辑', '任意乱序同步', '端 B 编辑'], edgeLabel: '数学自动收敛', metric: '离线编辑零冲突' },
  },
  245: {
    kind: 'mechanism', tags: ['分布式锁', '租约', 'Fencing Token'],
    demo: { engine: 'state-guard', variant: 'distributed-lock', inputLabel: '多副本调度', gateLabel: 'Lease + Token', safeLabel: '持新令牌执行', blockedLabel: '拦截过期脑裂写' },
  },
  246: {
    kind: 'principle', tags: ['投递语义', '至少一次', '幂等消费'],
    demo: { engine: 'network-flow', variant: 'delivery-semantics', nodes: ['上游重发', '幂等去重键', '等效精准一次'], edgeLabel: '重复消息拦截', metric: '端到端不重复扣' },
  },
  247: {
    kind: 'pattern', tags: ['分区', '分片', '数据库扩展'],
    demo: { engine: 'network-flow', variant: 'sharding-partitioning', nodes: ['单库分区', '跨机分片', '路由层'], edgeLabel: '按需水平拆分', metric: '单库归档 vs 扩写' },
  },
  248: {
    kind: 'verification', tags: ['P99 尾延迟', '性能优化', '扇出放大'],
    demo: { engine: 'test-probe', variant: 'p99-tail', stages: ['均值假象', '捕获长尾', '压低尖刺'], goodLabel: 'P99 稳定可控', badLabel: '1% 慢请求拖垮体验', metric: '紧盯长尾分位' },
  },
  249: {
    kind: 'mechanism', tags: ['冷启动', 'Serverless', '预热实例'],
    demo: { engine: 'test-probe', variant: 'cold-start', stages: ['拉起运行时', '建连预热', '热实例直达'], goodLabel: '核心接口保热', badLabel: '首请求突增尖刺', metric: '削减初始化耗时' },
  },
  250: {
    kind: 'verification', tags: ['高基数指标', 'Prometheus', '可观测性'],
    demo: { engine: 'test-probe', variant: 'high-cardinality', stages: ['标签审计', '剥离 user_id', '转日志/Trace'], goodLabel: '低基数聚合稳定', badLabel: '时序库内存爆炸', metric: '指标与日志分流' },
  },
  251: {
    kind: 'pattern', tags: ['金丝雀发布', '灰度放量', '爆炸半径'],
    demo: { engine: 'network-flow', variant: 'canary-deploy', nodes: ['流量网关', 'v1 稳定组', 'v2 灰度 5%'], edgeLabel: '小步切流观测', metric: '异常秒级止损' },
  },
  252: {
    kind: 'pattern', tags: ['CQRS', '读写分离', '异步投影'],
    demo: { engine: 'network-flow', variant: 'cqrs', nodes: ['写命令', '主库强一致', '读模型视图'], edgeLabel: '异步投影查询', metric: '报表不拖慢交易' },
  },
  253: {
    kind: 'mechanism', tags: ['令牌桶', '漏桶', 'API 限流'],
    demo: { engine: 'network-flow', variant: 'rate-limit-bucket', nodes: ['突发流量', '桶算法限流', '平滑下游'], edgeLabel: '速率整形保护', metric: '稳住服务水位' },
  },
  254: {
    kind: 'verification', tags: ['写偏斜', '快照隔离', '并发陷阱'],
    demo: { engine: 'state-guard', variant: 'write-skew', inputLabel: '同快照改不同行', gateLabel: 'Serializable 校验', safeLabel: '守住全局约束', blockedLabel: '阻止双双请假异常' },
  },

  // === 255–264：安全与隐私工程 (10) ===
  255: {
    kind: 'principle', tags: ['零信任', '持续验证', '微隔离'],
    demo: { engine: 'state-guard', variant: 'zero-trust', inputLabel: '内网/外网请求', gateLabel: '身份+设备+ACL', safeLabel: '每次校验放行', blockedLabel: '拦截伪造内网源' },
  },
  256: {
    kind: 'pattern', tags: ['纵深防御', '多层安全', '冗余防线'],
    demo: { engine: 'state-guard', variant: 'defense-in-depth', inputLabel: '上传与攻击流量', gateLabel: '网关/应用/存储多层', safeLabel: '逐层审查通过', blockedLabel: '纵深任一层截断' },
  },
  257: {
    kind: 'verification', tags: ['威胁建模', 'STRIDE', '安全左移'],
    demo: { engine: 'state-guard', variant: 'threat-modeling', inputLabel: '新功能架构图', gateLabel: 'STRIDE 面推演', safeLabel: '设计期封堵风险', blockedLabel: '暴露未防攻击面' },
  },
  258: {
    kind: 'principle', tags: ['最小权限', 'Token 收敛', '安全底线'],
    demo: { engine: 'state-guard', variant: 'least-privilege', inputLabel: '服务账号与 Agent', gateLabel: '按任务最小授权', safeLabel: '仅限只读必要表', blockedLabel: '禁止 Admin/* 通配' },
  },
  259: {
    kind: 'pattern', tags: ['RBAC', '角色权限', '访问控制'],
    demo: { engine: 'state-guard', variant: 'rbac', inputLabel: '多租户用户请求', gateLabel: '用户→角色→权限', safeLabel: '矩阵校验放行', blockedLabel: '拒绝对越权操作' },
  },
  260: {
    kind: 'verification', tags: ['XSS 防护', '输出转义', 'CSP'],
    demo: { engine: 'state-guard', variant: 'xss-guard', inputLabel: '富文本用户输入', gateLabel: '白名单清洗+CSP', safeLabel: '安全文本转义输出', blockedLabel: '拦截恶意脚本执行' },
  },
  261: {
    kind: 'verification', tags: ['CSRF 防护', 'SameSite', 'Token'],
    demo: { engine: 'state-guard', variant: 'csrf-guard', inputLabel: '跨站写操作请求', gateLabel: 'SameSite+CSRF 票据', safeLabel: '同源合法提交', blockedLabel: '拦截伪造 Cookie 请求' },
  },
  262: {
    kind: 'verification', tags: ['SSRF 防护', 'DNS 校验', '元数据隔离'],
    demo: { engine: 'state-guard', variant: 'ssrf-guard', inputLabel: '外部回调 URL', gateLabel: 'IP 段黑名单解析', safeLabel: '放行公网合法地址', blockedLabel: '封锁 169.254 内网' },
  },
  263: {
    kind: 'verification', tags: ['SQL 注入', '参数化查询', 'OWASP'],
    demo: { engine: 'state-guard', variant: 'sql-injection-guard', inputLabel: '查询筛选参数', gateLabel: '预编译参数绑定', safeLabel: '字面值安全查询', blockedLabel: '阻断语句拼接注入' },
  },
  264: {
    kind: 'pattern', tags: ['密钥管理', '轮换', '防泄露扫描'],
    demo: { engine: 'state-guard', variant: 'secrets-management', inputLabel: 'API Key / 密码', gateLabel: 'Vault 注入+CI 扫描', safeLabel: '环境变量安全轮换', blockedLabel: '阻止硬编码提交仓库' },
  },

  // === 265–281：图形渲染与影视摄影新增 (17) ===
  265: {
    kind: 'visual-style', tags: ['明暗对照', '高反差', '戏剧光影'],
    demo: { engine: 'visual-shader', variant: 'chiaroscuro', labels: ['强反差', '黑色电影'], metric: '12:1 戏剧明暗比', palette: ['#0B090E', '#F59E0B'] },
  },
  266: {
    kind: 'visual-style', tags: ['伦勃朗布光', '三角亮斑', '人像立体'],
    demo: { engine: 'visual-shader', variant: 'rembrandt-lighting', labels: ['45° 主光', '暗侧三角'], metric: '雕塑感人像经典光', palette: ['#121016', '#FBBF24'] },
  },
  267: {
    kind: 'visual-style', tags: ['轮廓光', '边缘勾边', '主体剥离'],
    demo: { engine: 'visual-shader', variant: 'rim-lighting', labels: ['斜后窄光', '剥离暗底'], metric: '发丝与倒角勾边', palette: ['#0E1117', '#60A5FA'] },
  },
  268: {
    kind: 'visual-style', tags: ['有理布光', '实景光源', '真实感'],
    demo: { engine: 'visual-shader', variant: 'practical-lighting', labels: ['台灯暖源', '窗外冷霓虹'], metric: '消除悬浮棚拍假亮', palette: ['#2563EB', '#F59E0B'] },
  },
  269: {
    kind: 'visual-style', tags: ['黄金时刻', '蓝调时刻', '冷暖撞色'],
    demo: { engine: 'visual-shader', variant: 'golden-blue-hour', labels: ['低角暖金', '暮色靛蓝'], metric: '日落前后魔法光线', palette: ['#1E3A8A', '#F59E0B'] },
  },
  270: {
    kind: 'visual-style', tags: ['滑动变焦', '希区柯克', '眩晕镜头'],
    demo: { engine: 'visual-shader', variant: 'dolly-zoom', labels: ['主体大小不变', '背景急拉伸'], metric: '推轨+反向变焦', palette: ['#6D28D9', '#EC4899'] },
  },
  271: {
    kind: 'visual-style', tags: ['移焦', '焦点切换', '视线引导'],
    demo: { engine: 'visual-shader', variant: 'rack-focus', labels: ['前景锐利', '背景接管'], metric: '单镜头内转移重心', palette: ['#6D28D9', '#0EA5E9'] },
  },
  272: {
    kind: 'visual-style', tags: ['分焦镜', '双焦清晰', '惊悚构图'],
    demo: { engine: 'visual-shader', variant: 'split-diopter', labels: ['极近特写', '极远人物'], metric: '半片近摄双锐平面', palette: ['#6D28D9', '#F97316'] },
  },
  273: {
    kind: 'visual-style', tags: ['荷兰角', '倾斜构图', '不安张力'],
    demo: { engine: 'visual-shader', variant: 'dutch-angle', labels: ['倾斜地平线', '15° 失衡'], metric: '传递危机与紧迫感', palette: ['#6D28D9', '#E11D48'] },
  },
  274: {
    kind: 'visual-style', tags: ['甩镜', '急推变焦', '动态模糊'],
    demo: { engine: 'visual-shader', variant: 'whip-pan', labels: ['高速横摇', '反转急推'], metric: '加速剪辑转场节奏', palette: ['#6D28D9', '#14B8A6'] },
  },
  275: {
    kind: 'visual-style', tags: ['变形宽银幕', '水平眩光', '椭圆散景'],
    demo: { engine: 'visual-shader', variant: 'anamorphic-lens', labels: ['2.39:1 画幅', '蓝色拉丝'], metric: '电影级宽银幕光学', palette: ['#090D16', '#38BDF8'] },
  },
  276: {
    kind: 'visual-style', tags: ['移轴摄影', '微缩沙盘', '极窄焦面'],
    demo: { engine: 'visual-shader', variant: 'tilt-shift', labels: ['上下虚化', '窄带锐利'], metric: '真实街景玩具化', palette: ['#6D28D9', '#F59E0B'] },
  },
  277: {
    kind: 'visual-style', tags: ['视觉引导线', '透视汇聚', '空间纵深'],
    demo: { engine: 'spatial-stage', variant: 'leading-lines', labels: ['走廊边缘', '地面光带', '视觉焦点'], metric: '透视线牵引目光', focusNote: '利用透视线条把观众视线直引至画面核心主体。' },
  },
  278: {
    kind: 'visual-style', tags: ['三分法', '井字构图', '呼吸平衡'],
    demo: { engine: 'spatial-stage', variant: 'rule-of-thirds', labels: ['左三分线', '交叉焦点', '留白区'], metric: '黄金交点非居中', focusNote: '主体落于井字交点而非死板正中，留出叙事呼吸感。' },
  },
  279: {
    kind: 'visual-style', tags: ['框中框', '自然画框', '景深层次'],
    demo: { engine: 'spatial-stage', variant: 'frame-in-frame', labels: ['前景门窗', '画内框', '主体聚焦'], metric: '双层画框纵深感', focusNote: '借门窗或前景剪影再套画框，增强窥视与空间层次。' },
  },
  280: {
    kind: 'visual-style', tags: ['变速曲线', '快慢切', '卡点节奏'],
    demo: { engine: 'timeline-tracks', variant: 'speed-ramp', tracks: ['极速推进 4x', '高光慢放 0.3x', '收尾恢复 1x'], marker: '速度平滑衔接', metric: '高燃节奏杀手锏' },
  },
  281: {
    kind: 'visual-style', tags: ['负空间', '刻意留白', '高级呼吸感'],
    demo: { engine: 'spatial-stage', variant: 'negative-space', labels: ['紧凑主体', '40% 留白', '文案落点'], metric: '少即是多视觉聚焦', focusNote: '大面积克制空白突出核心主体，并为标题提供天然落脚点。' },
  },

  // === 282–286：内容创作与增长营销新增 (5) ===
  282: {
    kind: 'principle', tags: ['稀缺性', '限时限量', '决策紧迫'],
    demo: { engine: 'narrative-funnel', variant: 'scarcity', steps: ['真实供给上限', '剩余席位提示', '理性促成决策'], metric: '真实稀缺提升紧迫感', shape: 'funnel' },
  },
  283: {
    kind: 'principle', tags: ['互惠原则', '免费价值', '信任转化'],
    demo: { engine: 'narrative-funnel', variant: 'reciprocity', steps: ['先送干货工具', '建立专业信任', '自然回馈转化'], metric: '先予后取降阻力', shape: 'loop' },
  },
  284: {
    kind: 'principle', tags: ['诱饵效应', '定价锚点', '套餐设计'],
    demo: { engine: 'narrative-funnel', variant: 'decoy-effect', steps: ['基础版', '略逊诱饵档', '主推 Pro'], metric: '对比突出主推性价比', shape: 'matrix' },
  },
  285: {
    kind: 'principle', tags: ['锚定效应', '价格基准', '心理参照'],
    demo: { engine: 'narrative-funnel', variant: 'anchoring-bias', steps: ['高价基准锚', '标准订阅价', '感知超值'], metric: '首见数字定心理价', shape: 'curve' },
  },
  286: {
    kind: 'principle', tags: ['损失厌恶', '痛点量化', '转化文案'],
    demo: { engine: 'narrative-funnel', variant: 'loss-aversion', steps: ['失去痛感 2×', '获得快感 1×', '行动规避流失'], metric: '量化不行动代价', shape: 'curve' },
  },

  // === 287–297：产品设计与文档规范新增 (11) ===
  287: {
    kind: 'pattern', tags: ['JTBD', '待办任务', '用户场景'],
    demo: { engine: 'narrative-funnel', variant: 'jtbd', steps: ['触发情境', '核心待办任务', '理想结果'], metric: '聚焦任务而非堆功能', shape: 'loop' },
  },
  288: {
    kind: 'pattern', tags: ['卡诺模型', '需求分类', '优先级'],
    demo: { engine: 'narrative-funnel', variant: 'kano-model', steps: ['基本型底线', '期望型加分', '兴奋型惊喜'], metric: '科学排定需求路线', shape: 'curve' },
  },
  289: {
    kind: 'principle', tags: ['成功之坑', '最佳实践', 'API 设计'],
    demo: { engine: 'ui-compare', variant: 'pit-of-success', beforeTitle: '默认参数易漏超时与重试', afterTitle: '顺手默认即安全最佳实践', beforeDetail: '新手照搬示例立刻踩进生产坑', afterDetail: '想写错反而需要刻意绕道覆盖', metric: '默认引导正确路径' },
  },
  290: {
    kind: 'pattern', tags: ['逃生舱口', '高阶直通', '可扩展'],
    demo: { engine: 'ui-compare', variant: 'escape-hatch', beforeTitle: '封死在可视化面板无法定制', afterTitle: '极简界面旁保留原始代码入口', beforeDetail: '高级需求卡在能力边界干瞪眼', afterDetail: '新手易上手且高手不封顶', metric: '兼顾极简与自由' },
  },
  291: {
    kind: 'principle', tags: ['低门槛高上限', '工具设计', '成长曲线'],
    demo: { engine: 'narrative-funnel', variant: 'low-floor-high-ceiling', steps: ['3 分钟出作品', '渐进解锁参数', '专业级复杂成品'], metric: '小白与大师通吃', shape: 'pyramid' },
  },
  292: {
    kind: 'verification', tags: ['微小割手感', '体验毛刺', '打磨清单'],
    demo: { engine: 'ui-compare', variant: 'paper-cuts', beforeTitle: '12 处零碎弹窗遮挡与丢失焦点', afterTitle: '逐条清扫毛刺手感顺滑统一', beforeDetail: '单个无害但天天遇到极其磨人', afterDetail: '清光小瑕疵最能赢得真实口碑', metric: '零碎痛点专项清零' },
  },
  293: {
    kind: 'verification', tags: ['摩擦日志', '走查体检', '新手视角'],
    demo: { engine: 'test-probe', variant: 'friction-log', stages: ['零基础启动', '记录犹豫卡点', '定位并修平'], goodLabel: '真实还原每处卡顿', badLabel: '靠团队熟手脑补顺畅', metric: '最高效体验体检' },
  },
  294: {
    kind: 'principle', tags: ['首次价值', 'Aha 时刻', '留存激活'],
    demo: { engine: 'narrative-funnel', variant: 'time-to-value', steps: ['去掉冗长问卷', '内置示例数据', '30 秒跑出高光'], metric: '极限压缩价值到达', shape: 'curve' },
  },
  295: {
    kind: 'principle', tags: ['微文案', '动词前置', '按钮清晰'],
    demo: { engine: 'ui-compare', variant: 'microcopy-verbs', beforeTitle: '含糊按钮“确定 / 好的”', afterTitle: '动词+宾语“导出 PDF”', beforeDetail: '用户不确定点完会发生什么', afterDetail: '一眼明确动作对象与预期结果', metric: '动词前置零歧义' },
  },
  296: {
    kind: 'principle', tags: ['默认配置', '开箱即用', '减负设计'],
    demo: { engine: 'ui-compare', variant: 'sensible-defaults', beforeTitle: '先弹 24 个开关让用户手调', afterTitle: '预配最安全常用默认直接可用', beforeDetail: '90% 用户根本不会去研究参数', afterDetail: '零配置跑出高质量首版结果', metric: '开箱即享最佳默认' },
  },
  297: {
    kind: 'verification', tags: ['内部自用', '吃狗粮', '实战打磨'],
    demo: { engine: 'test-probe', variant: 'dogfooding', stages: ['高频真实场景', '亲身痛感毛刺', '当日迭代修复'], goodLabel: '上线前暴露真别扭', badLabel: '只跑 Demo 演示路径', metric: '实战驱动体验打磨' },
  },

  // === 298–299：音频与声音设计新增 (2) ===
  298: {
    kind: 'mechanism', tags: ['拟音艺术', '动作音效', '临场感'],
    demo: { engine: 'audio-wave', variant: 'foley', channels: ['脚步碎石', '衣料摩擦', '机械回弹'], metric: '消除无声塑料感', note: '为细微物理动作录制精准同步音效，拉满画面触感与临场真实度' },
  },
  299: {
    kind: 'mechanism', tags: ['叙事内声源', '空间衰减', '沉浸声景'],
    demo: { engine: 'audio-wave', variant: 'diegetic-audio', channels: ['黑胶唱片机', '靠近变清晰', '远离自然衰减'], metric: '声源来自画面内部', note: '声音附着于场景内的真实发声体，随镜头距离实时变化音量与质感' },
  },
};
