---
pageClass: jepa-notes
title: JEPA 入门笔记
date: 2026-12-25T00:00:00.000Z
tags: [JEPA, 自监督学习, 计算机视觉, Transformer]
categories: [机器学习]
description: 从 Transformer 和自监督学习讲起，梳理 JEPA 的结构、训练、产品应用、代表模型与研究争议。
cover: /images/jepa-cover.webp
---

> 面向零基础读者的 JEPA（Joint Embedding Predictive Architecture，联合嵌入预测架构）学习笔记。
> 整理时间：2026 年 12 月 25 日。方括号中的数字（如 [1]）对应文末「参考文献」。
> 插图随文展示，每张图下面注明了来源；标注「自绘」的是为本笔记画的示意图。

## 目录

1. [一句话认识 JEPA](#part-1)
2. [为什么需要 JEPA：只预测要点，不预测细节](#part-2)
3. [先补一课：Transformer 是什么](#part-3)
4. [JEPA 的结构](#part-4)
5. [和其他自监督方法比，JEPA 新在哪里](#part-5)
6. [表征坍塌：JEPA 最大的坑](#part-6)
7. [JEPA 和 Transformer 的关系](#part-7)
8. [JEPA 输出的到底是什么](#part-8)
9. [编码器怎么用进产品](#part-9)
10. [发展脉络与代表模型](#part-10)
11. [JEPA 现在被用来做什么](#part-11)
12. [重要论文的观点与争议](#part-12)
13. [研究方向与开放问题](#part-13)
14. [术语表](#part-14)
15. [参考文献](#part-15)

## 1. 一句话认识 JEPA {#part-1}

**JEPA 不教 AI 画出未来，而是教 AI 想象未来的“大意”。**

它是图灵奖得主 Yann LeCun（杨立昆）在 2022 年的立场论文《A Path Towards Autonomous Machine Intelligence》里提出的思路 [1]。名字拆开看：

| 词 | 含义 | 通俗理解 |
|---|---|---|
| **Embedding**（嵌入） | 把图片、视频等变成一串数字 | 脑子里的“印象”，不是照片本身 |
| **Predictive**（预测） | 模型的任务是预测 | 根据已知去猜未知 |
| **Joint**（联合） | 输入和目标都先变成“印象”，在同一空间比较 | 用印象对印象，而不是像素对像素 |
| **Architecture**（架构） | 一整套结构 + 训练方法 | 一种“整车设计思路” |

## 2. 为什么需要 JEPA：只预测要点，不预测细节 {#part-2}

当前主流 AI 的两类学习方式 [1][2]：

- **大语言模型（如 ChatGPT）**：不断练习“猜下一个字”。
- **很多图像/视频生成或重建模型（如 MAE [10]）**：把图挡住一块，让模型把**每一个像素**补回来。

LeCun 认为后者有个毛病：**太在意细枝末节** [1]。

举个例子：一段视频里，一杯水被碰倒。

- ✅ 你能预测：水会洒出来、桌子会湿。这是有用的理解。
- ❌ 你预测不了：每一滴水溅到哪、反光长什么样。这些本来就不可预测，也没必要。

强迫模型把每个像素都画对，会让它把大量精力花在“猜不准也不重要”的细节上。JEPA 的做法是：**只在抽象的“印象空间”里预测，不在像素空间里预测** [1][2]。

LeCun 更大的论点是：只靠文字学不到真正的常识，人和动物主要靠观察世界学会物理常识，所以通往更强 AI 的关键是**世界模型**（World Model），而 JEPA 是构建世界模型的核心方法 [1]。这一观点有争议，很多人认为大语言模型继续扩大规模也能走得很远。

## 3. 先补一课：Transformer 是什么 {#part-3}

后面会反复提到 Transformer，先把它讲清楚。

### 3.1 它是一种网络结构

- 2017 年谷歌论文《Attention Is All You Need》提出，最初用于机器翻译 [3]。
- 它是**网络结构**（脑子长什么样），跟训练任务无关。GPT 里的 **T** 就是 Transformer。

![Transformer 原始结构图](/images/jepa-transformer_arch.webp)

*图 3-1：Transformer 原始结构（左为编码器，右为解码器）。来源：Vaswani et al., 2017 [3]*

### 3.2 核心：自注意力

以前处理句子主要用 RNN，像人一样一个字一个字地读，**慢**（不能并行）而且**健忘**（句子一长就忘了开头）。

Transformer 的办法是：**把整句话一次性摆在面前，每个词都同时去“看”其他所有词，决定该参考谁。**

![自注意力示意](/images/jepa-attention.webp)

*图 3-2：读到“它”时，模型把注意力主要放在“小猫”上（数字为示意）。来源：自绘*

注意力怎么算？每个词生成三个向量，可以想成在图书馆查书：

| 名字 | 含义 | 类比 |
|---|---|---|
| **Q**uery | 我在找什么 | 你的搜索词 |
| **K**ey | 我是什么 | 书脊上的标签 |
| **V**alue | 我的内容 | 书里的内容 |

```
“它”的 Q · 每个词的 K  →  相关度分数
          ↓ softmax（变成加起来等于 100% 的比例）
按比例加权求和所有词的 V  →  “它”的新向量
```

**多头注意力**：同时开好几组 Q/K/V，有的头关注指代关系，有的关注语法，最后汇总 [3]。

![多头注意力](/images/jepa-multihead_attention.webp)

*图 3-3：多头注意力结构。来源：Vaswani et al., 2017 [3]*

### 3.3 拆到算子级

Transformer 本身也是由一堆基础**算子**搭出来的，而且种类不多。以一个现代大模型（Llama/Qwen 风格）的块为例，输入 6 个 token、每个 512 维：

```
x  [6 × 512]
├─ RMSNorm                         归一化
├─ Linear ×3 → Q, K, V             矩阵乘
├─ 拆成 8 个头，每头 [6 × 64]
├─ RoPE                            给 Q、K 加位置信息
├─ Q × Kᵀ → [6 × 6]                矩阵乘：谁和谁相关
├─ ÷ √64、mask、softmax            缩放、遮住未来、变成比例
├─ × V → [6 × 64]                  按比例混合信息
├─ 拼接 + Linear + 残差
├─ RMSNorm
├─ Linear → SwiGLU → Linear        前馈网络：每个词自己“消化”
└─ + 残差
输出 [6 × 512]   ← 形状和输入一样，所以能一层层叠
```

| 算子 | 作用 | 算力占比 |
|---|---|---|
| MatMul / Linear | 所有变换和混合 | 绝大部分 |
| softmax | 分数变比例 | 少，但显存读写多 |
| LayerNorm / RMSNorm | 稳定数值 | 少 |
| GELU / SwiGLU | 非线性 | 少 |
| 残差加法、RoPE、Embedding | 保留信息、位置、查表 | 很少 |

与 2017 原版相比，现代大模型把 LayerNorm 换成前置 RMSNorm、正弦位置编码换成 RoPE、ReLU 换成 SwiGLU，框架没变。工程上常见的 FlashAttention 就是把「Q×Kᵀ → softmax → ×V」融合成一个算子来省显存读写。

### 3.4 不只是文字

Transformer 只关心“一串向量”，所以什么都能切成一串：文字切成 token，图片切成 16×16 的小方块（ViT），视频切成时空小方块，语音切成时间片。**这就是为什么 JEPA 里的编码器也是 Transformer。**

## 4. JEPA 的结构 {#part-4}

### 4.1 通用结构

![JEPA 通用结构](/images/jepa-jepa_scheme_turingpost.webp)

*图 4-1：JEPA 通用结构。x 是“现在”，y 是“未来/被遮住的部分”；两个编码器把它们变成表征 sx、sy；预测器根据 sx（以及动作 a、隐变量 z）预测 sy；D 衡量预测得有多准，C 是防止坍塌的正则项。来源：Turing Post [16]，基于 LeCun 2022 [1]*

三个核心部件：

1. **上下文编码器**：看已知部分，形成“印象 A”。
2. **目标编码器**：看要预测的部分，形成“印象 B”（训练目标）。
3. **预测器**：根据印象 A 和任务提供的位置、动作等条件 猜印象 B。训练目标是让猜的和真的越接近越好。

**关键：比较发生在“印象”层面，而不是像素层面。** 模型猜的是“那块大概是一只狗的头”，而不是“第 238 个像素是浅棕色”。

### 4.2 I-JEPA：图片上的“填空游戏”

> 实现细节：[论文第 3 节](https://arxiv.org/pdf/2301.08243) 用 L2 距离描述误差，[官方训练脚本](https://github.com/facebookresearch/ijepa/blob/main/src/train.py) 使用 `F.smooth_l1_loss(z, h)`。目标编码器先看完整张图，再取出目标位置的特征。

I-JEPA（2023）是第一个落地的版本，用在图片上 [2]。

![I-JEPA 结构](/images/jepa-ijepa_arch.webp)

*图 4-2：I-JEPA。用一个上下文块去预测同一张图里多个目标块的表征。来源：Assran et al., 2023 [2]*

![I-JEPA 遮挡策略](/images/jepa-ijepa_masks.webp)

*图 4-3：I-JEPA 的上下文块与目标块示例。来源：Assran et al., 2023 [2]*

![I-JEPA 遮挡策略（另一版本）](/images/jepa-ijepa_masks_debuggercafe.webp)

*图 4-4：原图、上下文与 4 个目标块。来源：DebuggerCafe 对 I-JEPA 论文图的转载 [17]*

I-JEPA 论文还做了一个有意思的实验：训练一个单独的解码器，把预测器猜出的“印象”画出来。结果画出来的东西**位置和大致形状对，但细节是模糊或随意的**，提示预测器保留了一些结构信息，仅凭这张解码图无法判断哪些细节已经丢失 [2]。

![I-JEPA 预测器可视化](/images/jepa-ijepa_predictor_vis.webp)

*图 4-5：把预测器的输出用额外解码器可视化。来源：Assran et al., 2023 [2]*

## 5. 和其他自监督方法比，JEPA 新在哪里 {#part-5}

推理时，JEPA 的编码器和其他特征提取器长得差不多：图进去、向量出来。**真正的区别在“训练时布置的作业”**，作业决定了学出来的特征里装了什么。

![三种自监督范式](/images/jepa-paradigms.webp)

*图 5-1：生成式、联合嵌入（对比）、JEPA 三种范式对比。来源：自绘，参考 I-JEPA 论文图 2 [2] 与 LeCun 2022 [1]*

拿“一只狗坐在草地上”的图来对比：

| 类型 | 代表 | 训练作业 | 特征偏向 |
|---|---|---|---|
| 手工设计 | SIFT、HOG | 不训练，人写规则 | 只有线条纹理，不知道“狗” |
| 有监督 | ImageNet 上的 ResNet | 看图选标签 | 只留分类需要的信息，要人工标注 |
| 重建像素 | 自编码器、MAE [10] | 遮住一块，把像素画回来 | 大量精力花在毛发、光照等细节 |
| 对比学习 | SimCLR [11]、CLIP [12] | SimCLR 匹配同图的两种变换，CLIP 匹配图文 | 依赖人设计的数据增强 |
| **JEPA** | I-JEPA [2]、V-JEPA [4] | 遮住一块，只猜那块的“意思” | 更偏语义和结构 |

JEPA 的三个真正不同点：

1. **不要标签**，直接从海量无标注数据里学。
2. **不重建像素，也不依赖手工设计的数据增强**，人为先验更少 [2]。
3. **顺带训出一个预测器**。它的特征空间是“可以在里面做预测”的，所以能拿来当世界模型、做规划。传统特征提取器只会“看”，JEPA 还带着“想”。

## 6. 表征坍塌：JEPA 最大的坑 {#part-6}

![表征坍塌](/images/jepa-collapse.webp)

*图 6-1：健康的表征 vs 坍塌的表征。来源：自绘*

模型可能发现一个偷懒办法：**把所有输入都映射成同一个点**。这样预测永远“完全正确”，但什么都没学到，这叫**表征坍塌（collapse）**。

**早期解法（工程技巧）**：I-JEPA、V-JEPA 用一个“慢慢更新”的目标编码器（EMA，指数滑动平均）、停止梯度（stop-gradient）、限制预测器容量等组合，来防止坍塌 [2][4]。这些技巧有效但比较脆弱，要调很多参数。

**LeJEPA（2025.11）的解法**：提出 **SIGReg**（Sketched Isotropic Gaussian Regularization）。做法是把嵌入投影到很多随机一维方向上，让每个方向上的分布都接近标准高斯分布，鼓励空间“均匀撑开”，降低坍塌风险 [6]。这让 JEPA 训练简单了很多，被认为是 2026 年 JEPA 研究爆发的重要推手 [16]。

![SIGReg 示意](/images/jepa-lejepa_sigreg.webp)

*图 6-2：SIGReg 把嵌入沿随机方向投影，与高斯目标分布比较。来源：Balestriero & LeCun, LeJEPA [6]，经 Turing Post [16] 转载*

需要注意：坍塌问题并没有被“彻底解决”。据 Turing Post [16] 转述，2026 年的 SADL 研究指出，即使投影层后的嵌入看起来健康，编码器本身也可能已经在丢失输入之间的差异 [16]。

## 7. JEPA 和 Transformer 的关系 {#part-7}

初学者很容易以为“先经过 Transformer，再到 JEPA，再解码出文字”。**这是误解。** 它们是两个不同维度的东西：

| 维度 | 问的是 | 例子 |
|---|---|---|
| **网络结构** | 脑子长什么样 | Transformer、CNN、RNN |
| **训练目标/框架** | 给脑子布置什么作业 | 猜下一个字、重建像素、对比学习、**JEPA** |

![结构 × 训练方法](/images/jepa-jepa_vs_transformer.webp)

*图 7-1：网络结构和训练方法可以自由组合。来源：自绘*

JEPA 是整个框架的名字，**里面的编码器和预测器本身就是 Transformer**（I-JEPA、V-JEPA 的编码器都是 ViT [2][4]）：

![JEPA 包含 Transformer](/images/jepa-jepa_contains_transformer.webp)

*图 7-2：JEPA 框架里装着 Transformer；后面接什么看任务。来源：自绘*

类比：Transformer 是发动机，JEPA 是一种整车设计思路，里面装了两台这种发动机；分类头、规划器、文字解码器则是按用途加装的货箱、拖斗或座椅。

**那为什么大语言模型不用 JEPA？**

1. **文字本来就是抽象的**。文字没有像素那种噪声，一个字就是一个字，“猜下一个字”既可行又高效，JEPA 的优势不明显。
2. **聊天模型必须输出文字**。JEPA 输出向量，要变成文字还得再接解码器。
3. **惯性与投入**。“猜下一个字 + 堆规模”已被验证多年，工具链和资金都押在这条路上。

不过已经有人在尝试：**LLM-JEPA** 在大语言模型的“猜下一个字”之外加一个 JEPA 损失当辅助作业 [13]；**VL-JEPA** 看图时先预测“答案的意思”，需要时才解码成文字，在严格对照下可训练参数少一半 [9]。

## 8. JEPA 输出的到底是什么 {#part-8}

### 8.1 训练时 vs 训练后

- **训练时**：预测器输出“猜出来的印象”（一串向量），只用来和真实印象比较、算误差、更新网络。它**不会还原成图片**。
- **训练后**：预测器通常可以扔掉（做规划时除外），留下的是**编码器**。

一张 224×224 的图经过编码器（以 ViT-H/14 为例）：

```
图 → [编码器] → 256 个向量，每个约 1000 多维
                （每个向量对应图上一小块，可以摆回 16×16 的网格）
```

### 8.2 它就是一个特征提取器

训练好的 JEPA 编码器本质上就是一个**特征提取器**（backbone），和 DINOv2 [14]、MAE [10] 是一类东西。它和文本嵌入模型的异同：

| | 文本嵌入模型 | JEPA 编码器 |
|---|---|---|
| 输出 | 一段话 → 1 个向量 | 一张图 → 几百个向量（每块一个） |
| 训练目标 | 为检索优化，“意思近的距离近” | 为“能互相预测”优化 |
| 直接算相似度 | 很好用 | 能用，但一般接个小头再训更准 |
| 和文字对齐 | — | 没有（不像 CLIP 图文共用空间 [12]） |

### 8.3 输出是稳定的

训练完权重冻结后，**同一个模型版本、同样的输入，推理输出就是一样的**，没有聊天模型那种随机采样。随机遮挡只在训练时用。需要注意的只有：预处理（缩放、裁剪、视频抽帧）要完全一致；GPU 上用 bf16 可能有极小的数值差异；不同版本（如 V-JEPA 2 与 2.1）的向量空间不能混用。

### 8.4 真正超出“特征提取器”的部分

是**预测器**：给它当前印象和一个动作，它能“脑补”出下一步的印象。这才是 LeCun 说的世界模型 [1][5]。

## 9. 编码器怎么用进产品 {#part-9}

关键在于那个 `[256 × 1024]` 的矩阵怎么处理：

![编码器输出怎么用](/images/jepa-encoder_usage.webp)

*图 9-1：池化成一个向量做“整张图”的任务，或保留网格做“每个位置”的任务。来源：自绘*

五种常见落地方式（这套玩法对 DINOv2、CLIP 等预训练视觉编码器同样适用）：

1. **冻结编码器 + 小分类头（最常见）**：例如工厂质检判断“合格/划伤/缺角”，只训一层线性层，几百张标注图就够。V-JEPA 系列论文的评测也是冻结编码器 + 注意力探针（attentive probe）[4][5]。
2. **存向量做检索、去重、异常检测**：池化成一个向量存进向量库，算余弦相似度。异常检测只需存“正常”样本。
3. **保留网格做密集任务**：分割、深度估计、目标跟踪。V-JEPA 2.1 专门强化了这类“每个位置”的特征 [7]。
4. **接进多模态大模型当“眼睛”**：视觉向量经投影层变成 LLM 的“词”，和文字一起输入。
5. **数据够多时整体微调**，或用 LoRA 只调一小部分。

最小代码思路（伪代码）：

```python
encoder = load_pretrained_encoder()   # 假设返回 ViT-H/14 的图块特征
encoder.eval().requires_grad_(False)  # 冻结

head = nn.Linear(1024, num_classes)   # 唯一要训的部分

for img, label in data:
    opt.zero_grad()
    with torch.no_grad():
        feats = encoder(img)          # [B, 256, 1024]
    vec = feats.mean(dim=1)           # [B, 1024]  池化
    loss = cross_entropy(head(vec), label)
    loss.backward(); opt.step()
```

## 10. 发展脉络与代表模型 {#part-10}

![JEPA 时间线](/images/jepa-timeline.webp)

*图 10-1：JEPA 发展时间线。来源：自绘，依据 [1]–[8][16]*

![JEPA 论文数量增长](/images/jepa-jepa_boom_chart.webp)

*图 10-2：标题含 JEPA 的 arXiv 论文累计数量，从 2025 年底的 74 篇增至 2026-12-16 的 444 篇，其中 370 篇首次提交于 2026 年。来源：Turing Post [16]*

### 10.1 V-JEPA 2（2025.06）：从视频到机器人

用约 100 万小时互联网视频和 100 万张图片预训练，然后分三条路：接语言模型做视频问答、接注意力探针做动作分类/预测、用少于 62 小时机器人数据做“动作条件后训练”（V-JEPA 2-AC），从而能在没见过的实验室里控制真实机械臂 [5][16]。

![V-JEPA 2 总览](/images/jepa-vjepa2_overview.webp)

*图 10-3：V-JEPA 2 总览。来源：Assran et al., 2025 [5]*

![V-JEPA 2-AC](/images/jepa-vjepa2_ac.webp)

*图 10-4：V-JEPA 2-AC：冻结编码器，预测器加入机器人动作，预测未来帧的表征。来源：[5]*

### 10.2 V-JEPA 2.1（2026.03）：更细的“每个位置”特征

在被遮挡和可见的 token 上都计算预测损失，并在编码器多个中间层上施加自监督目标，图片与视频统一训练，显著改善了分割、深度、跟踪等密集任务 [7]。据报道它从未被告知世界是三维的，却在特征里自发学出了深度信息 [18]。

![V-JEPA 2.1 密集特征](/images/jepa-vjepa21_dense.webp)

*图 10-5：V-JEPA 2.1 patch 特征的 PCA 可视化。来源：[7]*

![V-JEPA 2.1 结构](/images/jepa-vjepa21_arch.webp)

*图 10-6：V-JEPA 2.1 详细结构。来源：[7]*

### 10.3 LeWorldModel（2026.03）：单卡也能训的世界模型

第一个**从像素端到端稳定训练**的 JEPA 世界模型。只有两项损失：下一步嵌入预测（MSE）+ SIGReg；超参数从 6 个减到 1 个；约 1500 万参数，单 GPU 几小时训完；规划速度比基于大型预训练编码器的 DINO-WM 快至多 48 倍 [8][16]。

![LeWM 训练流程](/images/jepa-lewm_train.webp)

*图 10-7：LeWorldModel 训练流程。来源：Maes et al., 2026 [8]*

![LeWM 规划](/images/jepa-lewm_plan.webp)

*图 10-8：在潜空间里规划：从当前观测出发，用预测器滚动想象，让终点接近目标观测的表征。来源：[8]*

![各类世界模型对比](/images/jepa-lewm_wms.webp)

*图 10-9：LeWM 与 PLDM、DINO-WM、Dreamer、TD-MPC 等世界模型的特点对比。来源：[8]*

### 10.4 H-JEPA（2026.10）：分层规划

把多个 JEPA 分层叠起来，每层在自己的表征空间里预测不同时间跨度。规划时高层先定粗略路线，把中间状态当子目标交给低层。在 Visual AntMaze 迷宫任务中，三层 H-JEPA 成功率 73%，单层只有 18%；代码和权重开源，由 LeCun 创办的 AMI Labs 联合多家机构发布 [15][19]。

![H-JEPA](/images/jepa-hjepa_teaser.webp)

*图 10-10：H-JEPA 分层规划示意与成功率曲线。来源：[15]*

### 10.5 VL-JEPA（2026）：视觉 + 语言

不像传统视觉语言模型那样逐字生成，而是预测目标文字的**连续嵌入**，只在需要时调用轻量文字解码器。在严格对照下，比 token 空间训练的 VLM 表现更好，可训练参数少 50%；“选择性解码”使解码次数减少约 2.85 倍 [9]。

![VL-JEPA](/images/jepa-vljepa_arch.webp)

*图 10-11：VL-JEPA 结构与用法。来源：[9]*

### 10.6 代表模型一览

| 模型 | 机构 | 做什么 | 时间 |
|---|---|---|---|
| I-JEPA [2] | Meta | 图像表征 | 2023 |
| V-JEPA [4] | Meta | 视频表征 | 2024 |
| V-JEPA 2 [5] | Meta FAIR | 视频理解 + 机器人规划 | 2025.06 |
| LeJEPA [6] | LeCun、Balestriero | 带分布正则的简化训练 | 2025.11 |
| V-JEPA 2.1 [7] | Meta FAIR | 密集特征 | 2026.03 |
| LeWorldModel [8] | Mila、NYU、Brown 等 | 小型端到端世界模型 | 2026.03 |
| VLA-JEPA [20] | 中科大、清华、上交 | 视觉-语言-动作机器人模型 | 2026.02 |
| VL-JEPA [9] | Meta FAIR、港科大等 | 看图说话，预测文字含义 | 2026 |
| H-JEPA [15] | AMI Labs、NYU 等 | 分层规划 | 2026.10 |
| RoboJEPA [21] | Meta FAIR、Mila | 8B 预测器，12 种机器人 | 2026.10 |
| LeHami [22] | LeCun 等 | 把哈密顿力学写进预测器 | 2026.10 |
| JEPA-Anything [23] | CUHK、斯坦福等 | 扩展到生物、分子、天气 | 2026.09 |

目前 ChatGPT、Claude、Gemini 这类主流聊天大模型都没有公开采用 JEPA；JEPA 主要活跃在视觉、视频、世界模型和机器人研究里。

## 11. JEPA 现在被用来做什么 {#part-11}

### 11.1 机器人与世界模型（最热）

思路：编码器看画面 → 预测器脑补“做了这个动作会怎样” → 挑最接近目标的动作。

- **V-JEPA 2-AC**：少量机器人数据后训练即可零样本控制真实机械臂 [5]。
- **VLA-JEPA**：用 Qwen3-VL-2B 做主干、冻结的 V-JEPA 2 作目标编码器，在 LIBERO 基准上平均成功率 97.2% [16][20]。
- **RoboJEPA**：冻结 V-JEPA 2.1 编码器，把动作条件预测器从 2200 万参数扩到 80 亿，跨 12 种机器人训练，预测器越大规划越好 [16][21]。
- **AdaJEPA / JEPA-TTT**：部署时边做边微调，适应没见过的物理条件 [16][24]。

### 11.2 视觉/视频特征预训练

用海量无标注视频训一个编码器，再接小头做动作识别、分割、深度估计、跟踪等，见第 9 节。LeVJEPA 首次给出了视频 JEPA 预训练的缩放定律：在 550 万到 10.1 亿参数、约 17 万小时视频上，测试损失与下游表现强相关 [25]。

### 11.3 导航与空间理解

有研究让 JEPA 只看第一人称画面和移动指令，**不用 GPS** 就学出了一段城市步行路线的布局；但同一类模型在另一个实验里会“丢掉”眼前方块的高度信息，作者提出 Slow SVReg 来兼顾 [16]。

### 11.4 音频

把声音变成频谱图当图片切块，或直接切波形片段，再“遮住一段猜它的印象”：

| 模型 | 方向 | 亮点 |
|---|---|---|
| A-JEPA [26] | 通用音频 | 早期工作，按时间-频率遮挡频谱图 |
| Audio-JEPA [27] | 语音/音乐/环境声 | ICME 2025，有开源权重 |
| WavJEPA [28] | 直接用原始波形 | 流式声音事件检测延迟低至 15 ms |
| JEPA 语音分词器 [29] | 语音编码 | 2.5 Hz 超低帧率，可还原波形 |
| Speech-JEPA [30] | 语音识别 | LibriSpeech 960h 预训练，可微调 ASR |
| Music-JEPA [31] | 钢琴音乐 | 音乐版世界模型：按键是动作，声音是状态 |
| CoJEPA [32] | 音乐理解 | JEPA + 对比学习，兼顾整体与局部 |

### 11.5 强化学习

有意思的是 LeCun 本人倾向于“用世界模型规划”而不是强化学习，但不少人把 JEPA 和 RL 结合，大致三种玩法：

| 玩法 | 代表 | 做了什么 |
|---|---|---|
| JEPA 当 RL 的“眼睛” | JEPA for RL [33]、JEPLO [34] | JEPA 损失与 actor-critic 一起训；激光雷达四足机器人爬楼梯并 sim-to-real |
| 在“想象”里练 RL | MA-JEPA [35]、JEDI [36] | 多智能体星际争霸 8 张图里 7 张赢最强无模型基线；JEPA + 扩散世界模型 |
| 无奖励预训练 | TD-JEPA [37]、BeJEPA [38] | 从无奖励离线数据学，测试时任意奖励零样本上手；人形机器人全身控制 |
| 对照实验 | PLDM [39] | 比较 RL 与“JEPA 世界模型 + 规划”，后者泛化更好 |

“JEPA for RL”还演示了一个典型现象：如果阻断 actor/critic 的梯度又不加正则，编码器会坍塌成一个点 [33]。

### 11.6 其他领域

**JEPA-Anything** 把同一套思路用到视觉、机器人、生物、临床数据、分子动力学、天气等 7 个领域，把目标嵌入拆成多个正交子空间分别预测 [16][23]。

## 12. 重要论文的观点与争议 {#part-12}

> 本节中标注 [16] 的引语、演示和进展来自 Turing Post 的报道，时间截至 2026 年 12 月 24 日。演示效果与可复现的基准成绩需要分开看。

1. **LeCun：大语言模型不够** [1][18]。只靠文字学不到对物理世界的理解与规划能力，需要从感知中学习的世界模型，JEPA 是其核心。这是这条路线的出发点，也是最大的争议点。
2. **I-JEPA：在表征空间预测，比在像素空间重建学到更语义的特征**，且不需要手工数据增强 [2]。
3. **LeJEPA：JEPA 训练可以有理论保证**。用 SIGReg 让嵌入服从各向同性高斯分布，去掉了一堆启发式技巧 [6]。后续论文《When Does LeJEPA Learn a World Model?》证明在特定假设下它能恢复底层变量（至多差一个旋转），并用 Lean 4 做了形式化验证 [16]。
4. **LeWorldModel：小模型也能做世界模型**。不借用冻结的 DINOv2，从像素端到端训练，在论文测试条件下规划最多快 48 倍 [8]。
5. **VL-JEPA：预测“意思”比预测“字”更省** [9]。
6. **离线数据的极限**。LeJEPA 合著者 Randall Balestriero 认为，对接触、碰撞这类复杂情形做反事实推理，没有仿真数据或更多先验结构会非常困难，可能需要机器人在真实世界中在线学习，“光靠离线数据不够” [16]。
7. **学到的是“通常会发生什么”，不一定是因果**。A²-JEPA 的抽屉实验中，只用“开抽屉”演示训练的世界模型，被要求“关抽屉”时反而规划去拉得更开 [16]。
8. **内容与几何的权衡**。能学出平滑的空间地图，却可能丢掉被操作物体的位置/朝向细节 [16]。
9. **“JEPA 只是 SVD？”之争**。有观点认为线性情况下 JEPA 退化为典型相关分析（可用 SVD 求解）；反驳是一旦加入非线性、分层规划和接触物理，静态数学就不够了 [16]。
10. **“我已经解决了 JEPA”**。2026-12-13 浙江大学博士生 Junhan Sun在 X 上如此宣称，LeCun 回应“看结果”；12-23 他公开了 INTACT-Zero 演示（约 1800 万参数策略、纯仿真训练、直接部署到真实双臂机器人），但截至 12-24 训练代码、权重和量化评测尚未公开 [16]。

## 13. 研究方向与开放问题 {#part-13}

Turing Post 对 2027 年提出了三个检验点 [16]：

1. **能不能拼成一个系统**：2026 年各篇论文分别解决了分层规划、测试时适应、物理先验、细节保留、预测器扩展等单点问题，能否在一个系统里协同工作？
2. **离线数据能走多远**：何时必须转向主动、在线的机器人学习？
3. **能不能走出基准**：在结构化基准上的快速进展，能否在更杂乱的真实物理环境中成立？

此外值得关注的方向：

- **概率化**：Variational JEPA 让预测器输出未来潜状态的分布而不是单个点，以表达不确定性 [40]。
- **缩放定律**：视频 JEPA 的规模、数据与性能关系 [25]；RoboJEPA 的预测器规模效应 [21]。
- **分层与长时规划**：H-JEPA、DeepJEPA（遇到接触等难预测时刻时多算几遍）[15][16]。
- **把物理写进模型**：LeHami 用哈密顿力学约束预测器，单摆实验中前 10 步角速度误差比 LeWM 低约 64% [16][22]。
- **反事实推理**：Counterfactual World Models 回答“如果当时换个动作会怎样” [16]。
- **走向语言**：LLM-JEPA、VL-JEPA 探索 JEPA 与语言模型的结合 [9][13]。
- **跨模态与跨领域**：音频、强化学习、科学数据（第 11 节）。

## 14. 术语表 {#part-14}

| 术语 | 解释 |
|---|---|
| 嵌入 / 表征 / 印象（embedding / representation） | 输入被编码后得到的向量 |
| 编码器（encoder） | 把输入变成表征的网络 |
| 预测器（predictor） | 根据上下文表征预测目标表征的网络 |
| 自监督学习 | 不用人工标签，从数据本身构造训练任务 |
| 表征坍塌（collapse） | 所有输入被映射成同一个表征 |
| EMA | 指数滑动平均，目标编码器的慢更新方式 |
| SIGReg | LeJEPA 提出的防坍塌正则 |
| 世界模型 | 能预测“动作会导致什么结果”的模型 |
| ViT | Vision Transformer，把图切块后用 Transformer 处理 |
| 线性探针 / 注意力探针 | 冻结编码器后，只训一个小头来评估特征好坏 |
| MPC / CEM | 模型预测控制 / 交叉熵方法，常用的规划算法 |
| token | Transformer 处理的最小单元（一个字、一个图块等） |

## 15. 参考文献 {#part-15}

[1] LeCun, Y. *A Path Towards Autonomous Machine Intelligence*. 2022. https://openreview.net/forum?id=BZ5a1r-kVsf

[2] Assran, M. et al. *Self-Supervised Learning from Images with a Joint-Embedding Predictive Architecture* (I-JEPA). CVPR 2023. https://arxiv.org/abs/2301.08243

[3] Vaswani, A. et al. *Attention Is All You Need*. 2017. https://arxiv.org/abs/1706.03762

[4] Bardes, A. et al. *Revisiting Feature Prediction for Learning Visual Representations from Video* (V-JEPA). 2024. https://arxiv.org/abs/2404.08471

[5] Assran, M. et al. *V-JEPA 2: Self-Supervised Video Models Enable Understanding, Prediction and Planning*. 2025. https://arxiv.org/abs/2506.09985 ，代码：https://github.com/facebookresearch/vjepa2

[6] Balestriero, R. & LeCun, Y. *LeJEPA: Provable and Scalable Self-Supervised Learning Without the Heuristics*. 2025. https://arxiv.org/abs/2511.08544

[7] *V-JEPA 2.1: Unlocking Dense Features in Video Self-Supervised Learning*. 2026. https://arxiv.org/abs/2603.14482

[8] Maes, L. et al. *LeWorldModel: Stable End-to-End Joint-Embedding Predictive Architecture from Pixels*. 2026. https://arxiv.org/abs/2603.19312

[9] Chen, D. et al. *VL-JEPA: Joint Embedding Predictive Architecture for Vision-Language*. ICLR 2026. https://arxiv.org/abs/2512.10942

[10] He, K. et al. *Masked Autoencoders Are Scalable Vision Learners* (MAE). 2021. https://arxiv.org/abs/2111.06377

[11] Chen, T. et al. *A Simple Framework for Contrastive Learning of Visual Representations* (SimCLR). 2020. https://arxiv.org/abs/2002.05709

[12] Radford, A. et al. *Learning Transferable Visual Models From Natural Language Supervision* (CLIP). 2021. https://arxiv.org/abs/2103.00020

[13] Huang, H., LeCun, Y. & Balestriero, R. *LLM-JEPA: Large Language Models Meet Joint Embedding Predictive Architectures*. 2025. https://arxiv.org/abs/2509.14252

[14] Oquab, M. et al. *DINOv2: Learning Robust Visual Features without Supervision*. 2023. https://arxiv.org/abs/2304.07193

[15] *H-JEPA: End-to-End Learning of Hierarchical World Models for Visual Planning*. 2026. https://arxiv.org/abs/2610.06805

[16] Vert, A. & Se, K. *AI 101: The State of JEPA: The Boom of Research and What 2026 Leaves for JEPA in 2027*. Turing Post, 2026-12-16（2026-12-24 更新）. https://www.turingpost.com/p/jepa-world-models-2026 ；JEPA 结构图出自 https://www.turingpost.com/p/jepa

[17] DebuggerCafe. *JEPA Series Part 1: Introduction to I-JEPA*. https://debuggercafe.com/jepa-series-part-1-introduction-to-i-jepa/

[18] 36Kr. *Yann LeCun Pours Cold Water on Current AI*. 2026-12-21. https://eu.36kr.com/en/p/4121417558775684

[19] 量子位 / 36氪. *H-JEPA，LeCun世界模型创业交卷，代码权重全部开源*. https://36kr.com/p/4019764850560904

[20] *VLA-JEPA: Enhancing Vision-Language-Action Model with Latent World Model*. 2026. https://arxiv.org/abs/2602.10098

[21] *RoboJEPA*. 2026. https://arxiv.org/abs/2610.10515

[22] LeCun, Y., Yalovetzky, R. & Balestriero, R. *LeHami*. 2026. https://arxiv.org/abs/2610.15267

[23] *JEPA-Anything*. 2026. https://arxiv.org/abs/2609.20800

[24] *AdaJEPA: An Adaptive Latent World Model*. 2026. https://arxiv.org/abs/2606.32026 ；*JEPA-TTT*. https://arxiv.org/html/2610.00722

[25] *Scaling Laws for End-to-End LeVJEPA Pretraining*. 2026. https://arxiv.org/html/2612.06223v2 ；*LeVJEPA*. https://arxiv.org/abs/2608.27395

[26] Fei, Z. et al. *A-JEPA: Joint-Embedding Predictive Architecture Can Listen*. https://arxiv.org/abs/2311.15830

[27] Tuncay, L. et al. *Audio-JEPA*. ICME 2025. https://arxiv.org/abs/2507.02915 ，权重：https://huggingface.co/ltuncay/Audio-JEPA-base

[28] *WavJEPA*. 2025. https://arxiv.org/abs/2509.23238

[29] *JEPA as a Neural Tokenizer: Learning Robust Speech Representations with Density Adaptive Attention*. 2025. https://arxiv.org/abs/2512.07168

[30] *Speech-JEPA*. https://github.com/labhamlet/SpeechJEPA

[31] *Music-JEPA: Learning a World Model of Sound from Action*. 2026. https://arxiv.org/html/2607.22000 ，代码：https://github.com/ZZWaang/music-jepa

[32] *CoJEPA: Combining Contrastive Learning and JEPA for Global-Local Music Representations*. 2026. https://arxiv.org/html/2608.30974v1

[33] *JEPA for RL: Investigating Joint-Embedding Predictive Architectures for Reinforcement Learning*. 2025. https://arxiv.org/abs/2504.16591

[34] *JEPLO: Joint-Embedding Predictive Learning for LiDAR-Based Legged Locomotion*. 2026. https://arxiv.org/abs/2609.15770

[35] *MA-JEPA: Joint-Embedding World Models for Multi-Agent Reinforcement Learning*. 2026. https://arxiv.org/abs/2609.33563

[36] *JEDI: Joint Embedding Diffusion World Model for Online Model-Based Reinforcement Learning*. 2026. https://arxiv.org/abs/2605.13013

[37] Bagatella, M. et al. *TD-JEPA: Latent-predictive Representations for Zero-Shot Reinforcement Learning*. ICLR 2026. https://arxiv.org/abs/2510.00739

[38] *BeJEPA: A Goal-Conditioned Humanoid Behavior World Model via Unsupervised RL*. 2026. https://arxiv.org/html/2610.23127v1

[39] *Learning from Reward-Free Offline Data: A Case for Planning with Latent Dynamics Models* (PLDM). 2025. https://arxiv.org/abs/2502.14819

[40] *VJEPA: Variational Joint Embedding Predictive Architectures as Probabilistic World Models*. 2026. https://arxiv.org/abs/2601.14354

### 延伸阅读

- Turing Post：*What Is JEPA?* https://www.turingpost.com/p/jepa
- Rohit Bandaru：*Deep Dive into Yann LeCun's JEPA* https://rohitbandaru.github.io/blog/JEPA-Deep-Dive/
- JEPA 世界模型综述：https://catqing521.github.io/jepa-world-models-survey/paper/survey.pdf
- JEPA.fyi 新闻与复现：https://jepa.fyi/news/

> 注：2026 年的不少论文是近几个月的预印本，个别数字来自二手报道（主要是 Turing Post [16]），引用前建议回到原论文核对。

<style>
.jepa-notes .vp-doc h2 {
  border-top: none;
  padding-top: 0;
}
</style>
