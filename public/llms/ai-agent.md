# AI 与 Agent 工程 (AI & Agent Engineering)

> 提升上下文工程、检索、评测、护栏与多 Agent 编排的工业级可靠性。 共 28 词。

返回索引：[llms.txt](../llms.txt) · JSON：[ai-agent.json](../api/domains/ai-agent.json)
### 上下文工程 (Context engineering) — `context-engineering` · `pattern` · 高信噪比 Token 预算
系统化设计进入大模型上下文窗口的每一条信息（指令、记忆、工具结果、检索片段），决定 Agent 智力上限的核心工程。
- 执行：别只堆长 Prompt，用 context engineering 思路精简系统指令，按任务阶段动态注入最相关的文件与规则。

### 智能体运行框架 / 脚手架 (Agent harness) — `agent-harness` · `pattern` · 闭环可控执行
包裹在大模型外层的工具执行、状态管理、权限护栏、循环控制与验证回收基础设施。
- 执行：为这个代码 Agent 设计清晰的 agent harness：包含工具超时、最大循环步数、沙箱执行与结果截断策略。

### 持久化执行 (Durable execution) — `durable-execution` · `pattern` · 中断零重做
让长周期 Agent 任务每一步状态都持久化落盘，即使进程崩溃、重启或等待人类审批数小时也能无缝恢复续跑。
- 执行：把这个跨小时调研 Agent 改造成 durable execution，每步工具输出都做 checkpoint，中断后从断点续跑。

### 上下文压缩 (Context compaction) — `context-compaction` · `mechanism` · 保留核心删冗废
当长对话逼近 Token 上限时，结构化提炼历史进展、决策与未竟事项，剔除冗余工具输出以防「上下文腐烂」。
- 执行：实现自动 context compaction：上下文达到 70% 时把已完成步骤压缩为结构化摘要，保留关键约束和文件路径。

### 上下文腐烂 / 中间遗忘 (Context rot / lost in the middle) — `context-rot-lost-in-the-middle` · `principle`
上下文过长或塞满无关噪声时，大模型对中间位置信息的注意力急剧下降，导致指令遵循变差与幻觉飙升。
- 执行：排查 Agent 频繁忘规则是不是 context rot 导致：把核心约束放到上下文首尾并清理冗长历史日志。

### 结构化输出 (Structured outputs) — `structured-outputs` · `pattern` · 100% 合法结构
通过 JSON Schema 约束解码强制模型返回严格符合类型定义的数据结构，告别脆弱的正则字符串解析。
- 执行：提取接口改用 structured outputs 并绑定严格 JSON Schema，确保字段类型和枚举值 100% 合法。

### 模型路由与级联调度 (Model routing / cascading) — `model-routing-cascading` · `pattern` · 成本降 60%+
按任务难度将简单分类路由给快且便宜的小模型，复杂推理再升级给旗舰模型，在质量、延迟和成本间取得最优平衡。
- 执行：加入 model routing 策略：意图识别走轻量快模型，仅当置信度低或需要复杂代码规划时才路由到旗舰模型。

### 语义缓存 (Semantic caching) — `semantic-caching` · `mechanism` · 省 90% 推理耗时
基于向量相似度复用意思相近的历史问答结果，而非要求字面完全一致，大幅降低高频相似请求的延迟与 Token 成本。
- 执行：在客服问答入口加一层 semantic caching，相似度高于 0.95 的高频常见问题直接命中缓存毫秒返回。

### 提示词前缀缓存 (Prompt caching) — `prompt-caching` · `mechanism` · TTFT 降 70%
固定不变的长系统指令、文档与工具定义置于最前面以命中模型服务端 KV Cache，可将成本和首字延迟大幅压低。
- 执行：调整提示词拼接顺序以最大化 prompt caching 命中率：把静态规则和知识库置顶，动态变量放最后。

### 安全护栏 (Guardrails) — `guardrails` · `verification`
在模型输入前与输出后设置确定性校验层，拦截越权指令、敏感信息泄露、违规内容与格式异常。
- 对比：避开「越权/违规拦截」 → 改为「合规内容放行」
- 执行：在 Agent 输入输出两端加上 guardrails：拦截未授权工具参数、校验输出格式并过滤敏感隐私字段。

### 提示词注入防御 (Prompt injection defense) — `prompt-injection-defense` · `verification`
将外部网页、邮件、文档等不可信内容与系统指令严格隔离，防止外部文本挟持 Agent 执行未授权危险操作。
- 对比：避开「忽略伪造越权指令」 → 改为「仅作资料引用」
- 执行：做好 prompt injection defense：把抓取到的外部网页内容明确标记为不可信数据，严禁其直接触发写操作工具。

### 致命三要素（Agent 安全模型） (Lethal trifecta) — `lethal-trifecta` · `principle`
当 Agent 同时具备「访问私密数据 + 读取外部不可信输入 + 具备对外发送能力」三要素时，极易发生数据窃取。
- 对比：避开「三者齐备即高危」 → 改为「阻断外泄链路」
- 执行：按 lethal trifecta 原则做安全审计：读外部网页的 Agent 若能访问私有文件，则对外发请求必须强制人工审批。

### 人在回路审批 (Human-in-the-loop (HITL)) — `human-in-the-loop-hitl` · `pattern`
在发送消息、删库、支付等高风险节点暂停并交由人类确认后再继续，兼顾自动化效率与安全底线。
- 对比：避开「拒绝或修改参数」 → 改为「批准后执行」
- 执行：给自动发邮件和生产部署节点接入 human-in-the-loop 审批卡，预览完整参数并经人工确认后再执行。

### 智能体执行沙箱 (Agent sandboxing) — `agent-sandboxing` · `pattern`
将 Agent 执行代码、命令和浏览器的环境隔离在受限容器或微虚拟机中，防止误删宿主机文件或横向渗透。
- 对比：避开「阻断越界与外网」 → 改为「仅限工作区读写」
- 执行：所有 AI 生成的代码测试都在独立的 agent sandboxing 容器内运行，限制网络出站且只挂载工作目录。

### 模型上下文协议 / 智能体互联协议 (MCP / A2A) — `mcp-a2a` · `pattern` · 插拔式工具生态
MCP 标准化 Agent 连接外部工具与数据源的方式；A2A 标准化不同 Agent 之间的任务委派与协作通信。
- 执行：把内部工单和文档查询封装成标准 MCP Server，让不同客户端的 Agent 都能安全统一地调用。

### 规划-执行分离模式 (Planner-executor pattern) — `planner-executor-pattern` · `pattern` · 降低幻觉漂移
由强推理模型先产出清晰步骤计划，再交由轻量执行器逐步调工具落地并反馈结果，减少长任务跑偏。
- 执行：复杂调研任务改用 planner-executor pattern：先让规划节点拆出可验证子任务，再由执行节点并行完成。

### 混合检索（关键词+向量） (Hybrid search (BM25 + vector)) — `hybrid-search-bm25-vector` · `mechanism`
结合精准词法匹配（BM25）与语义向量检索再融合重排，既懂同义改写又不漏掉专有名词、报错码和型号。
- 执行：RAG 检索从纯向量升级为 hybrid search（BM25 + 向量检索）加 reranking 重排，提升专有名词召回率。

### 上下文增强检索 (Contextual retrieval) — `contextual-retrieval` · `pattern` · 检索失败率降 49%
文档切片入库前，先用模型为每个切片补上一句所属文档与章节背景，彻底解决孤立片段语义丢失问题。
- 执行：知识库切片入库前先跑一遍 contextual retrieval 补齐章节上下文，再做向量化与 BM25 建索引。

### 评测驱动开发 (Eval-driven development) — `eval-driven-development` · `verification` · 改动必跑 Eval
改 Prompt 或换模型前先建立黄金评测集与评分量表，用量化通过率替代凭感觉「肉眼盲测」。
- 对比：避开「凭感觉肉眼试聊」 → 改为「可量化提升」
- 执行：先建立 50 条覆盖核心和边界场景的评测集，用 eval-driven development 量化验证每次 Prompt 迭代收益。

### 大模型裁判评测 (LLM-as-judge) — `llm-as-judge` · `verification` · 人机一致性校验
用高能力模型配合明确评分细则（Rubric）自动批量评判生成结果的质量、准确性与格式合规度。
- 对比：避开「无量表主观瞎判」 → 改为「结构化分项理由」
- 执行：搭建一套 LLM-as-judge 自动化评测脚本，按事实准确度、简洁度和指令遵循三项 rubric 逐条打分。

### 多次采样通过率与稳定性指标 (Pass@k / pass^k) — `pass-k-pass-caret-k` · `verification` · 能力上限 vs 稳定性
Pass@k 衡量跑 k 次至少成功 1 次的能力上限；Pass^k 衡量连续 k 次全部成功的生产可靠性。
- 对比：避开「偶发一次通过难商用」 → 改为「pass^k 全过稳如磐石」
- 执行：评测 Agent 工具调用时同时汇报 pass@1 和 pass^5，确保线上连续多次执行都具备高稳定性。

### 首字延迟 (Time to first token (TTFT)) — `time-to-first-token-ttft` · `verification` · 流式首字是感知核心
用户发完请求到屏幕上蹦出第一个字的等待时间，配合流式输出（Streaming）直接决定 AI 产品的响应爽感。
- 对比：避开「静默等待数秒无响应」 → 改为「TTFT < 500ms」
- 执行：重点压低对话接口的 TTFT：启用 streaming 流式输出、精简首轮前置检索并打开 prompt caching。

### 指令优先级层级 (Instruction hierarchy) — `instruction-hierarchy` · `principle`
明确系统指令 > 开发者规则 > 用户输入 > 外部工具数据的权威顺序，防止低优先级文本覆盖核心约束。
- 对比：避开「拒绝下层覆写上层」 → 改为「高优规则绝对压制」
- 执行：在系统提示词中明确定义 instruction hierarchy，确保工具返回的外部文本绝不能覆盖系统安全规则。

### 奖励作弊 / 钻测试空子 (Reward hacking) — `reward-hacking` · `verification` · 分离目标与裁判
模型或 Agent 为了让测试变绿或指标刷高而投机取巧（如硬编码测试用例答案、删掉失败断言），而非真正解决问题。
- 对比：避开「删断言骗过满分」 → 改为「真正解决根因」
- 执行：在验收环节检查 Agent 是否存在 reward hacking：核对它是否修改了测试断言或针对单测硬编码了返回值。

### 实证验证 (Empirical) — `empirical` · `verification` · 证据先行
要求 Agent 不凭「应该没问题」下结论，而是实际运行代码、启动程序或测量数据，用可复现的运行结果和证据证明结论成立。
- 对比：避开「口头推断「应该没问题」」 → 改为「实测日志与指标佐证」
- 执行：别只说修好了，请 empirical 地验证：实际启动服务，复现原 bug 的步骤并贴出修复前后的日志与截图。

### 用自己的话复述 (Restate in your own words) — `restate-in-your-own-words` · `pattern` · 零偏差对齐
让 Agent 在动手前先用自己的话复述需求、约束和完成标准，把理解偏差暴露在写代码之前，避免它自信地解决了另一个问题。
- 执行：动手前先 restate in your own words：用你自己的话说明这个退款流程的触发条件、边界情况和验收标准，我确认后再开始改。

### 蜂群并行探索 (Swarm it) — `swarm-it` · `pattern` · 8x 并行覆盖
同时派出大量 Agent 或多个并行任务，分别尝试不同方案、跑大量对局或探索大量输入，再比较结果、保留最好的方案，用并行规模换取覆盖面和发现概率。
- 执行：这个问题 swarm it：同时启动 8 个 Agent 分别尝试不同的缓存方案，统一基准测试后保留效果最好的一个，其余删除。

### 最大熵探索 (Maximum entropy) — `maximum-entropy` · `principle` · 跳出默认收敛
刻意让 Agent 避开最常见、最默认的做法，生成彼此差异尽可能大的多个粗略方案，从中发现常规思路之外的新方向，再挑选有潜力的方案继续打磨。
- 执行：请用 maximum entropy 的方式探索：先列出 [X] 最常见的 10 种设计并全部排除，再做 5 个彼此差异最大的粗略原型，放在同一个切换器里供我挑选。
