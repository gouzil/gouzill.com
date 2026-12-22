---
title: Rattle 学习笔记：从 Rust 风格的代码到机器码的形式化验证
date: 2026-12-22T00:00:00.000Z
tags:
  - Rattle
  - Rust
  - AnTT
  - 形式化验证
categories:
  - 编程语言
keywords: 'Rattle, AnTT, Rust, 形式化验证, 依赖类型, 编译器'
description: 从函数合约、证明义务和运行时检查出发，理解 Rattle 如何将程序正确性的证明延伸到 x86-64 Linux 可执行文件。
cover: /images/rattle-cover.webp
---

Anthropic 开源了一个名为 Rattle 的研究项目。它是一门语法接近 Rust 的依赖类型语言，尝试让程序员在编写程序的同时描述程序应该满足的性质，并通过形式化验证把这些保证延伸到可执行文件。

Rust 已经可以通过类型系统和借用检查器消除许多内存安全问题。如果进一步要求编译器确认一个排序算法确实返回有序序列、一个压缩库对所有合法输入都能正确解压，该怎么做？Rattle 的函数合约与证明机制提供了一种思路。

本文根据官方 README〔1〕、语言指南〔2〕和 AnTT README〔3〕整理，解释性示例会单独标注。

## Rattle 的设计目标

Rattle 由 Anthropic 以 Apache-2.0 许可证开源，目前处于研究预览阶段。项目有三个主要目标〔1〕。

| 目标 | 具体含义 |
| --- | --- |
| 正确性 | 在验证构建及受信任基础成立的前提下提供内存安全，并支持大型系统的功能正确性证明 |
| 编译速度 | debug 构建速度以 Rust 的 10 倍为目标，增量模式下从修改代码到生成二进制目标低于 100 ms |
| 执行性能 | 保留系统编程所需的表达能力，提供经过验证、能够自举且对标 LLVM O3 的优化后端 |

这些编译速度数字是项目的设计目标。Anthropic 的出发点是，当越来越多的程序由 LLM 编写时，模型可以协助生成复杂实现的证明，再由证明检查器判断这些证明是否成立〔1〕。

仓库中的主要组件如下。

| 目录 | 用途 |
| --- | --- |
| `rattle/` | 语言、编译器、程序逻辑、标准库和示例 |
| `antt/` | 用于编写合约和证明的依赖类型论及证明助手 |
| `x86-model/` | x86 处理器与 Linux 进程的形式化模型，提供 Lean 和 AnTT 两个版本 |
| `skills/` | 供 AI 编程工具使用的两个 Agent Skills |

## Rattle 与 AnTT 的分工

Rattle 用来编写程序，包括结构体、泛型、trait、借用、模式匹配和异步代码。AnTT（读作 ant）负责表达数学性质并检查证明，它实现了谓词性 Cartesian 立方类型论（Cartesian cubical type theory），受到 Cubical Agda 和 cooltt 等项目的启发〔2〕〔3〕。

一个 Rattle crate 将实现、规格和证明分开放置〔2〕。

| 目录 | 内容 |
| --- | --- |
| `src/` | Rattle 实现和函数合约（`.rt` 文件） |
| `specs/` | 使用 AnTT 编写的数学定义 |
| `proofs/` | 使用 AnTT 编写的证明 |
| `lemmas/` | 可供其他 crate 导入的引理 |

### 函数合约

先看官方指南中的 `max` 示例〔2〕。

```rust
#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ specs.larger x y }
{
    if x < y { y } else { x }
}
```

函数主体与 Rust 基本一致。新增的 `ensures` 表达一个后置条件，返回值必须与数学定义 `specs.larger x y` 相等。

在 `specs/Lib.antt` 中定义 `larger`（省略导入）。

```text
abbrev pub larger : ℕ → ℕ → ℕ
larger x y = cond (ltb x y) y x
```

`ℕ → ℕ → ℕ` 表示接收两个自然数并返回一个自然数。Rattle 中的 `u8` 在合约里对应自然数，`Vec` 则对应数学上的列表。

常见合约语法包括以下几种〔2〕。

| 语法 | 含义 |
| --- | --- |
| `requires { P }` | 每个经过验证的调用方都必须证明 P |
| `ensures { Q }` | 如果函数返回，Q 必须成立 |
| `#[never_panics]` | 函数不会 panic |
| `#[total]` | 函数不会 panic，并在没有线程饥饿的前提下终止，不能进行 IO |

这些保证均以受信任基础和运行环境假设成立为前提。即使标注了 `#[total]`，程序仍可能因堆、栈或线程等资源耗尽而中止，后端定理甚至允许在任意函数调用处发生栈溢出，所以验证通过仍需运行测试确认程序能够实际推进〔5〕。

### 编译器生成证明义务

编译器将合约转换为需要证明的命题（proof obligations）。在 max 的例子中，证明的核心部分如下（来自官方指南，省略模块声明与导入）〔2〕。

```text
max = record {
    returns = λ known. elim known.if-x-y.branch [
        inl way ↦ grind_qf |
        inr way ↦ grind_qf
    ]
}
```

编译器会为每个函数生成一个 record 类型，每个字段对应一项需要完成的证明。可以把编写证明理解为填充一个结构体。

- `known` 包含当前程序路径上的已知事实。
- `elim` 类似模式匹配，可以分别处理条件分支。
- `grind_qf` 是利用等式和算术搜索证明的 tactic。

如果证明无法通过检查，正常的验证构建就会失败。

## 为什么运行时的值也能提前证明？

合约中的逻辑表达式只参与编译期间的证明。`requires` 不会生成运行时检查，调用方必须在验证时建立它要求的性质。输入的实际数值可以到运行时才确定，证明处理的是这些值满足的性质。

例如 `max` 的实现按 `x < y` 分成两条路径。在每条路径中，证明器分别使用对应的大小关系确认结果满足规格。因此无需逐个枚举 `u8` 的 65,536 种输入组合。

普通 Rattle 中，许多运算本身就会生成安全性的证明义务〔2〕。

| 运算 | 需要证明的性质 |
| --- | --- |
| `a + b`、`a - b`、`a * b` | 结果在类型能表示的范围内 |
| `a / b` | 除数非零且商不会溢出 |
| `a[i]` | 下标在合法范围内 |
| `n as u8` | 数值可以用 u8 表示 |

如下标来自用户输入，可以先编写一个 `if i < v.len()` 分支。进入分支后，下标合法就成为证明可使用的事实。对于已经证明安全的访问，普通 Rattle 无需额外的运行时越界检查。

## 合约的价值

### 发现实现错误

假设把 max 的实现写反了（示意代码）。

```rust
if x < y { x } else { y }
```

这段代码仍然满足内存安全和返回类型的约束，但实际上返回较小值。加上 max 的后置条件后，错误实现无法通过功能正确性的证明。

### 将保证传递给调用方

再看一个调用 max 的函数（示意代码，未编译验证）。

```rust
fn gap(a: u8, b: u8) -> u8 {
    let m = max(a, b);
    m - a
}
```

减法需要证明 `m ≥ a` 才能确保不下溢。

| max 提供的信息 | 调用方能够利用的事实 |
| --- | --- |
| 只有返回类型 | m 是 0 到 255 之间的整数，无法单凭类型证明 m ≥ a |
| 合约保证返回较大值 | 可以从 larger 的定义推导出 m ≥ a，从而完成减法的证明 |

如果进一步改成 `m - c`，且 c 与最大值没有关系，就需要运行时分支、额外的前置条件，或者用 `wrapping_sub` 明确表达允许回绕的语义。

对于复杂程序，这种保证更有价值。测试可以选取具体文件验证解压结果，形式化证明则可以针对规格覆盖的所有输入建立同一性质。

规格本身也必须准确表达需求。例如，排序函数如果只保证输出有序，那么无论输入是什么都返回空列表也能满足该性质。完整的排序规格还应要求输出是输入的一个排列。即使证明通过，仍然需要审查合约、数学定义和它们依赖的引理〔5〕。

## 从源代码证明到机器码

Rattle 的一个重要特点是验证范围延伸到了编译产物〔1〕。

<div class="article-image-center">
  <img src="./rattle-images/verification-flow.png" alt="Rattle 验证与编译过程" width="380">
</div>

合约被转换成关于 MIR（中间表示）的证明义务。MIR 具有完整的形式语义，而编译器的后端需要证明从 MIR 到 x86-64 Linux 可执行文件的转换保持语义。

因此，对于没有外部代码的验证构建，在信任前端、工具链和运行环境模型等前提下，可以将 MIR 上的正确性定理传递到实际编译出的程序字节。编译器后端的语义保持定理与业务函数的合约证明共同建立这个保证〔1〕〔5〕。

### 官方展示的项目

以下结果来自项目官方文档，所列性能属于项目公布的初步测试。

- **小型表达式语言编译器**：以解释器作为规格，证明其产生的机器码在 Linux 模型上执行时，打印结果与解释器一致。
- **zlib 解压库**：三个实现以约 500 行的参考解码器作为规格，证明压缩结果能够被参考解码器还原，对于合法压缩流且输出缓冲区足够的情况，解压结果与参考解码器一致，也覆盖内联 AVX-512 汇编。在 AMD 的预热进程、留出文件集测试中，两个优化版本的解压吞吐量分别为 libdeflate 的 1.51 倍和 1.56 倍。新进程的 4 KiB 小块测试中，三个版本则只有 libdeflate 的 0.23–0.36 倍，性能收益与输入和测试条件有关〔6〕。
- **光线追踪器**：证明基于实数的理想化路径追踪规格在一定条件下收敛到渲染方程，再证明浮点、SIMD 和多线程实现满足允许误差的规格〔7〕。
- **数学证明**：项目报告已将 Lean Mathlib 中超过 23 万个定理翻译为 AnTT 并检查。此外，还将一份关于 Dirichlet L 函数的广义黎曼猜想 Lean 证明翻译为约 1.4 GB 的 AnTT 证明项。这个证明尚未经过同行评审，AnTT 的检查也依赖证明内核、命题定义与所选公理〔4〕。
- **x86 模型**：可以启动 Linux，在四核上运行至 shell，并执行 GCC、Python、Java JIT、nginx 和 Doom 等程序。

## 能否渐进式引入证明？

Rattle 提供 Rust 方言，通过 `.rs` 文件或 `#![dialect(Rust)]` 启用。该方言的整数溢出和下标越界行为是 panic，普通代码通常可以自动完成安全性证明，两种方言可以相互调用〔2〕。

在普通 Rattle 中，即使函数没有明确的功能合约，验证构建也会检查安全性所需的证明义务。这样的函数可能 panic、无法终止或返回错误的结果。函数的功能性质可以逐步通过合约、引理和证明加强。

构建系统也提供了快速迭代方式，例如增量检查和只检查特定函数。完整验证仍需要正常构建。若通过 `proved = False` 或 `--unproved` 跳过证明，项目不提供任何正确性保证，包括内存安全，即使源码没有使用 `unsafe`〔2〕〔5〕。

## 与 Rust 的比较

| 维度 | Rust | Rattle |
| --- | --- | --- |
| 类型与借用 | 所有权、借用检查 | 相似机制，自定义类型及泛型参数默认是线性的，可通过 Drop 允许丢弃 |
| 功能正确性 | 通常依赖测试及额外验证工具 | 通过 AnTT 合约与证明表达 |
| 下标越界 | 常规索引具有运行时边界检查，可经优化消除 | 普通方言生成证明义务，Rust 方言保留 panic 行为 |
| 泛型 | 通常采用单态化 | 单态化是可选优化 |
| panic | 可配置展开或中止 | 直接中止 |
| 工具链 | 成熟的 Cargo 生态、多平台 | Bazel 驱动，目前仅支持 x86-64 Linux |

Rattle 的编译速度目标与 O3 优化后端属于工具链自身的设计。官方没有给出开启或跳过证明时的完整性能对比，证明检查本身也需要消耗构建时间。

## 信任边界与现阶段局限

在受信任基础正确、运行环境满足假设的情况下，不含外部代码的完整验证构建保证程序在任意输入和线程调度下没有未定义行为，并满足入口函数 `main` 的合约。该保证不覆盖运行时间、内存用量或侧信道性质〔5〕。

目前还需要考虑以下限制。

- 源语言尚未定义形式语义，前端从 Rattle 源代码到 MIR 的编译正确性仍由使用者信任。
- 工具链自举依赖尚未验证的 AnTT 和 Rust 工具链。虽然后端的源码经过验证，最终运行的 `rattle` 编译器可执行文件是跳过证明构建的，并静态链接 AnTT 和 musl。官方会独立使用 AnTT 重新检查后端证明〔8〕。
- 证明止于 x86 和 Linux 的形式化模型。官方假设处理器符合 x86-64-v3 模型、内核遵守 Linux 6.18 的预期行为、没有调试器和外部内存修改等。Lean 版本模型经过测试，AnTT 版本与其等价仍是受信任假设〔5〕。
- 外部 FFI 调用的合约作为公理接受，验证止于 MIR，整个可执行文件超出后端定理的覆盖范围。错误的外部公理甚至会破坏内存安全保证〔5〕。
- 受信任基础还包括 AnTT 的内核、elaborator（类型推导与证明项展开组件）、缓存以及构建规则等。官方威胁模型记录了已知漏洞，包括陈旧缓存可能导致错误证明被接受、前端可能静默错误编译，以及某些合约可能表达出比读者预期更弱的性质〔5〕。
- 标准库大部分缺少功能合约，例如某些迭代器产出内容的性质目前无法证明。
- 只支持 x86-64 Linux，没有包管理器、过程宏和构建脚本。

Rattle 与 AnTT 目前均是研究预览，不维护、不接受贡献，也未经安全审计。官方明确指出该项目不适用于生产部署或验证不可信代码。

从学习的角度，Rattle 最有意思的地方是把函数正确性转化为可以由机器检查的数学命题，并进一步研究编译过程如何保持这些性质。对于一般工程项目，我仍会选择成熟的 Rust 生态。Rattle 更适合用来理解形式化验证和 AI 辅助证明可能如何结合。

## 参考资料

- 〔1〕[Rattle — 官方项目 README](https://github.com/anthropics/rattle)
- 〔2〕[A guide to Rattle](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md)
- 〔3〕[AnTT — 官方 README](https://github.com/anthropics/rattle/blob/main/antt/README.md)
- 〔4〕[Mathlib and the Generalized Riemann Hypothesis in AnTT](https://github.com/anthropics/rattle/blob/main/antt/mathlib/README.md)
- 〔5〕[Rattle threat model](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md)
- 〔6〕[Verified zlib](https://github.com/anthropics/rattle/blob/main/rattle/examples/zlib/README.md) 与 [性能基准](https://github.com/anthropics/rattle/blob/main/rattle/examples/zlib/benchmark/README.md)
- 〔7〕[A verified ray tracer](https://github.com/anthropics/rattle/blob/main/rattle/examples/ray_tracer/README.md)
- 〔8〕[Rattle 编译器与自举](https://github.com/anthropics/rattle/blob/main/rattle/README.md)
