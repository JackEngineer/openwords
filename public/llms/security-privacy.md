# 安全与隐私工程 (Security & Privacy Engineering)

> 用零信任、纵深防御、威胁建模与 OWASP 防护体系堵死安全漏洞。 共 18 词。

返回索引：[llms.txt](../llms.txt) · JSON：[security-privacy.json](../api/domains/security-privacy.json)
### 零信任安全架构 (Zero Trust Architecture) — `zero-trust-architecture` · `principle`
核心原则「永不信任、始终验证」：哪怕请求来自内网或已有防火墙，每次访问资源仍须校验身份、设备状态与最小权限。
- 对比：避开「拦截伪造内网源」 → 改为「每次校验放行」
- 执行：内部管理接口不要只靠内网 IP 白名单，按 Zero Trust Architecture 为每次服务间调用启用强身份校验与细粒度鉴权。

### 纵深防御 (Defense in depth) — `defense-in-depth` · `pattern`
不把安全押宝在单一防线上，而是从网络、网关、应用校验、数据库权限到审计告警层层设防，单层被破仍可阻断攻击。
- 对比：避开「纵深任一层截断」 → 改为「逐层审查通过」
- 执行：按 defense in depth 审查上传功能：前端校验、服务端魔数检测、隔离对象存储、禁用脚本执行与防病毒扫描多层配合。

### 威胁建模 (Threat modeling) — `threat-modeling` · `verification`
在写代码前系统化推演攻击者可能从哪里入侵、篡改、提权或窃取数据（如 STRIDE 框架），提前在架构期堵死漏洞。
- 对比：避开「暴露未防攻击面」 → 改为「设计期封堵风险」
- 执行：新功能写代码前先做一次轻量 threat modeling：列出所有外部不可信入口、资产边界、潜在攻击面与对应缓解措施。

### 最小权限原则 (Principle of least privilege) — `principle-of-least-privilege` · `principle`
每个用户、API Token、服务账号或 AI Agent 只授予完成当前任务绝对必需的最小权限，绝不图省事直接给 Admin/root。
- 对比：避开「禁止 Admin/* 通配」 → 改为「仅限只读必要表」
- 执行：遵循 principle of least privilege 收敛数据库和云账号权限：只读报表服务只给只读表权限，禁止使用超级管理员密钥。

### 基于角色的访问控制 (RBAC (Role-Based Access Control)) — `rbac-role-based-access-control` · `pattern`
通过「用户→角色→权限」三层映射清晰管理多租户系统权限，避免把散落的 if (isAdmin) 硬编码到业务代码各处。
- 对比：避开「拒绝对越权操作」 → 改为「矩阵校验放行」
- 执行：把散落的硬编码权限判断重构成清晰的 RBAC 权限矩阵，在统一鉴权中间件校验资源级操作权限。

### 跨站脚本攻击防护 (XSS (Cross-Site Scripting)) — `xss-cross-site-scripting` · `verification`
攻击者将恶意脚本注入网页在他人浏览器执行以窃取会话；严格输出转义、禁用不安全 HTML 注入与配置 CSP 即可根治。
- 对比：避开「拦截恶意脚本执行」 → 改为「安全文本转义输出」
- 执行：全面排查富文本和 Markdown 渲染处的 XSS 风险：严格做 HTML 白名单清洗并配置严格的 Content-Security-Policy。

### 跨站请求伪造防护 (CSRF (Cross-Site Request Forgery)) — `csrf-cross-site-request-forgery` · `verification`
诱导已登录用户在不知情下向目标站点发送带 Cookie 的恶意写操作请求；配合 SameSite Cookie 与 CSRF Token 可有效拦截。
- 对比：避开「拦截伪造 Cookie 请求」 → 改为「同源合法提交」
- 执行：为所有基于 Cookie 会话的写操作接口补齐 CSRF 防护：设置 SameSite=Lax/Strict 并校验 Anti-CSRF Token。

### 服务端请求伪造防护 (SSRF (Server-Side Request Forgery)) — `ssrf-server-side-request-forgery` · `verification`
攻击者诱导服务器去请求内网地址或云元数据接口（如 169.254.169.254）窃取凭证；抓取外部 URL 时必须校验解析后 IP 禁访私网。
- 对比：避开「封锁 169.254 内网」 → 改为「放行公网合法地址」
- 执行：网页预览和 Webhook 回调接口做好 SSRF 防护：解析 DNS 后严格禁止访问私网段、回环地址与云厂商元数据 IP。

### SQL 注入防护 (SQL Injection) — `sql-injection` · `verification`
将用户输入直接拼接进 SQL 字符串导致攻击者任意读库删表；100% 使用参数化预编译查询（Parameterized Queries）彻底杜绝。
- 对比：避开「阻断语句拼接注入」 → 改为「字面值安全查询」
- 执行：审计所有动态查询与报表筛选代码，彻底消除字符串拼接 SQL，100% 改为参数化查询与字段名白名单校验。

### 密钥生命周期管理 (Secrets management) — `secrets-management` · `pattern`
严禁把 API Key、数据库密码硬编码进源码或 Git 历史，统一由环境变量/密钥库注入并支持安全轮换与泄露自动扫描。
- 对比：避开「阻止硬编码提交仓库」 → 改为「环境变量安全轮换」
- 执行：规范项目 secrets management：移除所有硬编码凭证、接入密钥管理服务，并在 CI 中加入防密钥误提交扫描。

### 软件物料清单 (SBOM (Software Bill of Materials)) — `sbom-software-bill-of-materials` · `verification`
一份列出软件包含哪些组件、版本和依赖关系的清单。出了漏洞时，可以用它快速判断自己是否用到了受影响的组件，也是软件供应链安全管理的基础资料。
- 对比：避开「黑盒依赖盲区告警」 → 改为「全量传递依赖可溯源」
- 执行：请为 [项目] 生成或审查 SBOM：列出直接依赖和传递依赖、版本，以及如何用它核对已知漏洞。

### 漏洞可利用性交换 (VEX (Vulnerability Exploitability eXchange)) — `vex-vulnerability-exploitability-exchange` · `verification`
用来说明某个已知漏洞在特定产品里是否真的可被利用的信息交换格式。组件清单显示“包含某组件”时，VEX 可以补充说明该漏洞在当前产品中是否受影响，减少无效告警。
- 对比：避开「确认可利用立即阻断」 → 改为「未受影响自动降噪」
- 执行：请结合 SBOM 和 VEX 判断 [漏洞] 在 [产品] 中是否实际受影响，并写明状态和理由。

### 非 root 容器 (Non-root containers) — `non-root-containers` · `pattern`
让容器内进程不以 root 身份运行，从而在容器被攻破时降低对宿主机和其他资源的影响。它是容器镜像和运行配置中的一项基础加固要求。
- 对比：避开「拦截 UID 0 提权风险」 → 改为「UID 1001 隔离运行」
- 执行：请检查 [镜像/部署] 是否以非 root 运行，并改成 Non-root containers：指定用户、文件权限和启动方式。

### 镜像签名 (Image signing) — `image-signing` · `verification`
对容器镜像进行签名，并在部署前验证签名，用来确认镜像来自可信构建、内容没有被替换。它把“这个镜像是谁产出的、有没有被改过”变成可检查的条件。
- 对比：避开「未签名或篡改镜像拦截」 → 改为「可信构建签名通过」
- 执行：请为 [镜像] 设计 Image signing 流程：谁签名、部署前如何验证、验证失败时如何阻止发布。

### 零知识证明 (Zero-Knowledge Proof (ZKP)) — `zero-knowledge-proof-zkp` · `mechanism`
密码学证明机制：证明者能在**完全不泄露任何原始敏感信息**的前提下，向验证者数学级证明“某个陈述为真”（例如：证明我已满 18 岁而不暴露出生日期和身份证号，证明账户余额大于阈值而不暴露总资产，证明 AI 推理用了指定模型而不泄露私有权重）。
- 对比：避开「拒绝明文采集」 → 改为「真值通过零泄露」
- 执行：别再让用户上传完整身份证照片或明文财务流水了，请用 Zero-Knowledge Proof (ZKP)（零知识证明）设计一套「只验证资格为真、绝不留存原始隐私数据」的最小化校验架构。

### 故障关闭 / 默认安全失败 (Fail-closed (Fail-safe defaults)) — `fail-closed-fail-safe-defaults` · `principle`
安全工程铁律：当鉴权服务超时、配置缺失、解析异常或规则库加载失败时，系统必须**默认拒绝访问（Fail-closed）**，而不是为了“不报错”而放行（Fail-open）；宁可短时拒绝合法请求，也绝不在故障窗口裸奔放行所有攻击者。
- 对比：避开「禁止异常放行」 → 改为「故障一律拒绝」
- 执行：请审计这段 [鉴权中间件/权限判断/风控拦截] 代码，排查所有异常 catch 块里悄悄 return true 的 Fail-open 隐患，全部改造成严格的 Fail-closed（故障关闭）模式。

### 攻击面 (Attack surface) — `attack-surface` · `verification`
一个系统所有暴露给潜在攻击者的入口点总和（公开 API、开放端口、文件上传、第三方依赖包、浏览器插件、员工钓鱼入口、AI 提示词注入通道）；安全防御最省钱的第一步不是叠昂贵盾牌，而是持续做**攻击面收敛（Attack Surface Reduction）**——删掉不用的接口、端口、权限与依赖。
- 对比：避开「砍除冗余端口」 → 改为「仅留最小接口」
- 执行：上线前请帮我画一份这个 [Web 应用/AI Agent/微服务] 的 Attack surface（攻击面）清单，逐项标注哪些暴露端口、调试接口、第三方包和上传入口可以直接砍掉收敛。

### 默认安全设计 (Secure by default) — `secure-by-default` · `principle`
产品在开箱即用、用户不做任何额外配置时的初始状态就必须是安全的（如默认开启 HTTPS/MFA、默认私有可见而非公开、强制随机强密码、关闭危险调试模式），绝不把安全责任甩给“让用户自己去设置里勾选高级安全选项”。
- 对比：避开「禁止裸奔默认值」 → 改为「默认私有与加密」
- 执行：请按 Secure by default（默认安全设计）原则审查我们产品的 [新用户注册/项目创建/自托管部署] 默认配置，把所有需要用户手动去关的「默认公开/弱口令/明文日志」全部翻转成开箱即安全。
