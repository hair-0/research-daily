# 研究兴趣与选题偏好

本页概括科研日报的公开阅读方向。按 [日报规范](digest-spec.md#选题与评分) 比较候选的贡献、证据、时效性和复现价值。以下级别仅用于发现和比较候选，同一方向可以多篇入选，也可以整期没有条目。

## 当前选题偏好

**具身智能、机器人和大语言模型同等优先。** 每一条线都要单独查找，特别留意改变既有结论的对照实验、失败分析和公开复现。其他领域有重大进展也可登上速览首条。

| 优先级 | 方向 | 重点问题 |
|---|---|---|
| S | 具身智能 | 视觉语言动作模型（VLA）、世界模型、机器人学习、仿真到现实。任务和环境改变后策略能否泛化？ |
| S | 机器人 | 灵巧操作、运动控制、导航、触觉与部署。真机能否稳定运行，成本和失败条件是什么？ |
| S | 大语言模型 | 训练、推理、强化学习、多模态与智能体。对长程任务、推理成本和可靠性的改善能否在独立评测中保持？ |
| A | 前沿技术 | 新架构、计算机视觉、开源模型和推理加速。同等资源下有什么可测量的改变？ |
| A | 机械工程与数学 | 机构设计、传动与驱动、制造、重要数学成果。工程实测能否复核，数学结论核验到了哪一步？ |
| B | AI 产品与开源 | 真正新增的工作流、关键能力、可部署工具。谁现在能用，入口和限制在哪里？ |
| B | 搞机与硬件 | Android、芯片、硬件创新、设备实测。在什么机型、权限和负载条件下值得尝试？ |

## 从方向落到栏目

七个检索方向共用站点现有的五个栏目。按条目的主要贡献选一个位置，其他栏目如有必要只作交叉引用。例如同一项触觉研究，强调策略泛化可进 CS 论文，强调机构制造和传感标定可进机械工程与数学。开源模型的研究结果与权重发布可合成一条。

- **技术与研究**优先看方法、基线、可复现实验和成本。3DGS、逆向渲染、Real2Sim 可按与实际问题的联系参与比较。
- **产品与开源**兼顾科研、创作、办公和开发场景。Codex、Claude、Antigravity、OpenCode 等只是候选来源，连续发版和小参数变更通常跳过。项目优先看可安装性、许可证及相对已有工具的实际增量。
- **设备与硬件**留意系统权限、ROM、Shizuku、性能调度、独立测评，以及嵌入式设备和本地模型部署。优先能看清测试设置、性能、耗电和取舍的材料。

## 兴趣更新与历史资料

维护者明确改变长期偏好时更新本页，只记录可公开的方向。个人草稿、实验观察和内部讨论不进入公开仓。除非另有明确授权，不把其他项目维护者的笔记、博客或学术主页当成本项目的个人偏好来源。

以下原项目资料及 [历史笔记](interest-notes.md) 仅供追溯。当时的「主线」、同步时间和身份均不构成本项目的写稿要求。

<details>
<summary>原项目公开背景与历史阅读线索</summary>

维护对象：Yutian Zhu（GitHub: [rubatotree](https://github.com/rubatotree)）

> 本文件只记录**可公开**的学术身份与研究方向，供日报策展加权。勿写入未公开实验细节、内部会议纪要或私人联系方式。

## 身份（公开）
- 中科大 CS → 北大计院硕
- 现：北大 Graphics Intelligence / Graphics and Interaction Lab（李胜老师）— Embodied AI、3DGS、Neural Rendering
- 曾：中科大 GCL（刘利刚老师）— Neural Rendering、Monte Carlo PDE
- 博客仓：https://github.com/rubatotree/blog
- 学术主页仓：https://github.com/rubatotree/academic

## 近期博客校准
- 2026-09-10：[MiracleAug 博文](https://rubatotree.github.io/blog/posts/miracle-aug-1/) — agentic 具身数据增强走通后的公开卡点（复杂几何建模成本、无示教轨迹校验、Mesh vs 3DGS 瑕疵感、**正向/批渲染开销**、防御性编程）；开放问题是图形学 ↔ LLM 互相替难点。批渲染项提高卡点②权重。细节见 [`interest-notes.md`](./interest-notes.md)。

## 社区兴趣加权（2026-09-22 起）
- **Blender 社区 · 原生 3DGS：** 跟 Blender 5.3+ 将 3D Gaussian Splats 作为 PointCloud 原生类型（导入 PLY/SPZ、Geometry Nodes、Workbench/EEVEE/Cycles）。写稿前核 [5.3 Rendering notes](https://developer.blender.org/docs/release_notes/5.3/rendering/)；关注导出、性能、颜色空间、变换/绑骨后续。与 MiracleAug / agentic Blender 管线交叉，但勿写成已解决 Real2Sim 资产问题。细节见 [`interest-notes.md`](./interest-notes.md)。

## Cream 私聊兴趣加权（2026-09-27）
- **低成本 / 低端机具身 × 合成数据 demo（加权重）：** 跟 on-device VLA / edge robotics runtimes、弱算力合成数据管线、量化蒸馏、student/hobbyist robot stacks；对照 Jetson Thor / Cosmos Edge 时写明「工业边缘 ≠ 学生低端机」。可与 MiracleAug 合成示教交叉，勿压过主菜、勿写成已验证产品结论。细节见 [`interest-notes.md`](./interest-notes.md)。

## notes / blog 校准摘要（2026-09-23 起；2026-09-26 / 2026-10-04 增补）
- **阅读加权（轻）：** VLA 过程监督与 Agent 仿真示范中的显式语言中间量（对照：视频后标注）；公开文献入口见 [`interest-notes.md`](./interest-notes.md)。概念层动机，未验证。
- **阅读加权（轻 · 2026-09-26）：** 已知运动学约束下、同轨迹动态高斯的新视角渲染与运动一致性（对照：新轨迹合成 / 静态编辑后重规划）；公开文献入口见 [`interest-notes.md`](./interest-notes.md)。来自 notes tip `0630f94` 校准，勿复制开题草稿。
- **阅读加权（轻 · 2026-10-04）：** notes tip `207a3b2` 校准——3DGS 部件修复在运动学/接触约束与完好参考条件生成上的文献缺口；批渲染（splat 栅格 vs Cycles/EEVEE）数量级对照加固卡点②；SO-101 公开 URDF 作低成本臂运动学入口。细节见 [`interest-notes.md`](./interest-notes.md)；勿复制 notes 正文或私有外推数字。
- **阅读加权（2026-10-14）：** notes tip `82e3952` 校准——可微路径追踪 × Radiance Cache（Zhang et al. TOG 2026）、高斯光追效率与免排序梯度（GRay / Stoch3DGS）、室内困难场景平面几何先验（PGSR 族）、批渲染光传输复用（残差路径积分 / 控制变量 / 神经缓存）；圈内跟 LLM/Agent 重建 vs 3DGS 讨论。细节见 [`interest-notes.md`](./interest-notes.md)；勿复制 notes 正文、实验指标或投稿排期。
- **blog 草稿（勿引用正文）：** 维护者在写 SIGGRAPH Asia 2026 论文笔记 I（`draft: true`，tip 仍 `8d722e0`）。日报只可跟文中已公开的论文本身，不得复述未发布草稿判断。

## 相关开源（维护者）
- [MiracleAug skill](https://github.com/rubatotree/miracle-aug-skill)：GPT-6 Astra（或同级）驱动的机器人示教增强数据生成（Blender 重建 + 同步轨迹）；细节与试拍见 [`interest-notes.md`](./interest-notes.md)。

</details>
