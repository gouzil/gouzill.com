---
pageClass: okr-cfr-notes
title: OKR 与 CFR 入门笔记
date: 2026-12-29T00:00:00.000Z
tags: [OKR, CFR, 目标管理, 大模型]
categories: [教程]
description: 智能音箱一周就做好了，家里人会每天用吗？从这个问题出发，聊聊怎么写关键结果、每周看进展，以及大模型能帮上什么忙。
cover: /images/okr-cfr-cover.webp
---

> 一份从零开始的入门笔记，整理自我们关于 OKR / CFR 的几轮讨论，并补充了原始出处、相关论文观点和研究方向。
> 全文以**自己做的 DIY 智能音箱**（ESP32-S3 + 本地大模型）为例。

假设模型部署了，音箱也开口说话了。可一个星期过去，家里人只在第一天试了两次。回头看这个季度的目标，算完成了吗？

![音箱的一个目标、三条关键结果，以及各自可以尝试的行动](/images/okr-cfr-01-okr-structure.webp)

## 目录

| 章节 | 内容 |
| --- | --- |
| [01 OKR 是什么](#part-1) | 定义、来源、结构、对齐 |
| [02 KR 为什么不能写成待办清单](#part-2) | 活动 / 产出 / 结果三层，一个判断法 |
| [03 周期与节奏](#part-3) | 为什么是季度、每周 check-in、怎么打分 |
| [04 CFR：对话、反馈、认可](#part-4) | CFR 是什么、和 OKR 怎么配合、反馈研究的提醒 |
| [05 大模型时代的 OKR](#part-5) | 一周就做完了怎么办、为什么不加 KR |
| [06 最佳实践与自检清单](#part-6) | 按周期整理的 19 条做法 + 一页清单 |
| [07 研究视角与方向](#part-7) | 目标设定理论、副作用、实证研究、AI 与目标设定 |
| [参考文献](#references) | 全部出处与链接 |

### 一句话版本

- **OKR** 管“往哪走、怎么算走到了”：O 给出方向，KR 可衡量、可打分，重点写清想看到的**结果**。
- **CFR** 管“人怎么一起走”：持续的对话、反馈和认可，让 OKR 不变成填完就扔的表。
- **周期**通常是季度（公司另有年度），每周看一眼，季末打分复盘。
- **大模型时代**：干活变快了，等真实反馈的时间未必缩短。可以把 KR 往结果层推、把门槛定得更高，先别急着加条数。

### 引用约定

- 点击正文里的编号可以跳到文末的[参考文献](#references)，再点文献编号就能打开出处。
- 标注 **【笔记观点】** 的段落是本笔记的归纳和判断，不是某篇文献的原话。
- 音箱的延迟、使用次数、看板进度等数字都是举例。第 04 章的反馈图和第 05 章的研究图旁列出了数据出处。第 07 章的折线和象限图用于解释理论。

整理日期：2026-12-29

## 01 OKR 是什么 {#part-1}

### 1.1 定义

OKR 是 **Objectives and Key Results**（目标与关键结果）的缩写，一个目标设定框架 [\[2\]](#ref-2)[\[3\]](#ref-3)。

- **O（Objective）目标**：定性的，回答“我想到达哪里”。要有方向感、让人想去做。
- **KR（Key Results）关键结果**：定量的，回答“我怎么知道自己到了”。要能打分，有数字或明确的验收标准，也要有截止日。

Andy Grove 在《High Output Management》里把它归结成两个问题 [\[1\]](#ref-1)[\[3\]](#ref-3)：

1. **我想去哪里？** → 这就是 Objective
2. **我怎么掌握节奏、知道自己是否在接近？** → 这就是 Key Results

### 1.2 来源

- **20 世纪 70 年代**，Andy Grove 在 Intel 推行这套方法，当时叫 [iMBO](https://www.whatmatters.com/faqs/okr-meaning-definition-example)（Intel 版的目标管理）。John Doerr 作为 Intel 工程师接触到它 [\[2\]](#ref-2)。
- **1999 年**，Doerr 投资 Google。据《Measure What Matters》出版方介绍，同年秋天他把 OKR 介绍给 Larry Page 和 Sergey Brin [\[2\]](#ref-2)。Google re:Work 把这次介绍记在 **2000 年初**，并提到 Google 在接下来的几个季度里试用 [\[3\]](#ref-3)。两个出处对引入时间的记载略有出入。
- **2018 年**，Doerr 出版《Measure What Matters》（中译《这就是 OKR》），在书中介绍配套的 CFR [\[2\]](#ref-2)[\[4\]](#ref-4)。

按 Google re:Work 在 2016 年发布的指南，Google 当时设定**年度和季度** OKR，每季度开全员会分享和打分 [\[3\]](#ref-3)。

### 1.3 结构

![音箱的一个目标、三条关键结果，以及各自可以尝试的行动](/images/okr-cfr-01-okr-structure.webp)

写自己的 OKR 时，可以先给一个 O 配 2–4 条 KR。Google 指南的建议是每个周期 3–5 个 O，每个 O 约 3 条 KR [\[3\]](#ref-3)。行动（要做的事）挂在 KR 下面，可以随时替换。

#### 例子：DIY 智能音箱

**O：让音箱成为家里每天真正会用的语音助手**

- **KR1**　唤醒到回复的延迟 < 1.5 秒
- **KR2**　连续 7 天，每天被使用 ≥ 10 次
- **KR3**　唤醒误触发 < 1 次/天

假设三条都在季末验收。先约定怎么测，比如把延迟记为从唤醒到听见回复首字的时间，取一周内的第 95 百分位数（P95）。使用次数只算家人主动发起的有效对话，排除调试和误触发。误触发按同一周的日均次数算。

**写 O 的小技巧** [\[3\]](#ref-3)：

- 避免“保持、继续、维持”这类不推动新成果的词（如“继续优化”）
- 用能看出终点的说法（如“上线 X 功能”“爬上那座山”）
- 旁观者应该能一眼判断有没有达成

### 1.4 对齐：上层的 KR 常常是下层的 O

![公司目标如何与增长团队、语音团队和个人的目标对齐](/images/okr-cfr-04-alignment.webp)

OKR 的一个作用是**对齐**：每个人都能看到公司在追什么，从而把自己的工作接上去。常见做法是公司先定，团队和个人再定，但不必层层拆死。Google 的经验是自上而下与自下而上混合 [\[3\]](#ref-3)。

注意两点 [\[3\]](#ref-3)：

- 不是每条公司 OKR 都要在每个团队里出现，团队可能只服务其中一条。
- 但每个团队的 OKR 至少要和一条上层 OKR 有关联。

### 1.5 OKR 不是什么

Google re:Work 列得很直白 [\[3\]](#ref-3)：

- **不是绩效考核**：OKR 不等于员工评价。
- **不是共享待办清单**：它定义想要的影响，方法留给团队。
- **不是“照常营业”**：照抄日常工作容易漏掉更重要的事。高优先级的 O 可以跨季度保留，KR 则要随之更新 [\[3\]](#ref-3)。

下一章专门讲第二点。

## 02 KR 为什么不能写成待办清单 {#part-2}

### 2.1 核心原因

**待办只证明你“做了”，不证明目标“达到了”。**

Google re:Work 提醒，KR 应该描述**结果**，而不是**活动**。如果 KR 里出现“咨询、帮助、分析、参与”这类词，它描述的多半是活动 [\[3\]](#ref-3)。

### 2.2 三层：活动、产出、结果

拿音箱来说，ASR 把说的话转成文字，TTS 把回答合成语音。优化这两步时，可以把“我做了什么”和“家人体验到什么”分开看。

![以智能音箱为例，从调参、模型上线到延迟降低和家人每天使用](/images/okr-cfr-02-activity-output-outcome.webp)

| 层 | 问的问题 | 音箱例子 | 适合放哪 |
| --- | --- | --- | --- |
| 活动 | 在做什么？ | 调参、换模型、写代码 | 行动计划 |
| 产出 | 做出了什么？ | 模型部署到 5090、流式 TTS 上线 | 里程碑 |
| 结果 | 世界变了什么？ | 延迟真的 < 1.5 秒、家人每天用 | **KR** |

### 2.3 同一个目标的两种写法

| 写成待办 | 写成结果 |
| --- | --- |
| 部署模型到 5090 | 延迟 < 1.5 秒 |
| 换个更好的唤醒词模型 | 误触发 < 1 次/天 |
| 优化 TTS | 连续 7 天每天用 ≥ 10 次 |

### 2.4 待办写法的三个问题

1. **全打勾 ≠ 成功**：模型部署了、TTS 也优化了，但延迟还是 3 秒，家人照样不用。待办清单显示“100% 完成”，目标却没达成。
2. **锁死了做法**：KR 写成“换唤醒词模型”，你就会去换。但真正的问题也许是麦克风位置，换模型白忙。写成“误触发 < 1 次/天”，你会去找真正的原因。
3. **没法打分，没法复盘**：“优化 TTS”做到什么程度算完？结果型 KR 有数字，季末一看就知道差多少。

**【笔记观点】** 第 2 点是最容易被忽视的：KR 写成结果，等于把“方法”的选择权留给了做事的人，这正是 Google 说的“定义你想看到的影响，让团队自己找方法” [\[3\]](#ref-3)。

### 2.5 一个快速判断法

![先看行动能证明什么，再检查整组关键结果是否足以验证目标](/images/okr-cfr-03-kr-test.webp)

**【笔记观点】** 图里的“全部做完，目标就一定实现吗？”要分两步问 [\[3\]](#ref-3)。

- **看单条**。它能证明什么变化？“优化 TTS”只说明做过一件事，可以挂到某条 KR 下面。“首字延迟 < 400 毫秒”能独立检验，适合作为衡量语音响应的 KR。
- **看整组**。这些 KR 全部达成，能说明 O 基本实现了吗？如果延迟和误触发都降下来了，家里人却一直没用，缺的就是一条衡量实际使用的 KR。单条 KR 只要能直接推动 O，无须独自保证整个目标实现。

再补三个检查：有数字吗？有截止日吗？别人能独立判断达没达到吗？Google 要求完成证据“可获得、可信、容易发现” [\[3\]](#ref-3)。

### 2.6 例外：产出型 KR 什么时候可以接受

Google 自己的示例里也有“上线 xx 功能”这种产出型 KR，并说明这类有明确完成条件的 KR 可以打 0 或 1 分 [\[3\]](#ref-3)。**【笔记观点】** 当“做出来”本身就是瓶颈（比如从没跑通过的硬件链路），产出型 KR 可以暂时接受。但一旦做出来变容易了（见第 05 章），它就应该退回里程碑。

### 2.7 防作弊：配对 KR

只盯一个数字，容易牺牲别的。只压延迟，可能把识别率压坏。给它配一条“识别准确率 ≥ 95%”互相制衡。

这背后是 **Goodhart 定律**。当一个统计规律被用作控制手段时，它往往会失效。Marilyn Strathern 在 1997 年的转述更广为人知，“当一个指标变成目标，它就不再是好指标” [\[10\]](#ref-10)。第 07 章会讲研究里对这个副作用的讨论。

## 03 周期与节奏 {#part-3}

### 3.1 常见节奏

![年度定方向、季度定目标，每周看进展、季末打分复盘](/images/okr-cfr-05-cycle.webp)

- **年度 OKR**（公司级）定大方向。
- **Q1 OKR**（团队或个人）把第一季度要达到的结果写清楚。
  - 每周 check-in，看看 KR 进度，做 CFR 里的对话和反馈。
  - 季末打分、复盘。
- **Q2、Q3、Q4** 各有自己的 OKR，把上一季的复盘结论带进下一季。

在 re:Work 记录的做法里，Google 设定年度和季度 OKR，每季度全员会打分并设定新的 [\[3\]](#ref-3)。Doerr 团队建议 CFR 至少每周一次，而正式的 OKR 讨论按固定节奏（如季度）进行 [\[5\]](#ref-5)。

### 3.2 为什么是一个季度

**太短（比如一个月）可能遇到的问题**

- 结果还没显现就到期了，KR 会退化成“这个月做完哪几件事”，又变回待办清单。
- 定目标、对齐、打分本身有成本，月月做太累。

**太长（比如一整年）也有风险**

- 年初定的目标到年中往往已经过时。
- 容易前松后紧。
- 如果中间不回顾，方向错了可能要一年后才发现。

**三个月是折中**

- 够长：能做出一个可以量化的变化
- 够短：一年有 4 次纠偏机会
- 顺手：和公司季度财报、预算节奏对得上

**【笔记观点】** 以上是实践里的通行理由，不是严格研究出来的最优值。关键变量是“结果多久能被测出来”，下一节和第 05 章展开。

### 3.3 周期不是死的

**【笔记观点】** 可以先试下面几种安排，再根据实际反馈调整。

| 情况 | 可尝试的周期 |
| --- | --- |
| 创业公司、变化快的业务 | 6 周到 2 个月 |
| 按季度规划的团队和个人 | 一个季度 |
| 研发周期长（芯片、药品） | 半年 |

#### 套到音箱例子

“连续 7 天每天用 ≥ 10 次”这种 KR，一个月可能还在调硬件，来不及观察使用习惯。一年又太长，中间可能换了方案。一个季度：前六周把延迟和误触发打下来，后六周看家里人用不用，刚好。

### 3.4 每周 check-in

![每周看板示例，使用次数这项达标信心只有 3 分，优先讨论](/images/okr-cfr-07-checkin-board.webp)

**【笔记观点】** 这是音箱项目的一种开会方式，横条表示当前进度，旁边的分数表示你对季末达标有多大信心。

- 约 15 分钟。
- 每条 KR 标一个信心值（0–10）或红黄绿。
- 时间紧时，**先讨论红的**。绿的可以跳过，黄的如果需要别人帮忙，也要及时提出来。

Doerr 团队特别区分了“复盘（review）”和“打分（grade）”：每周是为了发现偏差并采取行动，而不是每周打分 [\[5\]](#ref-5)。

### 3.5 打分

![挑战型 OKR 平均分可参考 0.6–0.7，承诺型预期拿到 1.0](/images/okr-cfr-06-scoring.webp)

在 Google 的指南里，每条 KR 按 0.0–1.0 打分，再粗略平均成 O 的分数，有时也给不同的 KR 分配不同权重 [\[3\]](#ref-3)：

- **挑战型 OKR 的平均分在 0.6–0.7 是个参考区间**。持续拿满分可能说明目标定低了。分数很低时，也要检查方向、资源和执行情况 [\[3\]](#ref-3)。
- **低分是数据**，用来改进下一轮 OKR [\[3\]](#ref-3)。
- **承诺型 OKR**（比如“季末前上线”）则应该拿到 1.0。Doerr 书中收录的 [Google OKR 手册](https://www.whatmatters.com/resources/google-okr-playbook)明确区分了两类目标 [\[2\]](#ref-2)。Google re:Work 也提醒跨团队依赖时要先弄清对方用的是哪种 [\[3\]](#ref-3)。

比如，上线要满足的验收条件还有一项没过，即使另外两项分数很高，也不能靠平均分宣布上线成功。

打分后真正重要的是三个问题：

1. 为什么是这个分？
2. 哪个假设错了？
3. 下季度带走什么？

### 3.6 中途可以改吗

可以。Google 提到有的团队一个季度会回顾几次，用来吸收新信息、放弃明显做不到的目标、给边缘目标加资源 [\[3\]](#ref-3)。但要说清楚为什么改，不要悄悄删掉做不到的。

## 04 CFR：对话、反馈、认可 {#part-4}

### 4.1 定义

CFR 是 Doerr 在《Measure What Matters》中提出的 OKR“兄弟”机制 [\[2\]](#ref-2)[\[4\]](#ref-4)：

| CFR | 含义 [\[4\]](#ref-4) | 音箱例子 |
| --- | --- | --- |
| **C**onversations 对话 | 关于工作的交流：进展、策略、可能的卡点 | 每周 15 分钟看三个 KR，发现 KR1 卡在 ASR |
| **F**eedback 反馈 | 缩小“现在的行动”和“意图”之间的差距 | 家人说“回答太长”，于是把送到 TTS 的回复改短 |
| **R**ecognition 认可 | 对大小进展的及时、正面的肯定 | 延迟第一次降到 1.2 秒，记一笔，告诉一起折腾的朋友 |

Doerr 把 OKR 和 CFR 放在一起谈**持续绩效管理（Continuous Performance Management）**，让团队在一年一次的绩效评估之外，也能及时讨论进展、调整做法 [\[2\]](#ref-2)[\[4\]](#ref-4)。有的团队用这种方式补足年度评估，[Adobe 则用定期对话取代了年度评估](https://www.whatmatters.com/articles/why-adobe-killed-performance-reviews)。

### 4.2 两者关系

![通过对话了解进展、通过反馈调整做法、通过认可强化有效行为](/images/okr-cfr-08-okr-cfr-loop.webp)

| OKR 管“做什么” | 两者怎么配合 | CFR 管“怎么一起做” |
| --- | --- | --- |
| 定目标 O | ← 对话 | 一对一聊进展 |
| 跟踪 KR | ← 反馈 | 卡点及时说 |
| 季末打分 | 认可 → | 做到了就夸，平时有进展也及时肯定 |

What Matters 给的常见 CFR 问题 [\[5\]](#ref-5)：

- 你的 OKR 进展如何？
- 有什么卡点可能阻止你达成目标？
- 鉴于优先级变化，哪些 OKR 需要修改、增加或删除？

### 4.3 为什么需要 CFR

- **OKR 是黑白的，CFR 给它上色**：OKR 打分只能回答“达成没有”，CFR 能回答“为什么”和“接下来怎么办” [\[4\]](#ref-4)。
- **防止“设完就忘”**：没有持续对话，OKR 往往到季末才被想起来。
- **把 OKR 和绩效考核分开**：把 OKR 得分和奖金直接挂钩，可能让人[刻意降低目标](https://www.whatmatters.com/articles/should-you-connect-okrs-and-compensation-spoiler-alert-no)。CFR 让绩效讨论基于持续的对话，而不是一个分数。

### 4.4 反馈研究的提醒：反馈不是越多越好

![反馈干预元分析的平均效应量为 0.41，超过三分之一的干预降低了绩效](/images/okr-cfr-10-feedback.webp)

Kluger & DeNisi (1996) 的元分析汇总了 607 个效应量、23,663 个观测：反馈**平均**能提升绩效（标准化平均效应量 d = 0.41），但**超过三分之一的反馈干预反而降低了绩效** [\[9\]](#ref-9)。图中 0.41 是全部效应量的平均结果，色块比例只作示意。他们提出的反馈干预理论（FIT）认为，反馈改变了注意力的焦点。当注意力从“任务”被引向“自我”（比如“你这个人不行”），效果就容易变差 [\[9\]](#ref-9)。

**【笔记观点】** 我会把这个发现用在 CFR 的两个地方。

- 反馈要指向**任务和结果**：“流式 TTS 把首字延迟压了 400 毫秒”，而不是“你很厉害”或“你不行”。
- 认可也要具体、关联到 KR，让大家看到哪种行为推动了目标。

### 4.5 CFR 的做法

1. **一对一定期化**：比如每两周一次，成员定议程，经理多听少说。
2. **反馈双向**：不只是经理给成员，成员也给经理。
3. **认可及时、具体**：越接近事件本身越好。对方喜欢公开表扬时，可以在团队里说。
4. **形式不拘**：每周 1:1、月度会、Slack 上的点名表扬都可以，选适合团队的 [\[4\]](#ref-4)[\[5\]](#ref-5)。

## 05 大模型时代的 OKR {#part-5}

### 5.1 问题

现在很多工作被大模型加速了，原本一个季度的 KR 可能一周就做完。那是不是要往上加更多 KR？

**【笔记观点】** 我不建议一做完就加 KR。先看看这一周量的是“产出”还是“结果”。大模型能压缩干活的时间，用户、市场、真实世界给反馈的时间却未必跟着缩短。可以先考虑调整目标的**高度**，再讨论**数量**。

### 5.2 先分清什么被加速了

![以智能音箱为例，从调参、模型上线到延迟降低和家人每天使用](/images/okr-cfr-02-activity-output-outcome.webp)

以这台音箱为例，看看一件事从动手到拿到反馈要等多久。

1. **干活**。写代码、做方案、出稿，大模型可能帮你省下不少时间。
2. **上线 / 交付**。代码早点写完，家人就能早点试用。
3. **真实世界反馈**。用户用不用、留不留、买不买，还得等他们作出选择。试用可以提前开始，但要看连续 7 天的使用习惯，观察窗口仍是 7 天。

几项研究分别测了任务完成量、用时和质量。图里的百分比对应不同指标，不能据此给行业的提效幅度排名。

![客服每小时解决量、咨询任务完成量和用时、编程用时的变化](/images/okr-cfr-11-ai-productivity.webp)

| 研究 | 场景 | 结果 |
| --- | --- | --- |
| Brynjolfsson, Li & Raymond (QJE 2025) [\[16\]](#ref-16) | 5,172 名客服 | 每小时解决的问题数平均 +15%，经验较少、初始技能水平较低的员工获益更多 |
| Dell'Acqua 等 (Organization Science 2026) [\[17\]](#ref-17) | 758 名 BCG 咨询顾问，GPT-4 | 在研究划定的 AI 能力边界内，平均多完成 12.2% 的任务，用时缩短约 25.1%，质量也更高。在边界外的那道管理题上，用 AI 的人反而更容易出错 |
| Peng 等 (2023) [\[18\]](#ref-18) | 95 名开发者，GitHub Copilot | 在成功完成任务的人中，编写 JavaScript HTTP 服务器的平均用时从 160.89 分钟降到 71.17 分钟，缩短 55.8% |

图里的两项“速度”都按**用时缩短的比例**读。咨询实验中，385 人做能力边界内的任务，另 373 人做边界外的任务。25.1% 衡量的是前一组完成前 17 题、进入第 18 题所用时间的降幅 [\[17\]](#ref-17)。编程实验的 55.8% 也只对应这一道题 [\[18\]](#ref-18)。

**【笔记观点】** 上表挑出来的是任务层指标（解决数、完成速度、任务质量）。客服研究还考察了客户的语气、员工学习等变化 [\[16\]](#ref-16)。但这几组数字都不能直接回答“用户会因此多留下来吗？”这正是我希望 KR 能追到的那一层。

### 5.3 音箱例子

- “延迟 < 1.5 秒”：用 Claude Code 调流水线，可能三天就搞定。
- “家人连续 7 天每天用 ≥ 10 次”：再快也要等 7 天，而且第一次试用还可能不达标。

前一条提前完成是好事。对语音团队来说，延迟是个实打实的技术 KR。对“家里人每天都用”这个目标来说，它更像一个阶段性里程碑，后一条才直接检验使用习惯。

### 5.4 为什么不加 KR

- **焦点会散**：OKR 的价值就是“少而精”。Google 的建议是 3–5 个 O、每个约 3 条 KR，更多会导致过度分散 [\[3\]](#ref-3)。加到 10 条，又变回待办清单。
- **没解决根问题**：如果加的新 KR 还是产出型的，下周又做完了。

### 5.5 该怎么调

**【笔记观点】** 下面是几种可以试的做法。图里的周期是示例，选多长要看你想观察的结果。

![结合执行速度与反馈速度，选择适合项目的目标周期](/images/okr-cfr-13-cycle-by-feedback.webp)

1. **把 KR 往结果层推**：从“做出来”推到“有人用、有效果”。
2. **把门槛定高**：以前一个季度做一个音箱，现在可以是“家里三个房间都用上，且每天用 ≥ 30 次”。把省下来的时间用在更多房间里试用，也要确认家人确实需要。这与 Google 的挑战目标思路一致 [\[3\]](#ref-3)。
3. **反馈本身快的，就缩短周期**：如果结果也能一两周测出来（比如线上 A/B 测试），可以试试 6 周周期。**周期跟着“反馈速度”走，不跟着“干活速度”走。**
4. **提前达成可以替换，不叠加**。如果 O 不动、确实还需要新的 KR，可以在每周 check-in 里保留原来的达成记录，和大家商量换一条更难的。Google 也提到团队可以在季度中回顾和调整 OKR [\[3\]](#ref-3)。

### 5.6 一个值得注意的变化

**【笔记观点】** 干活变快后，瓶颈会转移到“做什么”和“做得对不对”。这正是 O 的选择和 CFR 里的反馈要解决的问题，所以它们会变得**更**重要，而不是更不重要。

有两项研究给了旁证：

- Dell'Acqua 等发现，在实验选定的那道 AI 能力边界之外的任务上，用 AI 的顾问更容易给出错误答案 [\[17\]](#ref-17)。**判断“这个任务在不在边界内”成了新的关键能力**，这就是“做得对不对”。
- 一项预注册实验（N = 470，预印本）发现，让大模型根据个人反思代写目标，SMART 质量分明显更高，但人们对目标的归属感和承诺更低。两周后有 **332 人**回访。自己写目标的 169 人里，72.8% 自述对至少两个目标采取过行动。大模型代写组的 163 人里，这个比例是 46.6% [\[19\]](#ref-19)。

![两周后自述对至少两个目标采取过行动的回访者占比，自己写为 72.8%，代写为 46.6%](/images/okr-cfr-12-ai-goal-ownership.webp)

图中的 470 是起始样本量，柱高按回访人数计算。每人最初写下或收到 3 个目标。研究者用模型按 SMART 的五个维度（具体、可衡量、可实现、相关、有时限）给目标打分，另抽取 90 个目标做人工校验。这里衡量的是目标写得怎么样，后面问的是有没有行动，两者都没有直接测量最终达成率 [\[19\]](#ref-19)。

**【笔记观点】** 对 OKR 的启发：可以让大模型帮你**检查** KR 写得好不好（是不是结果型、有没有数字），但 O 和 KR 最好还是你自己定。另一项 CHI 2026 研究也发现，大模型聊天机器人对目标设定的帮助主要来自“引导 + 反馈”，而不是直接给建议 [\[20\]](#ref-20)。

## 06 最佳实践与自检清单 {#part-6}

按 OKR 的一个完整周期来排：定、跑、打分、配套 CFR，最后是大模型时代的补充。

如果只记一条，**少定几个，每周看一眼。**

### 一、定 OKR

1. **先问“这个季度最重要的一件事是什么”**，再写 O。Google 的建议是 3–5 个 O，每个约 3 条 KR [\[3\]](#ref-3)。个人项目可以只选一个 O，配 2–4 条 KR。
2. **O 要让人想做**：“让家里人离不开这个音箱”比“完成音箱 v2”更有力量。避免“保持、继续”这类词 [\[3\]](#ref-3)。
3. **KR 用公式写**：从 X 到 Y，在某日前。
   - 太笼统：提升唤醒准确率
   - 可验收：季末前把日均误触发从 5 次降到 1 次以下
4. **配对 KR 防作弊**：只压延迟，可能牺牲识别率。配一条“识别准确率 ≥ 95%”互相制衡 [\[10\]](#ref-10)。
5. **分清两类 OKR**：承诺型预期 100% 达成，挑战型可参考 60–70% 的平均分 [\[2\]](#ref-2)[\[3\]](#ref-3)。
6. **自下而上至少占一部分**：Google 的经验是上下结合 [\[3\]](#ref-3)。让执行的人参与制定，有助于把一线信息带进讨论。

### 二、跑 OKR

7. **每周 check-in** [\[5\]](#ref-5)。可以试试用 15 分钟，给每条 KR 标信心值或红黄绿，优先讨论红的。

![每周看板示例，使用次数这项达标信心只有 3 分，优先讨论](/images/okr-cfr-07-checkin-board.webp)

8. **公开透明**：所有人的 OKR 互相可见，容易发现重复和依赖 [\[3\]](#ref-3)。
9. **中途可以改，但要说清楚为什么** [\[3\]](#ref-3)：环境变了就改 KR，不要硬撑，也不要偷偷删掉做不到的。

### 三、打分与复盘

10. **0–1 打分**，季末每条 KR 一个分数 [\[3\]](#ref-3)。重要的是三个问题：为什么是这个分？哪个假设错了？下季度带走什么？
11. **把 OKR 打分和绩效、奖金分开**。直接挂钩可能诱使人定保守目标，见第 4.3 节 [\[3\]](#ref-3)。
12. **挑战型 OKR 连续满分**，看看目标是不是定低了。连续很低，检查目标是否现实、方向是否合适 [\[3\]](#ref-3)。

### 四、CFR 配套

13. **一对一定期化** [\[4\]](#ref-4)[\[5\]](#ref-5)。可以每一到两周一次，成员定议程，经理多听少说。
14. **反馈要具体、指向任务**：“你那个流式 TTS 方案把首字延迟压了 400 毫秒”比“干得不错”有用得多。指向“人”而非“任务”的反馈更容易适得其反 [\[9\]](#ref-9)。
15. **认可要及时、具体、关联到 KR**，适合时可以公开表扬 [\[4\]](#ref-4)。

### 五、大模型时代加几条

16. **KR 优先写结果层**。产出层的东西（写完、上线）通常当里程碑，例外见第 2.6 节。
17. **周期跟反馈速度走**：结果两周能测出，可以试 6 周周期。测不出，就先用季度。
18. **提前达成可以替换，不叠加**，保留原记录。
19. **把省下来的时间花在“选对 O”上**：做得快了，做错方向的代价反而更大。目标自己定，用大模型来检查 [\[19\]](#ref-19)[\[20\]](#ref-20)。

> 第 16–19 条是本笔记的归纳 **【笔记观点】**，依据见第 05 章。

### 一页自检清单

- ☐ 只选少数几个 O（团队可参考 3–5 个）
- ☐ 每条 KR 有数字或明确的验收标准，也有截止日
- ☐ 每条 KR 都推动目标，整组 KR 都过了“全做完，目标基本实现吗？”的测试
- ☐ 有配对 KR 防作弊
- ☐ 标清楚哪些是承诺型、哪些是挑战型
- ☐ 定好了每周 check-in 的时间
- ☐ 和绩效考核分开
- ☐ O 和 KR 是自己（团队）定的，大模型只做检查

## 07 研究视角与方向 {#part-7}

OKR 本身在学术界的研究不多，2024 年的一项系统映射研究按其检索和筛选标准纳入了 47 篇文献，并认为 OKR 的使用“在理论层面缺乏记录” [\[15\]](#ref-15)。但它背后的几块理论积累很深：目标设定、挑战目标、反馈、指标失真。这一章按主题整理主要观点，最后列一些开放的研究方向。

### 7.1 目标设定理论：OKR 的理论地基

**Locke & Latham** 总结了 35 年的实证研究 [\[6\]](#ref-6)：

- **具体且有难度的目标**，通常比“尽力而为”式的模糊目标带来更高的绩效。
- 在没有达到能力上限、仍愿意为目标投入的条件下，研究观察到目标难度与绩效呈近似线性的正相关。
- 目标通过几种机制起作用：引导注意力、调动努力、增加坚持、促使人寻找策略。
- 效果受几个因素调节：对目标的**承诺**、**反馈**、任务复杂度、能力。

![目标难度与绩效的关系示意，超过能力上限后绩效可能下降](/images/okr-cfr-09-goal-difficulty.webp)

图中虚线右侧画的是一种风险。超过能力上限或不再承诺目标时，绩效可能停滞或下降。折线的斜率和拐点都没有对应的实测数值 [\[6\]](#ref-6)[\[7\]](#ref-7)。

**【笔记观点】** 对应到 OKR，可以这样理解。

- “KR 要可衡量”对应“具体”。
- “挑战型 OKR 拿 0.6–0.7”对应“有难度”。
- “每周 check-in”对应“反馈”这一调节因素。
- “自下而上参与制定”对应“承诺”。

Google re:Work 的 OKR 指南开篇引用了这篇综述 [\[3\]](#ref-3)。0.6–0.7 是 Google 的打分经验，不能从目标设定理论直接推导出来。

### 7.2 副作用：目标也会“失控”

**Ordóñez、Schweitzer、Galinsky & Bazerman (2009)《Goals Gone Wild》** [\[7\]](#ref-7) 认为目标设定的好处被夸大了，系统性的危害被忽视。他们列出的副作用：

- **视野变窄**：只盯目标，忽略目标之外的重要领域。
- **风险偏好扭曲**：为了达标而冒不该冒的险。
- **不道德行为增加**：造假、走捷径。
- **抑制学习**。
- **侵蚀组织文化、削弱内在动机**。

**Goodhart 定律和 Campbell 定律** [\[10\]](#ref-10) 都关心指标失真。前者关心统计规律被拿来做控制时可能失效，后者还提醒我们，指标越被用于社会决策，操纵指标的压力就越大，甚至会扭曲原本想观察的过程。

**【笔记观点】** 用 OKR 时，可以这样降低风险。

- 配对 KR（互相制衡）。
- 和奖金脱钩（降低造假动机）。
- 低分被视为数据而非失败（降低冒险和作弊的压力）[\[3\]](#ref-3)。
- CFR 的对话（让数字背后的“为什么”被看见）。

### 7.3 挑战目标的悖论

![近期表现和冗余资源如何影响组织采用挑战目标的意愿与承受能力](/images/okr-cfr-14-stretch-paradox.webp)

**Sitkin 等 (2011)** [\[8\]](#ref-8) 研究组织追求“看似不可能”的挑战目标，提出一个权变框架：

- 有**冗余资源**、且**近期表现好**的组织，最可能从挑战目标中获益（有余力承担风险、有信心）。
- 但这类组织往往最不愿冒险。
- 反而是资源紧张、近期表现差的组织，最容易被挑战目标吸引，却最承受不起失败。

这个理论框架提出的悖论是，挑战目标**最吸引那些最承受不起其风险的组织** [\[8\]](#ref-8)。这里的挑战目标指看似不可能、连实现路径都不明确的目标，不能直接套用到所有有点难的 KR 上。

**【笔记观点】** 我会把这个提醒用在个人 OKR 上：手头很紧、已经落后的时候，最想定一个“翻身”的大目标，但这时更该定承诺型 OKR 先稳住。

### 7.4 OKR 的实证研究（主要在软件团队）

| 研究 | 方法 | 主要发现 |
| --- | --- | --- |
| Stray, Moe 等 (HICSS 2022) [\[11\]](#ref-11) | 大规模分布式敏捷项目中两个团队，17 次访谈 + 会议观察 | OKR 促进了知识共享、帮助团队对齐目标、提供跨团队视角。但需要支持成员**写好 KR** |
| Stray, Gundelsby, Ulfsnes & Moe (ICSSP 2022) [\[12\]](#ref-12) | 大规模敏捷场景，访谈 + 文档 + 问卷 | 梳理了 OKR 在敏捷团队中发挥作用和受限的情境 |
| ICSE 2024 SEIP [\[13\]](#ref-13) | 大型跨国软件公司：47 人访谈 + 4,000 余名工程师中 512 份问卷 | 无论用什么工具，设定、跟踪、度量目标都是“苦活”。**中层管理**是把高层目标翻译成可执行工作的关键。工程师的态度和信念对框架能否奏效很重要 |
| HICSS 2025 [\[14\]](#ref-14) | 一家金融科技公司 | 识别了 6 个挑战和 6 个促进因素。充分培训和“周一承诺（Monday Commitments）”这类具体做法有助于落地 |

**【笔记观点】** 这几项研究反复提到，写好 KR、把目标讲清楚都很难。OKR 是否起作用，很大程度上取决于“人”的部分，也就是 CFR 那一侧。这些是从软件团队案例里得到的启发，研究没有单独检验 CFR 的因果效果。

### 7.5 AI 与目标设定（2023–2026 新方向）

#### (a) 大模型帮人写目标：质量高了，动机低了

- **Optimized but Unowned (arXiv 2026)** [\[19\]](#ref-19)：预注册实验 N = 470。大模型写的目标 SMART 质量更高，但心理归属感、承诺和感知重要性都更低。两周后 332 名回访者中，自述对至少两个目标采取过行动的比例，自己写的组为 72.8%，大模型代写组为 46.6%。**归属感而非目标质量**中介了所有动机结果。自我效能感低的人（最可能求助 AI 的人）归属感下降最多。
- **CHI 2026** [\[20\]](#ref-20)：N = 543 的随机对照实验，比较聊天机器人的“引导、建议、反馈”三种功能。引导已经有帮助，**加上反馈**才让机器人真正有效。自适应建议的效果较弱。它提高了目标质量，但完整功能组相较对照组并未显著提高目标承诺。
- **ChatGPT vs. Experts（2025 年在线发表，2026 年刊出）** [\[21\]](#ref-21)：生成式 AI 写出的单个目标大多可用，但**一整组目标**问题很大：包含非必要项、遗漏重要项、彼此冗余，而且倾向于把“手段”写成“目标”。这和“KR 写成待办”很相似。

#### (b) 用 OKR 组织 AI 智能体

- **OKR-Agent (arXiv 2023)** [\[22\]](#ref-22)：用层级化的 O 和 KR 来分解任务、分配多个智能体，并做多层次自我评估。
- **SelfGoal (NAACL 2025)** [\[23\]](#ref-23)：让语言智能体在与环境交互中把高层目标动态分解成子目标树，并在反馈延迟的环境中更新。
- **Microsoft Research (2026)** [\[24\]](#ref-24)：主张把“目标”作为人机协作中的一等抽象，因为目标在今天的知识工作工具里往往是隐含的，或者和“产出”混为一谈。

**【笔记观点】** 这三篇里，OKR-Agent 直接使用了 OKR，后两篇分别讨论子目标分解和人机协作。放在一起看，有趣的是，OKR 也可以从“管人”的工具变成“管智能体”的结构。智能体干活极快，这恰好把第 05 章的问题推到极端：如果执行几乎是免费的，那**定义结果、检验结果**就成了全部的价值。

### 7.6 开放的研究方向

以下是本笔记整理的开放问题 **【笔记观点】**，部分有上面的研究作为起点：

1. **AI 加速后的最优周期**：当执行时间趋近于零，OKR 周期应该由什么决定？“反馈速度”的假设能否被实证检验？
2. **人机协作的目标归属感**：怎样设计 AI 辅助（比如只检查、不代写）才能既提高 KR 质量又不损失归属感 [\[19\]](#ref-19)[\[20\]](#ref-20)？
3. **用大模型自动检测“伪 KR”**：自动识别活动型、产出型 KR，给出改写建议。评估这种检查是否真能提升达成率 [\[21\]](#ref-21)。
4. **智能体的 OKR 与 Goodhart 问题**：给智能体设定可量化的 KR，它会不会比人更快地“钻指标空子”？这与强化学习里的奖励黑客（reward hacking）是同一类问题。
5. **CFR 能否被 AI 部分承担**：每周 check-in 的总结、反馈的初稿可以由 AI 生成，但反馈研究提醒我们，反馈方式不对会适得其反 [\[9\]](#ref-9)，什么样的 AI 反馈是有益的？
6. **个人 OKR 的有效性**：这里列举的实证研究主要面向组织和软件团队 [\[11\]](#ref-11)–[\[15\]](#ref-15)，个人用 OKR（比如个人项目、学习）是否同样有效，缺乏研究。

## 参考文献 {#references}

### 书籍与官方资料

<span id="ref-1">[\[1\]](https://books.google.com/books/about/High_Output_Management.html?id=HersAAAAMAAJ)</span> Grove, A. S. (1983). *High Output Management*. Random House.（OKR 的两个基本问题，经 [Google re:Work](#ref-3) 转引）

<span id="ref-2">[\[2\]](https://www.penguinrandomhouse.com/books/546304/measure-what-matters-by-john-doerr-foreword-by-larry-page)</span> Doerr, J. (2018). *Measure What Matters: How Google, Bono, and the Gates Foundation Rock the World with OKRs*. Portfolio/Penguin. 中译本《这就是 OKR》。

<span id="ref-3">[\[3\]](https://rework.withgoogle.com/intl/en/guides/set-goals-with-okrs)</span> Google re:Work. *Set goals with OKRs*（2016 年首发）。

<span id="ref-4">[\[4\]](https://www.whatmatters.com/resources/difference-between-okr-cfr)</span> Ahmad, A. What Matters. *How do OKRs and CFRs Work Together?*

<span id="ref-5">[\[5\]](https://www.whatmatters.com/faqs/weekly-okr-grading-check-in)</span> Prince, S. What Matters. *Why we don't grade OKRs weekly*.

### 目标设定、反馈与指标

<span id="ref-6">[\[6\]](https://doi.org/10.1037/0003-066X.57.9.705)</span> Locke, E. A., & Latham, G. P. (2002). Building a practically useful theory of goal setting and task motivation: A 35-year odyssey. *American Psychologist, 57*(9), 705–717.

<span id="ref-7">[\[7\]](https://doi.org/10.5465/amp.2009.37007999)</span> Ordóñez, L. D., Schweitzer, M. E., Galinsky, A. D., & Bazerman, M. H. (2009). Goals gone wild: The systematic side effects of overprescribing goal setting. *Academy of Management Perspectives, 23*(1), 6–16.

<span id="ref-8">[\[8\]](https://journals.aom.org/doi/10.5465/amr.2008.0038)</span> Sitkin, S. B., See, K. E., Miller, C. C., Lawless, M. W., & Carton, A. M. (2011). The paradox of stretch goals: Organizations in pursuit of the seemingly impossible. *Academy of Management Review, 36*(3), 544–566.

<span id="ref-9">[\[9\]](https://doi.org/10.1037/0033-2909.119.2.254)</span> Kluger, A. N., & DeNisi, A. (1996). The effects of feedback interventions on performance: A historical review, a meta-analysis, and a preliminary feedback intervention theory. *Psychological Bulletin, 119*(2), 254–284.

<span id="ref-10">[\[10\]](https://doi.org/10.1111/j.1740-9713.2018.01205.x)</span> Rodamar, J. (2018). There ought to be a law! Campbell versus Goodhart. *Significance, 15*(6).（Goodhart 定律与 Campbell 定律的原始表述及对比）

### OKR 实证研究

<span id="ref-11">[\[11\]](https://doi.org/10.24251/hicss.2022.883)</span> Stray, V., Moe, N. B., Vedal, H., & Berntzen, M. (2022). Using Objectives and Key Results (OKRs) and Slack: A case study of coordination in large-scale distributed agile. *HICSS-55*.

<span id="ref-12">[\[12\]](https://doi.org/10.1145/3529320.3529332)</span> Stray, V., Gundelsby, J. H., Ulfsnes, R., & Moe, N. B. (2022). How agile teams make Objectives and Key Results (OKRs) work. *ICSSP '22*, 104–109.

<span id="ref-13">[\[13\]](https://arxiv.org/abs/2311.00236)</span> Butler, J., Zimmermann, T., & Bird, C. (2024). Objectives and Key Results in software teams: Challenges, opportunities and impact on development. *ICSE 2024 (SEIP)*.

<span id="ref-14">[\[14\]](https://doi.org/10.24251/hicss.2025.890)</span> Barbala, A., et al. (2025). Objectives and Key Results in large-scale agile organizations: Challenges and enablers. *HICSS 2025*.

<span id="ref-15">[\[15\]](https://journals-sol.sbc.org.br/index.php/isys/article/view/3885)</span> Silva, R., & Santos, G. (2024). Surveying the academic literature on the use of OKR (Objectives and Key Results) – An update. *iSys – Journal of Information Systems, 17*(1), 4:1–4:26.

### 生成式 AI 与生产力

<span id="ref-16">[\[16\]](https://doi.org/10.1093/qje/qjae044)</span> Brynjolfsson, E., Li, D., & Raymond, L. (2025). Generative AI at work. *The Quarterly Journal of Economics, 140*(2), 889–942.（[NBER 工作论文版本 w31161](https://www.nber.org/papers/w31161) 报告为 14%）

<span id="ref-17">[\[17\]](https://doi.org/10.1287/orsc.2025.21838)</span> Dell'Acqua, F., McFowland III, E., Mollick, E., Lifshitz, H., Kellogg, K. C., Rajendran, S., Krayer, L., Candelon, F., & Lakhani, K. R. (2026). Navigating the jagged technological frontier: Field experimental evidence of the effects of artificial intelligence on knowledge worker productivity and quality. *Organization Science, 37*(2), 403–423.（2023 年 SSRN 工作论文）

<span id="ref-18">[\[18\]](https://arxiv.org/abs/2302.06590)</span> Peng, S., Kalliamvakou, E., Cihon, P., & Demirer, M. (2023). The impact of AI on developer productivity: Evidence from GitHub Copilot. arXiv:2302.06590.

### AI 与目标设定

<span id="ref-19">[\[19\]](https://arxiv.org/abs/2605.12344)</span> Chi, V. B., Rietsche, R., Göldi, A., Ungar, L., & Guntuku, S. C. Optimized but unowned: How AI-authored goals undermine the motivation they are meant to drive. arXiv:2605.12344 (2026).

<span id="ref-20">[\[20\]](https://dl.acm.org/doi/full/10.1145/3772318.3791064)</span> Schimpf, M., et al. Supporting effective goal setting with LLM-based chatbots. *CHI 2026*. [arXiv:2602.08636](https://arxiv.org/abs/2602.08636).

<span id="ref-21">[\[21\]](https://doi.org/10.1287/deca.2025.0387)</span> Simon, J., & Siebert, J. U. ChatGPT vs. experts: Can GenAI develop high-quality organizational and policy objectives? *Decision Analysis, 23*(4), 329–341（2025 年在线发表，2026 年刊出）。

<span id="ref-22">[\[22\]](https://arxiv.org/abs/2311.16542)</span> Zheng, Y., Ma, C., Shi, K., & Huang, H. Agents meet OKR: An Object and Key Results driven agent system with hierarchical self-collaboration and self-evaluation. arXiv:2311.16542 (2023).

<span id="ref-23">[\[23\]](https://aclanthology.org/2025.naacl-long.36/)</span> Yang, R., et al. SelfGoal: Your language agents already know how to achieve high-level goals. *NAACL 2025*.

<span id="ref-24">[\[24\]](https://www.microsoft.com/en-us/research/publication/goals-as-first-class-abstractions-in-human-ai-collaboration/)</span> Tankelevitch, L., & Rintel, S. Goals as first-class abstractions in human-AI collaboration. Microsoft Research, CHI 2026 AutomationXP Workshop. [PDF](https://www.microsoft.com/en-us/research/wp-content/uploads/2026/04/2026-goals-as-first-class-abstractions-in-human-ai-collaboration-AutomationXP26_paper_0982.pdf)

<style>
.okr-cfr-notes .vp-doc h2 {
  border-top: none;
  padding-top: 0;
}
.okr-cfr-notes .vp-doc span:target {
  background: var(--vp-c-brand-soft);
}
@media (max-width: 767px) {
  .okr-cfr-notes .article-header {
    background-color: #999;
    background-blend-mode: normal, multiply;
  }
  .okr-cfr-notes .vp-doc :is(th, td) {
    padding: 6px 8px;
    overflow-wrap: normal;
  }
}
</style>
