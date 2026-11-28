# 兴趣随手笔记

随手记录维护者**当前在瞄什么**（试用产品、路过的想法、想扫一眼的前沿），以及与 Bot 的**当日讨论摘要**。  
给日报五区提供补读线索，**不是**正式课题清单。

约定：
- 可公开、可删改；勿写密钥 / 未公开实验 / 私人联系方式（见 `privacy.md`）
- 当前选题以 `research-interests.md` 为准，下方历史条目的「主线」、active 等标记保留当时语境，不覆盖新版偏好
- 有新线索可放入最符合的现有分区，不另设「新兴趣相关」分区
- 每条建议带日期；过时可标 `archived` 或删掉
- **同步节奏：** Cream 在每日兴趣同步（平台 cron **04:45**）汇总当天讨论并更新本文件；平时聊天可随时追加兴趣，不须等同步点。同步结束后**须私聊用户**简报主要新增；无新增也要说明「今日无新增」。

---

## 2026-10-14 · 当日校准摘要（notes · 无 Cream 私聊）

自上次兴趣同步以来，**未**与 Cream 新增可公开兴趣讨论。按 `research-interests.md`「notes 与 blog 联合校准」扫到 notes tip `207a3b2`→`82e3952`（2026-10-11 周报与逆渲染/批渲染阅读整理）。只提炼**已公开文献与公开讨论**层面的阅读加权，与 2026-10-08「真实场景 3DGS 逆渲染、效率与鲁棒性」主线同向；**不**复制 notes 正文、实验观察、指标、排期或投稿计划。

1. **阅读加权（中）：可微路径追踪 × Radiance Cache** — [Radiance Caching for Differentiable Path Tracing](https://rgl.epfl.ch/publications/Zhang2026Cache)（Zhang, Vicini, Winberg, Garbin, Jakob · ACM TOG 45, 2026-07 / SIGGRAPH 2026）：用空间 blending field 在 cache 估计与无偏 BSDF 续追之间局部插值，报告相对 PRB 等的速度与鲁棒性提升，且光照不可唯一辨识时仍能恢复材质。日报可重点跟：此类 cache 思路迁移到 3DGS / 高斯光追逆渲染的公开工作，以及「重建出的辐射场哪部分可信、可当缓存」的讨论。
2. **阅读加权（中）：高斯光追的效率与梯度一致性** — [GRay](https://repo-sam.inria.fr/nerphys/gray/)（Poirier-Ginter, Lalonde, Drettakis · I3D 2026 / PACMCGIT；[arXiv:2606.30869](https://arxiv.org/abs/2606.30869)）：稠密初始化 + 小高斯，使光追优化/渲染接近 3DGS 速度；[Stochastic Ray Tracing for the Reconstruction of 3DGS](https://xupaya.github.io/stoch3DGS/)（Xu et al. · CVPR 2026；[arXiv:2603.23637](https://arxiv.org/abs/2603.23637)）：免排序、无偏 MC 梯度估计，并延伸到可重光照 3DGS 的光追阴影。两者分别从「减少相交」与「免排序」两侧降低光追代价，是卡点②（正向/逆向效率）的直接对照族。
3. **阅读加权（轻）：困难室内场景的平面/表面几何先验** — [PGSR](https://arxiv.org/abs/2406.06521)（arXiv 2024-06 首次挂出）等平面约束高斯表面重建，对照反光平面、视角覆盖不全、纹理稀少的室内采集；与 10-08「弱几何先验、室内不完整采集」同向。
4. **阅读加权（轻）：批渲染中的光传输复用** — 公开文献族：[Residual Path Integrals for Re-rendering](https://iliyan.com/publications/ResidualPathIntegral/)（Xu et al. 2024）、图像空间/递归控制变量（Rousselle et al. 2016；[Nicolet et al. 2023](https://rgl.epfl.ch/publications/Nicolet2023Recursive)；[Imperfect Image-Space Control Variates](https://cglab.gist.ac.kr/siga25iicv/), SIGGRAPH Asia 2025）、Neural Radiosity / 神经辐射缓存、ReSTIR/GRIS 重采样。用于一批相近场景（局部编辑、材质/光照/相机变化）的渲染成本分摊；与既有卡点②与 MiracleAug 批渲交叉。只作阅读入口，不写任何未公开推导结论或算法设想。
5. **圈内讨论（轻）：LLM/Agent 驱动重建 vs 3DGS** — [kaloyan.blog：AI 模型在 Blender 中重建照片](https://kaloyan.blog/ai-models-rebuild-a-photo-in-blender) 横向比较多模型的场景重建；[4DCodeBench](https://4dcodebench.com/) 让 Agent 写代码重建物理视频，直指 Real2Sim，但多数 Agent 偏运动学还原而非物理还原。日报可在「圈内动态」里跟这类比较，并对照「3DGS 高保真还原在大模型冲击下的独特价值」（影视/游戏资产质量门槛）这一开放问题。
6. **具身（次要，维持 10-08 优先级）：** 继续精选 π0.5 等 VLA 基座在分布内/外泛化与换环境鲁棒性方面的**公开**评测；维护者公开仓 [rubatotree/lerobot-monitor](https://github.com/rubatotree/lerobot-monitor) 可作远程推理工具参考。
7. **blog / academic：** blog tip 仍 `8d722e0`；academic 仍 `f19a697`。无新公开发布增量。

- **禁止写入：** notes 周报/报告正文、内部实验现象与指标、项目内部命名、组会/投稿排期、本机路径。
- **状态：** active · reading · from-notes-calibration · tip=`82e3952`

---

## 2026-10-08 · 选题优先级调整

- **当前主线：** 真实场景 3DGS 逆向渲染、可重光照资产质量与渲染效率；具体加权以 `research-interests.md` 为准。
- **优先阅读：** 弱几何先验、室内不完整采集、目标物体材质/光照解耦、高斯光追及可微优化的鲁棒性、质量与成本。
- **历史条目处理：** 下方日期较早的 MiracleAug、绑定、动态高斯与具身兴趣保留作历史线索；其中 active / strong / 主线等标记均受本次调整约束，不自动恢复旧优先级。已有策略训练相关高信号更新继续精选。
- **公开范围：** 仅更新选题方向，不记录未公开机制、实验观察、合作安排或投稿计划。
- **状态：** active · explicit-priority-update · 2026-10-08

---

## 2026-10-04 · 当日校准摘要（notes · 无 Cream 私聊）

自上次兴趣同步以来，**未**与 Cream 新增可公开兴趣讨论。按 `research-interests.md`「notes 与 blog 联合校准」扫到 notes tip `f5a747a`→`207a3b2`（Cream 夜间兴趣小实验汇总入 notes；**勿**复制私有 scratch 路径、本机测量或未公开外推数字）：

1. **阅读加权（轻）：3DGS 部件修复文献缺口细化** — 详见下方专题。公开文献族（GSComplete / InFusion / FocusGS / GOC 等）覆盖残缺补全、场景 inpainting、局部 repair、几何表面补全；交叉缺口是**运动学/接触约束下的局部高斯修复**，以及**破损件相对完好示教/合成参考的条件生成**；评测多偏 NVS/CLIP/几何完整度，而非抓取/装配公差。与既有「3DGS 分割部件修复」思路条交叉，概念层，未验证。
2. **阅读加权（轻）：批渲染代价数量级对照** — 详见下方专题。公开 Kerbl et al. 3DGS 栅格吞吐相对 Cycles / EEVEE 的数量级差距，继续加固 MiracleAug / PTIR 卡点②（正向批渲染）阅读权重；只写定性对照，不写本机外推帧时或云成本。
3. **低端具身交叉：SO-101 作为公开低成本臂运动学参考** — 可并入既有「低成本 / 低端机具身 × 合成数据 demo」阅读加权：HF LeRobot SO-101 文档与 TheRobotStudio 公开 URDF 提供可核验的关节限位/运动学入口；概念层对照，勿写入本地可达域体积等私有复算数字。
4. **Blender 5.3 原生 3DGS：** 经 [developer release notes · Rendering](https://developer.blender.org/docs/release_notes/5.3/rendering/) 再确认官方 Limitations（性能、sRGB 训练假设、线性空间偏差、Apply Transform 对 scale/rotation/SH）；细节仍见 2026-09-22 专题，此处不重复展开。
5. **blog / academic：** blog tip 仍 `8d722e0`；academic 仍 `f19a697`。无新公开发布增量。

---

## 2026-10-03 · 3DGS 部件修复 · 运动学/接触约束缺口（阅读兴趣 · 轻加权）

- **触发：** notes 仓 tip `207a3b2`（2026-10-03 兴趣小实验汇总）对公开文献 Limitations 的交叉阅读；校准既有「3DGS 分割部件修复」思路条。
- **公开阅读口径：** GSComplete / InFusion / FocusGS / GOC 等已覆盖残缺补全、场景 inpainting、局部 repair、几何表面补全；文献交叉后仍偏缺的是——在**运动学或接触约束**下做局部高斯修复，以及以**完好示教/合成参考**条件生成破损件；下游评测若只报 NVS/CLIP/几何完整度，对抓取/装配公差信号不足。
- **性质：** 综述层阅读加权。**不是**已证实缺口结论，**不**声称本地已跑训练或设计了评测协议。
- **日报怎么用：** 「新兴趣相关」可轻扫上述公开族的 Limitations / 评测设定，并与卡点①拆分绑定、MiracleAug 可编辑动态资产交叉；点明「约束修复 / 完好参考条件生成」是否仍空。勿写「首次」、勿编造本地实验。
- **禁止写入：** notes / interest-lab 正文、本机路径、未公开外推数字、私人排期。
- **状态：** active · reading · light-weight · from-notes-calibration · tip=`207a3b2`

---

## 2026-10-03 · 批渲染代价数量级（阅读兴趣 · 轻加权 · 加固卡点②）

- **触发：** 同上 notes tip `207a3b2`；对照公开 3DGS 栅格吞吐与 Cycles / EEVEE 批渲成本叙事。
- **公开对照口径：** Kerbl et al.（TOG 2023 / [arXiv:2308.04079](https://arxiv.org/abs/2308.04079)）报告的 CUDA 栅格吞吐，相对路径追踪级 Cycles（及通常更轻但仍远重于 splat 栅格的 EEVEE）在**大规模多视图 / 示教批渲**场景下可差多个数量级——与 MiracleAug 博文「正向 / Batch 渲染仍是重大开销」及 PTIR 卡点②同向。
- **性质：** 公开文献与手册量级的阅读加固。**不是**本机 GPU/Blender 实测；**禁止**把私有帧时外推、云成本区间 或特定机型假设写成事实。
- **日报怎么用：** 写卡点②或 MiracleAug 批渲交叉时，可用「splat 栅格 vs 路径追踪级批渲」的定性数量级对照；Blender 5.3 原生 splat 官方已称性能不理想，勿默认等同论文 CUDA rasterizer。勿压过主菜、勿编造本地 FPS。
- **禁止写入：** 本机硬件状态、私有外推表、自动化内部路径。
- **状态：** active · reading · light-weight · reinforces-batch-render · from-notes-calibration · tip=`207a3b2`

---

## 2026-09-27 · 当日讨论摘要（Cream 私聊）


1. **阅读+工程兴趣（加权重）：低成本 / 低端机具身 × 合成数据 demo** — 详见下方专题。GPT-6 Astra 抬高合成数据能力后，维护者计划本年度认真研究合成数据利用、加深具身学习，并做出能在本人这类低端机上跑通的 demo；假设行业对真实「学生机 / 弱消费卡 / 无机队」约束投入不足，可能有补缺口空间。调研结论见专题（工业边缘 ≠ 学生低端机）。

---

## 2026-09-27 · 低成本 / 低端机具身 × 合成数据 demo（阅读+工程兴趣 · 加权重）

- **触发：** Cream 私聊。GPT-6 Astra 抬高合成数据能力，但维护者缺少更好的真机与 GPU；计划本年度认真研究合成数据利用、加深具身学习，并交付能在本人这类低端机上运行的 demo。假设：行业对真实低端 / 学生机约束投入不足 → 可能有补缺口创新空间；请日报侧经兴趣笔记加权跟读。
- **性质：** 阅读加权 + 工程兴趣 / 年度方向假设。**不是**已验证产品结论，**不**声称「业界完全不关心边缘」，也**不**自动扩大毕设范围。
- **调研结论摘要（事实口径）：** 业界**确实关心** edge / on-device 部署，但主流靶点是 **机器人 SoC**（Jetson Orin / Thor、Cosmos 3 Edge、Agibot π0.5-on-Thor 工程帖、AWS Physical AI 工具链中的 Jetson 边缘阶段）——不是实验室级消费本或入门 GPU。**训练 / foundation 后训练**仍以大规模 GPU 集群为中心（如 NVIDIA 博客中 Cosmos Edge 后训练在多节点 GB200 级上验证）。真正的 **低端 / 学生机**栈（弱消费卡、无机队、真机有限）更多落在爱好者 / 开源边缘运行时 / 成本敏感 DIY，相对 foundation 竞赛仍偏被忽视。可补缺口：适配弱算力的合成数据管线、弱机载蒸馏/量化/运行时、无需 Thor 级硬件即可演示的 demo。口径：**主流工业边缘 ≠ 学生低端机**。
- **公开低成本臂参考（2026-10-04 校准增补）：** [LeRobot SO-101](https://huggingface.co/docs/lerobot) 文档与 TheRobotStudio 公开 URDF 可作为学生/爱好者级机械臂运动学入口（关节限位可核验）；只作阅读对照，勿写入本地可达域复算数字。
- **与 MiracleAug 主线关系：** 合成数据是主杠杆时，低端机上的训练 / 仿真 / 渲染预算成为硬约束；可与 agentic 合成示教增强交叉，但不替换 PTIR / MiracleAug 策展主菜。
- **日报怎么用：** 「新兴趣相关」可轻扫：on-device VLA / edge robotics runtimes、量化蒸馏、synthetic data for weak compute、student/hobbyist robot stacks；对照 Jetson Thor / Cosmos Edge 工业边缘标准，点明「工业边缘 ≠ 学生低端机」缺口。可与 MiracleAug / agentic 合成示教增强交叉。**勿压过** PTIR / MiracleAug 主菜；勿写成已验证产品结论。
- **禁止写入：** 私人吐槽原文、未公开实验细节与资源额度、私人排期、未验证「业界完全无视边缘」类断言。
- **状态：** active · reading+engineering · strong · 加权重 · from-cream-chat · 2026-09-27

---

## 2026-09-26 · 当日校准摘要（notes · 无 Cream 私聊）

自上次兴趣同步以来，**未**与 Cream 新增可公开兴趣讨论。按 `research-interests.md`「notes 与 blog 联合校准」扫到：

1. **阅读加权：已知运动学约束下的同轨迹动态高斯重放 / 新视角一致性** — 详见下方专题。来自 notes 仓 2026-09-26 开题写作收敛（tip `3851764`→`0630f94`）；概念层动机与阅读线索，未验证，不替换 MiracleAug 工程主线。
2. **blog / academic：** blog tip 仍为 `8d722e0`（SA 2026 论文笔记草稿未变，仍勿引用草稿正文）；academic 无新公开发布。

---

## 2026-09-26 · 已知运动学 × 同轨迹新视角重放（阅读兴趣 · 轻加权）

- **触发：** notes 仓 2026-09-26 记录维护者开题写作收敛到一类可公开跟读的问题族：共享规范场景与稀疏同步相机下，**已知机器人运动学**能否改善**同一段已记录操作**的新视角渲染与运动一致性（同轨迹重放）。新物体布局与新动作轨迹合成**不是**该收敛下的基本目标表述。
- **公开题目口径：** 《面向具身智能应用的 4D 高斯泼溅场景重建》 / *4D Gaussian Splatting Scene Reconstruction for Embodied AI Applications*（此处 4D 指时变三维高斯场景表示，不等于绑定某一特定方法专名）。
- **性质：** 研究动机 / 阅读加权。**不是**已证实结论，**不**把未公开开题正文、评审意见或实验协议写成已开展结果。
- **日报怎么用：** 「新兴趣相关」可轻扫公开对照族——运动学/结构驱动的操作场景动态高斯（如 [ManiSplat](https://arxiv.org/abs/2606.10645)）、示教资产复用与编辑后重规划（如 [RoboSplat](https://yangsizhe.github.io/robosplat/)（[arXiv:2504.13175](https://arxiv.org/abs/2504.13175)））、控制点/骨架驱动动态高斯（SC-GS、SV-GS）等；点明与卡点①拆分绑定、MiracleAug 可编辑动态资产的交叉。写稿时区分「同轨迹新视角重放」与「新轨迹合成 / 静态编辑后重规划」。勿写「首次」、勿编造本地实验。
- **禁止写入：** notes / 开题草稿正文、评审意见细节、未公开实验设计与任务细节、资源额度、私人排期、导师/教务登记状态。
- **状态：** active · reading · light-weight · from-notes-calibration · tip=`0630f94`

---

## 2026-09-23 · 当日校准摘要（notes · 无 Cream 私聊）

自上次兴趣同步以来，**未**与 Cream 新增可公开兴趣讨论。按 `research-interests.md`「notes 与 blog 联合校准」扫到：

1. **阅读加权：VLA 过程监督 / Agent 仿真示范中的显式语言中间量** — 详见下方专题。来自 notes 仓当日整理；概念层动机，未验证，不替换 MiracleAug 工程主线。
2. **blog 草稿信号（未发布）：** `siga26-paper-notes-1.typ`（`draft: true`，commit `8d722e0`）在建 SIGGRAPH Asia 2026 论文阅读骨架。**不得**把草稿判断搬进公开日报；仅可把其中已公开的论文族当作「新兴趣相关」轻扫线索（见专题）。

---

## 2026-09-23 · VLA 过程监督与 Agent 仿真示范（阅读兴趣 · 轻加权）

- **触发：** notes 仓 2026-09-23 记录维护者对一类问题的关注：把 VLA 的语言模态当作可读写的语义中间量；由较强 LLM Agent 在仿真中联合产生显式决策过程与动作轨迹，再蒸馏给 VLA；视频事后意图标注作为对照路线。
- **性质：** 研究动机 / 阅读加权。**不是**已证实结论，**不**自动扩大毕设范围，也**不**写成已实现系统或「优于人类示范」。
- **日报怎么用：** 「新兴趣相关」可轻扫公开文献族——[ECoT](https://embodied-cot.github.io/)（具身推理监督）、[pi0.5](https://www.pi.website/blog/pi05) / [MEM](https://www.pi.website/research/memory)、[Gemini Robotics-ER](https://deepmind.google/blog/gemini-robotics-er-1-6/)、[GenSim](https://gen-sim.github.io/)、[R&B-EnCoRe](https://milanganai.github.io/rnb-encore/) 等；点明与 agentic 示教增强 / 失败驱动造数主线的交叉。勿写「首次」、勿编造本地实验。
- **禁止写入：** notes 正文、未公开实验设计与任务细节、资源额度、私人排期、草稿判断。
- **状态：** active · reading · light-weight · from-notes-calibration

---

## 2026-09-22 · blog 草稿校准：SIGGRAPH Asia 2026 论文笔记 I（未发布）

- **源：** [rubatotree/blog](https://github.com/rubatotree/blog) `content/posts/siga26-paper-notes-1.typ` · commit `8d722e0` · **`draft: true`（站点未公开发布）**
- **公开可用的阅读线索（仅论文本身已公开，草稿正文勿抄）：** Neural Radiosity / glossy 实时（OctaOctree）、抓取几何表示（InterMASH）、部件装配与检索（PART）、可微 specular 渲染（Projected Specular Manifolds）、3DGS 光线追踪近似 splat 速度（GRay，I3D 2026，文中作补充）。
- **日报怎么用：** 可在圈内或「新兴趣相关」跟上述已公开论文的社区讨论/开源；**禁止**引用或复述未发布博文中的个人判断、内部关系或未定稿表述。
- **状态：** draft-blog · reading-list · do-not-quote-draft

## 2026-09-22 · 当日讨论摘要

1. **新兴趣：Blender 社区动态，尤其 3DGS 原生表示接入** — 详见下方专题。维护者要求日报侧留意 Blender 社区最新动态，重点跟 **3D Gaussian Splatting 接入 Blender 原生表示 / 导入渲染管线**（不再只靠第三方插件）。

---

## 2026-09-22 · Blender 社区 · 原生 3DGS 表示（强兴趣 · 加权重）

- **触发：** 维护者明确要求翻 Blender 社区最新动态，尤其最新 **3DGS → Blender 原生表示** 线。
- **当前公开高信号（录入时快照，写稿前须再核官方 release notes）：**
  - **Blender 5.3**（alpha；完整版计划约 **2026-11-10**）加入 **原生 3D Gaussian Splat 导入与渲染**（[开发者文档 · Rendering](https://developer.blender.org/docs/release_notes/5.3/rendering/)，PR#163102）。
  - **表示：** PointCloud data-block 新增 `Type`：`Points` / **`3D Gaussian Splats`**；属性含 scale、quaternion、`radiance:base`、`radiance:sh_*` 等。
  - **导入：** PLY（自动检测 splat）、SPZ（至 v4）；Geometry Nodes：`Set Point Cloud Type`、`Import SPZ`；Import PLY 输出改名为 Geometry。
  - **渲染：** Workbench / EEVEE / Cycles 均可；默认 emissive。
  - **已知限制（官方）：** 性能仍不理想；sRGB 训练假设 vs 线性渲染在低不透明度/高 radiance 处偏差；Apply Transform 尚未正确处理 scale/rotation/SH；**尚无导出**。
  - 此前依赖 BlendSplat / KIRI 等插件；设计任务约 2026-06 由 Sergey 等推进（社区报道可参考，写稿时链回官方）。
- **与主线关系：** 直接撞上 MiracleAug / Astra+Blender / Real2Sim 资产入口——原生 splat 公民化后，agentic DCC 与示教增强可少一层插件依赖；仍须区分「能导入渲染」≠「可编辑绑骨 / 可导出仿真资产」。对照主线卡点①拆分绑定与②正向效率时可用。
- **日报怎么用：** 「新兴趣相关」或圈内可跟 **Blender 5.3 原生 3DGS**、官方 release notes / developer forum / 社区实测（性能、颜色、导出缺口）；有实质进展（beta、导出、rigging 行为落地）再升格速览。**勿压过** PTIR / MiracleAug 主菜；禁止编造未发布能力。
- **状态：** active · strong · watch-blender-native-3dgs · 加权重


## 2026-09-10 · 当日讨论摘要

1. **MiracleAug skill 开源与试跑（主线活动）** — 详见下方专题。用户发布 [rubatotree/miracle-aug-skill](https://github.com/rubatotree/miracle-aug-skill)，并拍摄较复杂具身场景试用该 skill。
2. **Agentic 数据增强 → 弱点驱动闭环（方向讨论）** — 将 skill 定位为 agentic data augmentation；下一步开放问题是自动测 policy 失败条件（视角/物体位姿/背景等），再按薄弱面定向调用增强并再训（「缺什么补什么」；与 DAgger 类回环同族）。**公开笔记不记录私人对话原文。**
3. **博客更新（强校准信号）** — 新文 [MiracleAug: 用 GPT-6 Astra 点燃具身数据增强的核弹吧](https://rubatotree.github.io/blog/posts/miracle-aug-1/)（仓 commit `6fad74d`）；详见下方「博客校准」条。

---

## 2026-09-09 · MiracleAug：Astra → 机器人增强数据（强信号）

- **仓库：** https://github.com/rubatotree/miracle-aug-skill  
  - 简介：GPT-6 Astra → Robot Augmentation Data Generation  
  - 定位：agent skill；单次示教 → 可编辑 Blender 重建 + 任务一致的增强示教（同步机器人轨迹）
- **能力摘要（公开 README）：** 视频 / 本地数据集 / HF episode 入口；先存可审 scene checkpoint，再按配额生成并校验原生数据集；强调度量几何、CAD/URDF 运动学、标定相机与运动、光/材质/环境/物体/轨迹强弱变化；未见表面与无关节输入时的运动须标为推断，不冒充录制 GT。
- **今日实践：** 拍摄**较复杂的具身场景**，尝试用该 skill 跑通管线（效果细节未公开写入；日报勿编造指标）。
- **方向延展（公开概念层）：** 工作本质可概括为 **agentic data augmentation**。现版偏「人指定增强类型与范围」；开放路线是更自动的闭环——先测当前 policy 在哪些条件易失败，再让系统判断最值得补的数据并调用 MiracleAug 定向生成后重训（「根据模型弱点主动造最有价值的数据」）。与此前示意的 **DAgger 类回环**同族，公开笔记记为兴趣加权，**勿写成已实现系统或组内计划。**
- **工程观察（定性、无数字）：** 复杂场景试跑中，几何复杂物体变多时，大模型侧迭代建模耗时明显上升——可作为 agentic reconstruction 瓶颈信号，供日报扫「复杂几何 / 部件级重建效率」时对照，**禁止编造耗时数字。**
- **与主线关系：** 承接「Astra + Blender 跑具身管线」试玩，落到可复用的开源 skill；日报「新兴趣相关」可跟 agentic DCC / Real2Sim 数据引擎 / 示教增强 / failure-driven 数据闭环交叉，**勿压过** PTIR 卡点策展，也勿写入未公开场景隐私、私人对话或实验数字。
- **状态：** active · strong · shipping · roadmap-open · **博客已公开**（见校准条）



## 2026-09-10 · 博客校准：MiracleAug 公开笔记（强信号）

- **文：** [MiracleAug: 用 GPT-6 Astra 点燃具身数据增强的核弹吧](https://rubatotree.github.io/blog/posts/miracle-aug-1/)  
  - 源仓：`content/posts/miracle-aug-1.typ` · commit `6fad74d`（`docs: Update miracle aug doc init`）  
  - 标签：计算机图形学 / 具身智能 / Agent / Blender · 日期 2026-09-10
- **公开主张（概念层）：** GPT-6 Astra + Blender 可走通具身数据增强管线中的几乎所有环节；开源 skill 见 [miracle-aug-skill](https://github.com/rubatotree/miracle-aug-skill)。
- **文中公开的卡点观察（供日报加权，勿编造数字）：**
  1. **复杂几何物体多** → 大模型迭代建模极耗 token/时间（与此前兴趣笔记定性观察一致）
  2. **无示教轨迹生成** → 物理正确性验证很久
  3. **Mesh 表示** 相对 3DGS 少「瑕疵感 / 随机性」（表示选择问题，也许可解）
  4. **正向 / Batch 渲染** 仍是重大开销（上千条示教缺好的批渲染）← **直接撞上 PTIR 卡点②正向效率**
  5. **防御性编程**（反复校验轨迹 / 压缩帧）放大时间与 token
- **开放研究问题（博文收束，日报可跟）：** 何处用传统图形学替掉 LLM 管线难点、何处用 LLM 替掉传统图形学难点、LLM 方法带来哪些新可能性。可与「弱点驱动造数 / DAgger 类回环」并列为 agentic 数据引擎交叉兴趣。
- **日报怎么用：** 「新兴趣相关」与圈内交叉可跟 agentic DCC / Real2Sim 数据增强 / batch rendering for demo fleets；**勿压过**拆分绑定 · 逆渲染主菜；禁止写入未公开实验数字或私人对话。
- **状态：** active · strong · blog-published · 校准主线权重↑（尤其批渲染）

## 2026-09-08 · 当日讨论摘要

与 Cream 聊天中触及的兴趣信号（供 9/9 日报参考）：

1. **3D 生成（轻度）** — 试用 TripoAI 后想了解前沿；Mesh+PBR vs 生成式 3DGS vs 仿真就绪三角前馈。详见专题条。
2. **GPT-6 Astra × 创作者舆论（路过）** — Blender 广告争议 + computer-use 操 DCC 兴奋；学术图形共同体暂无集体表态。
3. **3DGS 语义分割后部件修复（思路讨论）** — 分割部件破损/碎点；拟用 fail–GT pair 训 diffusion，可微渲染监督 + 拼回整场对齐原 3DGS。调研无整条同款（近邻 Clean-GS / PartGen / GSFix3D）。贴近卡点「拆分绑定」。
4. **GPT-Astra 跑通具身管线试玩（强信号）** — 把原 Real→Sim→Real 图里「重建 / 拆分绑定 / 数据增强」改成 **GPT-6 Astra + Blender 自动**；用户结论：效果「非常非常好」。日报可跟「agentic DCC + 具身数据引擎」交叉，仍勿写成已发表结论或泄露未公开实验数字。

---

## 2026-09-08 · 3D 生成（轻度兴趣）

- **触发：** 试用了 [Tripo AI](https://www.tripo3d.ai/)（文中常写作 Tripo / TripoAI 3D）一类 **图像/文本 → 3D 资产** 产品，开始想随便了解「最前沿在做什么」。
- **性质：** **只是兴趣**，不是把主线改成生成式 3D；PTIR-GS / Real2Sim / 可编辑动态资产仍是主加权。
- **想扫的方向（开放列表，可增删）：**
  - 前馈 / 大规模重建与生成：从单图、少图、视频到 mesh / 3DGS / 高斯–网格混合
  - 生成资产的**可编辑性、拓扑/绑骨友好性**（能否接 Real2Sim / 仿真）
  - 与具身数据管线的交界面：生成式资产当示教增强 / 场景填充时，几何与材质可信度如何
  - 开源基线 vs 闭源产品（Tripo、同类商业管线）各自卡在哪
  - （讨论补充）仿真就绪表示 vs 纯观感生成；产品级 mesh 管线 vs 学术前馈重建
- **日报怎么用：** 可在「新兴趣相关」放 1–3 条**前沿扫描**（近期顶会/预印本或重要开源），点明在做什么、和主线差在哪；勿冲淡绑定 / 逆渲染 / 批渲染主菜。
- **状态：** active · casual

---

## 2026-09-08 · 3DGS 分割部件修复（思路 · 讨论）

- **问题：** 现有语义分割得到的子 3DGS 常破损，且伴有零碎多余高斯。
- **设想：** 用分割 GT × 算法 fail 构造坏–好 pair 训 diffusion；坏部件进 diffusion 得修补结果，经可微渲染监督；修复中另将「在修部件 + 其它部件」拼回，与原完整 3DGS 渲染做一致性 loss。
- **文献印象：** 无整条同款；近邻为 Clean-GS/COB-GS（清理）、场景级 GS inpaint/repair（RI3D、GSFix3D 等）、PartGen（部件补全再拼）。
- **状态：** active · idea · 贴近主线卡点①拆分绑定

---

## 2026-09-08 · GPT-Astra × 具身管线试玩（强兴趣）

- **触发：** 直接用 GPT-6 Astra（+ Blender computer-use）尝试原先规划的具身 Real→Sim→Real 管线环节。
- **相对原图的变化（概念层）：** 重建 / 拆分与绑定 / 数据增强 从「自研可微渲染栈 + 手工绑骨」叙事，转向 **Astra 驱动 DCC 自动完成**；采集与 VLA / failure 回环仍在。
- **主观结论：** 效果非常好（用户原话量级）；冲击感强。
- **对研究的开放问题（公开可写）：**
  - 哪些卡点被「操 DCC 的智能体」绕开了，哪些仍要物理/可微渲染（材质、可重光照、批渲染效率、仿真接触精度）？
  - 生成/重建资产是否达到示教增强与 Sim2Real 所需的几何–材质可信度？
  - 与 PTIR-GS 主线是替代、互补，还是变成「上游资产入口」？
- **日报怎么用：** 「新兴趣相关」可扫 agentic 3D / Blender 工作流 / 具身数据引擎交叉工作；**禁止**写入未公开实验细节、组内计划或私人对话。
- **状态：** active · strong · watch

