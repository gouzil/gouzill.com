---
title: MiniMax Code 论文笔记：Harness Engineering 与 Agent 效率
date: 2026-12-22T00:00:00.000Z
tags:
  - MiniMax Code
  - Agent
  - Harness Engineering
  - LLM
categories:
  - 人工智能
keywords: 'MiniMax Code, Harness Engineering, Agent, Tool Search, PTC, Bunny, 上下文缓存'
description: 从 Token、人的注意力与可复用能力三个层面理解 MiniMax Code 的 Agent 效率优化，并结合源码分析工具发现、程序化调用和多任务协调机制。
cover: /images/minimax-code-cover.webp
---

为什么同一个大模型，换一套 Agent 工具，完成同样任务所消耗的 token 就可能相差数倍？MiniMax Code 的论文将模型外围负责工具调用、上下文管理、任务调度和记忆的工程系统称为 harness，并从三个层面研究效率：机器消耗的 token、开发者投入的注意力，以及可供团队复用的能力。

本文整理自 [MiniMax Code: Harness Engineering for Agent Efficiency](https://arxiv.org/abs/2612.13801)（arXiv:2612.13801v1），结合 [开源实现](https://github.com/MiniMax-AI/minimax-code) 阅读。文中的实验数字及章节、表格编号沿用论文 v1；实验主要基于 MiniMax Code 0.8.0，源码分析固定在文末的 commit 83d6ef8。实现发生变化的地方会注明。示意图和延伸讨论用于帮助理解，论文未做的实验会注明。

## 核心结论

| 关键结论 | 数字 | 出处 |
|---|---|---|
| 8 个 harness 跑同一个 M4，230 题，前六名得分相差 1.31 个百分点 | 56.87%–58.18%（差 1.31 分） | §6.5 表 15 |
| 全部八种 harness 的 raw token 用量差约 2.8 倍 | 每个分配任务 17.35M–48.23M | §6.5 |
| MiniMax Code vs Claude Code | 20.68M vs 48.23M，原始 M4 candidate token −57.1%，加权 token 成本 −55.1% | §6.5 |
| M4 High / Medium 协调 + Flash worker，相比全 M4 委派 | 成本 −55% 到 −77%，质量 0.676–0.689 vs 0.700（点估计） | §4.4 表 10 |
| 协调者减少人的注意力消耗 | 估算的人力时间降到 0.32–0.80 倍 | §4.3 表 9 |
| 有跨模型收益证据的优化 | Tool Search、窗口冻结、紧凑观察、浏览器程序、PTC | §3.3、§6.4 表 14 |
| 随模型能力提升而收益减弱的优化 | 参数修复（M3.1-Flash 3.15%→0.46%，M4 本来就约 0.4%） | §6.4 |

**三条核心原则（§9）**

1. **Harness 成本差距**：模型决定能力天花板，harness 决定成本。修补模型小毛病的补丁会随模型变强而失效；限制重复上下文开销的机制在论文测过的模型上仍有收益。
2. **90/10 角色不对称**：多任务里 worker 吃掉约 90% 的 token，协调者只占约 10%，但它决定约束、验收和何时打断人。因此在可拆分的多任务场景中，论文建议由强模型协调、低价模型执行边界明确的任务。
3. **复用能力的「持有成本悖论」**：装了却很少用的工具和 skill，会在每一次请求里收「上下文税」。只有把持有成本压低，长尾能力生态才划算。

## 1. 问题：为什么要谈效率（§1）

团队每天用 MiniMax Code 开发 MiniMax Code，遇到三种成本：

- **贵**：一个成功任务可能要上百次请求，每次都重读越来越长的上下文。在论文的 162 工具测试配置中，仅内联 MCP 工具定义每次请求就占约 46k token（估算）。
- **累**：agent 能把活干完，但人要反复重申约束、盯进度、在多个会话之间传话。
- **重复**：好的工作流困在一个会话里，下一个同事、下一个仓库从头再来。

论文引用的一个反直觉结果：METR 针对 2025 年初 AI 工具开展的随机试验中，资深开源开发者在熟悉的仓库完成任务所需时间增加了 19%，参与者主观上却认为工具加快了工作。该结果对应当时的工具和受试任务。

## 2. 效率建模（§2）

### 2.1 统一定义

效率 = 被验收通过的工作量 ÷ 消耗的资源。几个要点：

- **总量之比，不是平均比值**：失败的任务分子加 0、分母照算。二元任务用通过数衡量交付价值；部分分任务可以用满分作为严格验收条件，无二元阈值的连续评分任务则同时报告平均质量 Q 与每任务资源消耗（§2.1）。
- 同一模型换 harness 的提升叫 **harness 增益 G**；新旧模型上 G 的比值叫 **I**，用来判断优化会不会被更强模型吸收。

### 2.2 Token 层：重复读取上下文的成本

第 j 次请求的输入 = 系统提示 S + 工具声明 D + 累积历史 H + 本轮输入 u。

假设每轮平均新增 g 个历史 token，单次运行包含 N 轮请求，总输入近似为

`N × (S + D + u) + g × N(N − 1) / 2`

- 静态前缀会被读取 **N 次**
- 累计重复读取历史的 token 量近似按 **N 的平方**增长（g 是每步新增历史量）

单模型实验的加权 token 成本 τ 按未缓存输入、缓存输入、输出分别计权（例如 §3.2、§6.5 使用 1、0.2、4）。多模型组合按各模型实际 API 单价分别计算 Ccost，因此不能把 raw token、加权 token 和 API 费用混用。

论文第 3 章的机制分别针对以下开销。

| 机制 | 压哪一项 |
|---|---|
| Tool Search | 工具声明 D |
| PTC、动作批处理 | 请求次数 N 和每步增长 g |
| 压缩、紧凑感知 | 每步增长 g |
| 压缩窗口内冻结前缀 | 保持重复前缀缓存命中 |

### 2.3 注意力层

人花的时间 A = 各任务的读 + 写 + 任务之间的切换/盯进度/传话（recap）。

- γ = 1 − recap 占比（在任务上的时间比例）
- Y = 工作量 ÷ 在任务上的时间
- 注意力效率 E = 工作量 ÷ A = γ × Y

协调者的作用是把 recap 从人身上拿走（提高 γ），同时不能因为传话失真让 Y 掉下去。

### 2.4 杠杆层

一个可复用能力（skill、plugin、Mini App）的回报 Λ = 累计节省 ÷（制作成本 B + 维护成本 M）。在制作与修订成本固定、单次节省为正时，使用次数超过 (B + M) / 单次平均节省才产生净收益。安装后随请求增长的上下文持有成本需额外计入（§5.3）。

### 2.5 质量门（非常重要）

- 如果允许放弃难题，效率数字会虚高，所以每个优化都必须满足：**新质量 ≥ 旧质量 − ε**
- 默认 ε = 5 个百分点（原生 0–1 尺度为 0.05），阈值实验为 3 个百分点。边界须事先确定，并通过 95% 配对任务 bootstrap 置信区间的下界检验。
- 判定规则（表 2）：质量差的置信区间下界大于 0 且资源消耗不增加，或下界高于 −ε 且资源消耗降低，算有效优化。区间完全落在非劣边界以下且资源降低，属于成本–质量取舍；区间跨越边界时结论未定。
- 实际只有 Tool Search 和 79 题发布门禁事先设定了非劣边界。PTC、感知和协调者等实验报告区间，未建立正式的非劣结论（§8.2）

## 3. Token 效率（§3）

### 3.1 看不见的上下文税

工具定义随连接的服务器增长，而不是随用户目标增长：32 个 MCP 服务器、162 个工具，每次请求约 46,168 token。工具全内联时，工具 schema 占总输入约 60%，加权成本约 40%。

### 3.2 Tool Search 与 Catalog

**怎么做**

- 核心工具（读写文件、搜索、shell）常驻
- 默认直调模式下，扩展工具估算 schema 总量超过 27.5k token 或配置工具数超过 64 个，就整体延迟加载。小窗口还受窗口大小的 15% 上限约束；PTC 模式使用窗口比例阈值。
- 两个发现工具：`tool_search` 用 **BM25**（不是学习型检索）按名字、描述、参数排序；`mcp_invoke` 执行被延迟的工具，走同样的校验、hooks、权限
- 中文查询英文 schema 的 Recall@5 只有 **0.111**（精确名字 24/24 命中），所以每次请求再附一份默认预算为 **2,000 估算 token 的 catalog**

![Tool Search 与 Catalog 的延迟加载机制](./minimax-code-images/catalog_diagram.png)

*图 1：工具发现与 Catalog 的工作方式，服务器名称及工具数为示意。图中的 2k 是默认预算，所示调用链对应直调模式。*

**Catalog 的规则（来自 `catalog.ts`）**

- 按服务器及内置命名空间分组，每个普通组都有表头和工具数；与 Skill 绑定的内置命名空间集中在单独小节，列出对应 Skill 和组信息
- 普通组的工具行要么全部列出，要么仅保留表头。描述取首个非空行，最长 120 字符；Skill 绑定的命名空间需先加载 Skill 获得定义
- 预算分配顺序为内置工具 → 普通命名空间 → 服务器，同类按组的估算 token 成本从小到大。实际渲染顺序为服务器 → 命名空间 → 剩余内置工具，各组按名称排序
- 名称和描述做 JSON 转义，`<>&` 也转义
- 边界情况：表头、固定提示和 Skill 小节也会占预算，因此 2,000 是估算预算而非硬上限；可配置 `catalog: false` 关闭，或用 `catalogBudgetTokens: 0` 让普通组只保留表头。源码还支持 direct call、PTC 及 `mcp_invoke` 三种延迟工具调用形式。

**无损参数修复**：没有内联 schema 时模型更容易传错类型，`mcp_invoke` 先做可逆的类型转换（如数字字符串、被包成对象的数组）。M3.1-Flash 调用错误 3.15% → 0.46%；M4 为 0.41% → 0.31%，DeepSeek-V4.1-Flash-1017 为 0.45% → 0.51%，两者变化均无统计显著性（表 14）。

**结果（M4 直调，表 3）**。主测试集共 42 题，其中 40 题可评分，5 轮共 200 对运行。

| | 全内联 | Tool Search |
|---|---|---|
| 通过率（非劣边界 −5 个百分点） | 88.5% | 93.0% |
| 每会话输入 token | 1,016k | 545k |
| 估算成本 | — | −43.8% |
| 第一次正确调用工具 | 第 2.9 次请求 | 第 3.9 次 |
| 每会话请求数 | 13.3 | 16.8 |
| 每会话调用错误 | 0.13 | 0.26 |

Catalog 消融（搜索无目录 → 有目录）：输入 613k → 545k（约 −11%），加权成本 −11.6%，首次有效工具调用从第 6.3 次请求提前到第 3.8 次。16 题阈值实验（555 对运行，非劣边界 −3 个百分点）的通过率为 84.7% → 87.4%，输入 1,165k → 636k，加权成本 −39.2%。三项测试均通过预设非劣门槛。主测试集通过率差为 +4.5 个百分点，95% CI [−0.5, +10.5]，加权成本变化 95% CI [−64.3%, −25.8%]。

**中途增删工具不破坏缓存**：一个压缩窗口内，工具列表和 catalog 冻结（压缩、模型或前缀变更后重建窗口）；新工具只能搜到，删掉的工具调用时返回「不可用」，变化以追加在末尾的通知告诉模型。在 M4 的 54 对工具变更会话中，前缀字节一致率 0% → 100%，未缓存输入 −95.9%。

### 3.3 PTC：程序化工具调用

**是什么**：模型不再一次调一个工具，而是写一段异步 JavaScript 交给 `run_code`，在沙盒里批量调工具、本地过滤，只把精简结果返回。

- 沙盒是 QuickJS + WebAssembly worker，没有文件系统、网络、进程等全局权限（README：默认开启，`--no-ptc` 关闭）
- 代码里只能通过 `tools.*` 调工具，每次都走校验、hooks、权限审批
- 单个调用失败返回结构化错误值，不抛异常，不会拖垮并行的其他调用
- 工具以 TypeScript 签名呈现（25k–44k 的 JSON Schema 变成 13k–17k）
- 留在顶层不进沙盒的：用户交互、会话控制、加载 skill、`tool_search`、派子 agent
- 切换 PTC 模式会开一个新压缩窗口（一次缓存未命中）

**和「一次并行调多个工具」的区别（讨论整理）**

| | 并行工具调用 | PTC |
|---|---|---|
| 有依赖的多步（A 的结果决定 B 的参数） | 每步回一次模型 | 代码里串起来，一次请求 |
| 调用个数 | 模型必须提前写出每一个 | 循环、条件，运行时才定 |
| 工具输出 | 工具回执进入历史，以后每次重读 | 程序可在沙盒中筛选、聚合，仅返回必要结果 |
| 筛选、聚合 | 靠模型看 | 代码精确完成 |

论文例子：收集 25 条商品记录，PTC 用 3 个程序请求（全程 14 次），逐步调用需要 69 次（全程 93 次）。

**结果（M4，最大推理强度，表 4）**。每任务三轮，得分覆盖所有计划运行（失败计零），资源统计基于完成运行并包含缓存读取，排除 judge。

| | Token | 请求数 | 得分 |
|---|---|---|---|
| 内部编码 150 题 | −23% | −28% | 49.1 → 51.1 |
| GDPval 63 题 | −44% | −36% | 81.9 → 80.2 |

编码得分差 +2.0 分（95% CI [−0.2, +4.7]）；GDPval 得分差 −1.7 分（[−4.6, +0.7]），超时或提前终止的零分运行（开启 4 次、关闭 2 次）解释了大部分下降。两项实验均未预设非劣边界，因此没有正式的非劣结论，论文将 GDPval 结果作为成本–质量取舍报告。

### 3.4 对前缀缓存友好的布局

缓存只能匹配到第一个不同的字节。规则：会变的字段永远不放在不变的前缀前面；MCP 工具列表和 `<available_skills>` 目录在压缩窗口内冻结，变化用末尾通知。

61 个 skill 的回放实验：不冻结时，新增一个 skill 时，系统提示从第 1,068 个 token 起的后续前缀失效，连带历史（表 5）；150k 历史下约多出 120k 加权 token。冻结后系统提示字节不变，只多一条 140–296 token 的通知。

Skill 很多时：每个启用的 skill 都列名字，描述按使用频率（30 天半衰期）、新 skill 保护、内置层级及名称安排预算，默认描述预算为 min(窗口 2%, 5,000) token。源码为受保护 Skill 保留完整描述，普通 Skill 的描述最多 1,024 个 Unicode 码点，名称等固定内容可能使目录超过该预算。25 个到 2,000 个 skill，目录只从 3.1k 涨到 9.6k（128k 窗口）。

### 3.5 压缩与记忆

- **两层控制历史**：执行拆到隔离的任务会话里，协调者从不读原始工具输出；协调者自己异步压缩，需要时再按需检索原文
- **协调者上下文**：超过软线（0.6 × 有效窗口）就在后台总结旧内容，新段的交接摘要和保留文本预算为 min(0.2 × 软线, 25k)。有效窗口为上下文窗口减输出预留（配置最大输出与窗口四分之一的较小值）；下一轮前替换；约束账本独立持久化，避免重建时因摘要丢失约束
- **BEAM 1M 子集（M3.1-Flash）**：在 8 个会话、144 个问题的改编子集上，开启检索时压缩线从 0.95 降到 0.6，主请求成本从默认压缩的 1.03 倍降至 0.74 倍（两者相比约 −28%；相对默认压缩 −26%），得分从 0.62 到 0.65（差 +0.033，95% CI [−0.03, +0.09]）。0.6 阈值关闭检索时得分为 0.47，与默认压缩水平接近。后台压缩成本约为 0.6 阈值主请求成本的 11%–12%；论文估算合计为默认压缩成本的 0.77 倍。资源成本为 3 个会话的影子计费，非公开 BEAM 榜单结果（表 6）

### 3.6 浏览器与电脑操作的紧凑感知

![浏览器与电脑操作的紧凑感知改造前后对比](./minimax-code-images/perception_diagram.png)

*图 2：示意论文图 14–16 的两个案例。图中程序内部的定位器按实时页面重新解析，桌面操作的差异反馈还可伴随截图等回执。对于陌生页面，源码规则要求先观察再编写操作程序。*

**问题**：每点一下就看一次整页或整屏，请求次数 N 和历史增长 g 同时变大。

**四个机制**

1. **浏览器程序**：browser 工具的 `run_script` 在隔离 worker 里跑 Playwright 风格的 JS，一个子目标一段程序（看、做、读回），中间页面留在 worker 里。只把单步浏览器调用包进普通 `run_code` 没用：元素引用一跳页就失效，文字回执也没法循环
2. **紧凑观察**：一行一个可操作元素（引用、角色、名字、关键状态、href），单次 inspect 平均 40.5k → 4.2k 字符。代价：下拉框当前选中值要多查一次
3. **动作批处理 `computer_batch`**：一串点击、输入、等待一次执行，遇到第一个失败就停并报告进度
4. **语义差异反馈**：对已经读取过的窗口执行动作后再次读取，计算前后无障碍快照的增删改元素；回执也可包含截图等信息；`computer_zoom` 只放大目标区域

电脑操作相关的批处理与语义差异反馈以上述论文 §3.6 为依据。指定开源版本可核对电脑操作授权、后端配置及 `computer_zoom` 的接口映射，但在公开目录中未找到论文所述完整桌面操作驱动的实现，因而这部分保持为论文描述。

**结果（M4，表 7）**

| | 得分 | Token/次 | 请求/次 |
|---|---|---|---|
| WebArena Verified 210 道难题 | 81.0 → 82.9 | −40% | −45% |
| OSWorld 2.1（108 题 × 2） | 62.8 → 69.2 | −51% | −45% |

WebArena 的得分来自全部 210 题（通过 170 → 174）；OSWorld 的得分覆盖全部 216 次计划运行（失败计零），资源统计限于使用量完整的 175 对运行、93 个任务。在这些配对运行中，严格满分次数为 56 → 54，但部分分提高带动均分上升。

两个例子：GitLab fork 4 个仓库，132 次请求、15.9M token → 26 次、1.43M（M3.1-Flash）；看实验面板并改 Overleaf 论文，439 次、129.7M → 79 次、16.9M（M4）。

**WebArena 和 OSWorld 是什么**：都是外部基准，不是 MiniMax Code 的组件。WebArena 是自建的电商、后台、论坛、GitLab、地图等真实网站，测网页 agent；Verified 版修正了判分错误。OSWorld 是真实虚拟机里看截图、用鼠标键盘操作软件，脚本检查最终状态。

**如何在实时页面上执行脚本（源码 `browser-core/src/program/`）**

- 定位用「角色 + 显示文字」，如 `getByRole("button", { name: "Fork project" })`，这是人在屏幕上看到的东西，熟悉页面时模型可以尝试依据任务描述和已有 Playwright 经验使用这些定位条件
- 定位器运行时在实时页面上找，自带等待，跳页不失效
- 找不到时返回 `LOCATOR_NOT_FOUND`，有候选时附带页面中接近的元素，便于改写定位器或先观察页面
- 给模型的规则文件写明：陌生页面先花**一段**程序 `page.observe()` 看一次，再写真正的程序；每段程序最多 500 次页面操作

**对模型能力的要求（讨论整理）**：这套机制拿模型能力换 token。M3.1-Flash 开浏览器程序后 raw token −62%，但通过数 170 → 166（118 个留出模板上 96 → 90）；M4 的通过数则为 170 → 174（附录 C.1、表 20）。这些质量差的置信区间包含零。这说明程序化工具调用的收益与模型生成、调试程序的能力有关。对于 0.6B 级小模型，可以考虑关闭 PTC、保留紧凑观察，或者让较强模型承担协调工作。论文未评测 1B 以下的模型，这些是待验证的工程假设。

## 4. 注意力效率（§4）

![协调者与人直接调度任务的对比](./minimax-code-images/coordinator_diagram.png)

*图 3：Bunny 将任务调度、跟进和汇总集中在一个对话入口。图中人力时间为论文 §4.3 根据模拟用户日志换算的估值，登录、付款、提交是委派浏览器与电脑操作的升级边界。*

### 4.1 思路

「注意力」指人的精力，不是模型的 attention。默认用户通过一个叫 **Bunny** 的协调者主对话交互，它负责拆任务、派发、跟进、验收、汇总，只在必须人拍板时打断人。

**四个机制**

1. **任务生命周期的协调权限**：任务的创建、发送、取消、停止、总结工具只有 Bunny 有；浏览器、手机、电脑操作工具不给它，环境交互只在被派出去的任务里发生。约束账本记录用户的修正、生效约束、未决问题，带过期条件和替代关系，压缩不丢；派活时自动注入不超过 500 token 的全局约束
2. **选择性打断**：任务确实需要用户作决定时才打断；对于被派发的浏览器和电脑操作，论文规定登录、付款、提交（发布、发送、购买、删除）三类高风险边界需升级给人；卡住、报错只记在任务上，下次汇报一起说；汇报按 60 秒窗口限流
3. **不阻塞**：每人最多 20 个并发任务，FIFO 排队，等人回答的任务释放名额；Bunny 正在执行一轮时收到的汇报先排队，本轮结束合成一份；投递水位写盘，重启后补投一次，中断的轮次报失败而不悄悄重跑
4. **交付前自检**：论文 §4.1 描述的完成汇报包含目标、逐条完成标准、最终回复和产物路径，回复超过 4,000 token 时保留首尾各 800。指定源码版本已改变普通汇报的裁剪方式（见 §4.5）。独立复核材料由运行时从已保存的目标、标准、回复和产物引用组装

只有一个任务时（K=1），协调者是纯开销。

### 4.2 怎么量「人的精力」

没有真人计时。把展示给人的文字和人要打的字换算成分钟：读 300 token/分钟、写 30 token/分钟、每次切回一个会话 5 秒；再用 45 组参数检验方向是否反转。模拟用户，每种模型与并发配置只运行一次。实验用 16 个二元验收任务计算通过工作量，用另外 8 个 GDPval 连续评分任务报告平均质量；时间与 token 统计覆盖全部 24 个任务。

### 4.3 结果（每组 24 个任务，16 种条件，共 384 次任务评测，表 9）

| 对比 | 并发 3 | 并发 5 |
|---|---|---|
| Flash 协调 + Flash worker vs Flash 单开 | 0.352 倍 | 0.316 倍 |
| M4 协调 + M4 worker vs M4 单开 | 0.803 倍 | 0.667 倍 |
| Flash 协调 + M4 worker vs M4 单开 | 0.600 倍 | 0.509 倍 |

- Bunny 与各自单任务对照的注意力节省方向在 45 组参数下全部一致
- 并发从 3 到 5，协调者组人花的时间基本持平（0.89–1.30 倍），部分单开组涨到 1.4–2.4 倍
- 把多个任务塞进一个对话硬干很不稳定：并发 3 时变成 2.06 倍，并发 5 时 0.36 倍
- Flash 全套协调使用的求解模型 raw token 是单开的 2.00–2.27 倍。并发 3 时，全 M4 Bunny 的 GDPval 均分为 0.7804，对应单开为 0.8571；并发 5 时各 Bunny 组二元任务均为 13/16，GDPval 均分为 0.8028–0.8138。论文仅报告观察值。

### 4.4 模型搭配（表 10，111 题，每题安排四轮）

按论文的 API 列表价计算人民币成本：M4 普通输入 / 缓存读取 / 输出每百万 token 分别为 5 / 0.30 / 20 元，M3.1-Flash 为 1 / 0.10 / 4 元，DeepSeek-V4.1-Flash-1017 按峰值价格 2 / 0.04 / 8 元。Flash 模型均用 High 推理强度。

| 协调者 + worker | 相对成本 | 元/任务 | 质量 |
|---|---:|---:|---:|
| M4 High + M4 Medium | 1.00 | 12.87 | 0.700 |
| M4 High + M3.1-Flash | 0.45 | 5.73 | 0.689 |
| M4 Medium + M3.1-Flash | 0.37 | 4.73 | 0.676 |
| M4 High + DeepSeek-V4.1-Flash-1017 | 0.28 | 3.63 | 0.688 |
| M4 Medium + DeepSeek-V4.1-Flash-1017 | 0.23 | 2.97 | 0.681 |
| DeepSeek-V4.1-Flash-1017 + DeepSeek-V4.1-Flash-1017 | 0.18 | 2.28 | 0.658 |

表 10 为六种搭配的结果。纯 DeepSeek 组合沿用原始在线得分，未执行其他组合使用的 BrowseComp 交付提取重评，得分口径未完全统一。质量均值为点估计，未建立正式等效结论。

协调者模型的选择影响很大：固定 DeepSeek-V4.1-Flash-1017 High worker，在 68 次匹配评估中，M4 Medium 协调者的行为评分为 73.2，DeepSeek-V4.1-Flash-1017 High 为 69.6，M3.1-Flash High 为 65.1（图 21）。论文另行报告了反向组合 DeepSeek-V4.1-Flash-1017 High 协调 + M4 High worker 的相对成本 1.08、质量 0.654，94% 以上 token 仍由 M4 消耗。耦合紧、需求模糊的单线程长任务，论文建议直接用 M4 单开。

### 4.5 Bunny 的实现（源码整理）

![Bunny 协调者及任务会话架构](./minimax-code-images/bunny_arch.png)

*图 4：协调者、任务会话及状态与汇报机制的关系。39 个工具来自指定版本的提示词快照；图中先回复用户、最多自查两轮的规则适用于相应提示词分支，执行工具由具体 agent 配置和权限决定。*

- **身份是一份配置**：`assets/agents/bunny/agent.md` 里 `role: coordinator`、`replyChannel: send_to_user`、`blockOperatorTools: true`、`peerDelivery: queue`、`contextProfile: segment`
- **工具限制做两道**：目录里不给；`local-coordinator-tool-guard.ts` 在执行层再拒一次
- **快照中有 39 个工具**：派活（`assignment_create/send/stop/cancel/summary`）、说话（`send_to_user` 是唯一出口、`ask_user`）、记账（`working_state`、事项 `context.md`、记忆），可通过 task 调用只读 explore、verifier 等子 agent
- **每轮开头的状态块**（`state-block.ts`）：等审批、失败、卡住的任务排前面，然后是近期约定、事项简报。压缩后第一轮给全量，之后只给变化；写进历史，所以也吃得到缓存；读不出的部分会明确写「这一轮读不出」
- **汇报信封**（`bunny-task-report.ts`）：`<task-report>` 字段固定，状态只有完成、失败、停止、等审批、等回答五种。源码中任务描述保留在任务会话，普通报告包含用户原话、完成标准、回复和文件引用；内容里的 `<>&` 转义，防止任务输出中的标签提前结束真实汇报信封
- **普通用户消息的提示词规则**：先通过 send_to_user 回应，任务报告等其他触发类型有专门分支；拿不准时最多自己查两轮就派；按交付物拆；改同一批文件的任务串行派；返工发回原任务；核对必须引用实际读到的证据；默认不开 worktree，修改受版本控制的产品文件或用户要求隔离时才开启

**论文与源码的版本差异**：83d6ef8 的 `report-reply.ts` 和 `coordinator-text/events.ts` 规定，普通报告中有产物时使用 300 token 阈值，无产物时使用 2,000 token 阈值。超限只保留首段（最多 300 估算 token）和全文查看提示。4,000 token、首尾各 800 的规则在独立复核材料的 `finalReply` 中保留。这与论文 §4.1 描述的普通报告预览不同。

### 4.6 被派出去的执行 agent 怎么定义

- `assignment_create` 默认用**用户配置的主 agent**（内置 Mavis 是一种选择）开一个新会话：按其配置及授权提供工具，跑在项目目录或 worktree，使用用户配置的任务模型（这就是 M4 协调 + Flash 干活的实现方式）
- 任务里面主 agent 可以再用 `task` 工具叫内置子 agent：**worker**（能读写，不能再往下派）、**explore**（只读搜索）、**verifier**（只读，给验收结论）
- 内置 worker、explore、verifier 分别有配置目录，包含 `agent.md`（工具白名单和功能开关）、`PERSONA.md` 与 `system-prompt.md.hbs`；Bunny 使用 `system-prompt.md`，各 agent 的文件结构可以不同
- 主 agent 默认自己干，只有大范围扫文件、不重叠的并行活、需要独立第二意见时才往下派；子 agent 的输出只算证据
- `assignment_create` 的 `done_when` 可以带**机器检查**（文件存在、包含、不包含、标题包含），由运行时直接在交付文件上跑，不靠模型自评
- 注意术语：论文说的 worker 指 Bunny 派出的任务会话；源码里叫 `worker` 的是任务内部的子 agent

## 5. 杠杆效率（§5）

- **Mini App**：把一个领域方案打包成带可视界面 + Node 后端的插件，人在界面里操作，agent 通过 skill 和 MCP 工具调用，同一份持久状态。例子：MiniMax Video 的时间线，人直接改片头，agent 批量同步其他字幕卡的样式
- **Plugin**：最小分发单位，可打包 skill、MCP 服务器、hooks、子 agent、Mini App；发布走确定性校验、自动预审、人工 merge request 审查；改一次，所有人下次同步生效
- **持有成本**：装了的能力即使不用，也在每次请求里占上下文。工具 schema 从约 285 token 延迟到约 12 token，在假设单次使用节省 1,000 加权 token、缓存输入权重为 0.2 的示例下，回本所需的最低使用频率降低约 23 倍（从约每 18 次请求用一次，到约每 400 次用一次）。这属于公式推导，非实测回本率
- **[MiniMax Code Stack](https://github.com/MiniMax-AI/mcode-stack)**：团队把自己的工程习惯打包成 skill（何时派子 agent、何时压缩、如何审 agent 写的 diff 等），MIT 开源
- 作者没有报告任何能力的实测 Λ：单次节省需要配对反事实实验，遥测记录安装及工具调用次数，未记录独立完成任务的复用次数，制作所用的人力时间也未按包计量

## 6. 评测（§6）

- **两速迭代**：日常在少量人工审过的诊断用例上快速迭代（轻量 TUI 构建），机制收敛后再上全量和留出集；判分器有版本，旧结果不覆盖
- **12 个公开基准**（表 12，M4，各套件配置与重复次数不同）：Terminal-Bench 2.1 92.13、GDPval 88.33、BrowseComp 87.44、WebArena Verified 82.86、ProgramBench 74.81、OSWorld 2.1 69.21、DRACO 69.36、DeepSWE 68.14、APEX-Agents 48.33、AutomationBench 46.17、Terminal-Bench 4.0 CPU 35.98、Terminal-Bench-Science 0.1 15.24
- **79 题内部通用工作集**：每题三次运行，共 237 次，5 次执行失败按零分计；整体 79.22 分，232 次使用量完整的运行缓存命中率 98.1%；表格类任务 52 题，占加权成本 71.6%（表 13）
- **跨模型迁移**（表 14）：Tool Search 增益 M3.1-Flash 2.02、DeepSeek 1.85、M4 1.87；窗口冻结与模型无关；紧凑观察 + 浏览器程序跨家族都有效；参数修复被新模型吸收
- **8 个 harness 对比（表 15，单次快照）**：同一个 M4 checkpoint、相同任务与评分器，各 harness 使用自己的默认配置。

| Harness | 得分（%） | Raw candidate token/分配任务（M） | 加权成本 τ/分配任务（M） |
|---|---:|---:|---:|
| Claude Code 2.1.280 | 58.18 | 48.23 | 11.16 |
| oh-my-pi 18.2.7 | 57.64 | 23.82 | 6.14 |
| MiniMax Code 0.8.0 | 57.59 | 20.68 | 5.01 |
| OpenCode 1.18.32 | 56.96 | 25.70 | 6.04 |
| Codex 0.153.4 | 56.90 | 21.31 | 5.03 |
| DeepSeek Harness 0.2.0-rc.2 | 56.87 | 24.01 | 6.03 |
| pi 0.80.7 | 54.19 | 17.35 | 4.21 |
| Hermes 0.18.2 | 53.89 | 23.62 | 5.62 |

MiniMax Code 与五个前列对照的配对 95% bootstrap 区间均跨过零，例如相对 Claude Code 为 −0.59 个百分点（[−3.65, +2.46]）。MiniMax Code 和 pi 各有一个尚未完成的任务未计入得分，资源列以全部 230 个分配任务为分母；只统计 M4 网关 candidate token，角色路由的其他模型用量可能未计入。pi 的 raw token 比 MiniMax Code 低 16.1%，得分低 3.40 个百分点。观察点中没有 harness 同时具有更高得分和更低 raw 或加权 candidate token。

## 7. 局限（§8）

- 质量上限就是验收器的上限，验收器的盲区会被继承
- 人的注意力是换算出来的，不是真人计时；模拟用户、单次运行
- 杠杆层只是结构性论证，没有反事实测量
- 只有 Tool Search 和发布门禁事先定了非劣边界，其余只报区间
- WebArena 有 92/210 题涉及 WA60 模板重叠，OSWorld 有 24/108 道诊断任务参与过迭代，不过留出集上节省依然成立
- 价格按某一时点的 API 列表价计算
- 层间取舍（§8.1）：少做校验省 token 但返工多；少问人省精力但可能偏离意图；Flash worker 在耦合紧的任务上可能掉质量

## 8. 延伸讨论：多人协作中的质量保证

### 将协调者接入团队工程流程

论文中的注意力实验主要围绕单个用户与协调者展开。下面是由该设计延伸出的工程讨论：协调者可以接入现有的 Git、CI 和代码审查流程。

| 论文里的机制 | 大项目对应物 |
|---|---|
| 逐条完成标准 | CI：测试、lint、类型检查必须绿 |
| 「提交」必问人 | worker 只能推分支开 PR，merge 归人 |
| 独立复核 | AI 先自审，再走正常人工 code review |
| 约束账本 / AGENTS.md | 团队规范提交进仓库，和代码一起 review |
| 隔离的任务会话 | 每个 worker 独立分支或工作区 |

再加上：按模块边界拆任务，避免并行 worker 改同一批文件；PR 要小；协调者是个人工具，多人在 Git 和 review 层面汇合。

### 如何保证 CI 和验收标准的独立性

需要让验收规则独立于被验收的实现。可考虑以下措施：

- 测试目录、CI 配置、lint 规则加 CODEOWNERS 和分支保护；agent 侧用 hooks 禁止写这些路径
- 测试从需求推导，由人或另一个看不到实现的 agent 先写
- 保留 worker 看不到的隐藏测试
- 用变异测试和属性测试检验测试能否发现错误
- 人的 review 只盯三样：测试改动、接口和数据结构改动、不可逆操作

论文评测的相关做法包括预先冻结评分标准、为部分套件使用确定性脚本判分、保留诊断集外的测试，并承认结果受限于验收器的盲区。BrowseComp 与 DRACO 使用 M4 judge（表 12），所以不能笼统理解为全部确定性判分。

## 附录：源码地图

以下路径基于 [MiniMax Code commit 83d6ef8](https://github.com/MiniMax-AI/minimax-code/tree/83d6ef829e74471eef2ab0adfac9fad361c71967)。

| 主题 | 路径 |
|---|---|
| MCP catalog | [`packages/agent-tools/src/mcp-disclosure/catalog.ts`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/agent-tools/src/mcp-disclosure/catalog.ts) |
| 浏览器程序运行时 | [`packages/browser-core/src/program/`](https://github.com/MiniMax-AI/minimax-code/tree/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/browser-core/src/program)（`errors.ts`、`locator-resolver.ts`） |
| 浏览器程序给模型的规则 | [`packages/local-runtime-v2/assets/agents/mavis/skills/control-in-app-browser/references/browser-programs.md`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/local-runtime-v2/assets/agents/mavis/skills/control-in-app-browser/references/browser-programs.md) |
| Bunny 身份配置 | [`packages/local-runtime-v2/assets/agents/bunny/agent.md`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/local-runtime-v2/assets/agents/bunny/agent.md) |
| Bunny 完整提示词快照 | [`packages/local-runtime-v2/prompt-snapshots/bunny-main-conversation.md`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/local-runtime-v2/prompt-snapshots/bunny-main-conversation.md) |
| 状态块 | [`packages/local-runtime-v2/src/service/coordinator-text/state-block.ts`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/local-runtime-v2/src/service/coordinator-text/state-block.ts) |
| 汇报信封 | [`packages/shared/src/bunny-task-report.ts`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/shared/src/bunny-task-report.ts) |
| 汇报裁剪 | [`packages/local-runtime-v2/src/service/assignment/text-review/report-reply.ts`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/local-runtime-v2/src/service/assignment/text-review/report-reply.ts)、[`packages/local-runtime-v2/src/service/coordinator-text/events.ts`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/local-runtime-v2/src/service/coordinator-text/events.ts) |
| Tool Search 阈值 | [`packages/agent-tools/src/mcp-disclosure/options.ts`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/agent-tools/src/mcp-disclosure/options.ts)、[`plan.ts`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/agent-tools/src/mcp-disclosure/plan.ts) |
| 机器验收 | [`packages/agent-tools/src/desktop/local-assignment-tools.ts`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/agent-tools/src/desktop/local-assignment-tools.ts)、[`packages/local-runtime-v2/src/service/assignment/review-checks/done-checks.ts`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/local-runtime-v2/src/service/assignment/review-checks/done-checks.ts) |
| 协调者工具拦截 | [`packages/agent-tools/src/desktop/local-coordinator-tool-guard.ts`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/agent-tools/src/desktop/local-coordinator-tool-guard.ts) |
| 内置 agent 定义 | [`packages/local-runtime-v2/assets/agents/`](https://github.com/MiniMax-AI/minimax-code/tree/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/local-runtime-v2/assets/agents)（`builtin-agents.json`，worker、explore、verifier 目录） |
| Skill 目录预算 | [`packages/agent-modules/context-manager/src/skill-catalog.ts`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/agent-modules/context-manager/src/skill-catalog.ts) |
| 协调者上下文预算 | [`packages/shared/src/segment-context-budget.ts`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/shared/src/segment-context-budget.ts) |
| 任务排队 | [`packages/local-runtime-v2/src/service/assignment/orchestration/assignment-queue.ts`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/local-runtime-v2/src/service/assignment/orchestration/assignment-queue.ts) |
| PTC QuickJS 运行时 | [`packages/harness/src/agent-host/runner/ptc/quickjs-runtime.ts`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/harness/src/agent-host/runner/ptc/quickjs-runtime.ts) |
| 浏览器程序执行 | [`packages/local-runtime-v2/src/service/browser-use/program/program-executor.ts`](https://github.com/MiniMax-AI/minimax-code/blob/83d6ef829e74471eef2ab0adfac9fad361c71967/packages/local-runtime-v2/src/service/browser-use/program/program-executor.ts) |

图中的服务器名称、工具数量和流程细节为示意。第 8 节属于个人工程讨论，关于小模型的判断也需要额外实验验证。
