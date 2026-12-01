# 研究兴趣（公开摘要）

维护对象：Yutian Zhu（GitHub: [rubatotree](https://github.com/rubatotree)）

> 本文件只记录**可公开**的学术身份与研究方向，供日报策展加权。勿写入未公开实验细节、内部会议纪要或私人联系方式。

## 身份（公开）
- 中科大 CS → 北大计院硕
- 现：北大 Graphics Intelligence / Graphics and Interaction Lab（李胜老师）— Embodied AI、3DGS、Neural Rendering
- 曾：中科大 GCL（刘利刚老师）— Neural Rendering、Monte Carlo PDE
- 博客仓：https://github.com/rubatotree/blog
- 学术主页仓：https://github.com/rubatotree/academic

## 当前选题偏好（2026-11-28 起）

按 `digest-spec.md` 的五区策展，优先帮助维护者持续跟进**具身智能、机器人和大语言模型**，并保持产品、机械工程与数学、开源、搞机的独立视角。以下是日报阅读偏好，不替代维护者未公开的研究规划。

- **CS 论文**优先具身模型与策略、真实机器人数据与评测、操作与导航、LLM 的训练、推理和 Agent。关注与这些方向直接相关的计算机视觉、机器学习和系统工作。看任务设定、真实部署、泛化和成本的证据，优先写有明确方法增量或评测价值的工作。
- **AI 产品**优先 Codex 桌面端、Claude Desktop、Google Antigravity、OpenCode、Meta AI 等主流面向个人的软件。更在意用户实际能试到的新能力、新平台、订阅和可用范围，不拿纯模型榜单、API 或企业方案当消费产品。行业早晚报只作线索，回查产品官方发布。
- **机械工程与数学**分别跟工程实测和纯数学。工程关注机器人机构、传动与驱动、制造；数学可从钰子一、陶哲轩和 3Blue1Brown 的公开内容发现线索，留意重要证明从声明到核验的进展，不强行挂到当前研究课题。两条线都查，合计至少一条。
- **开源项目**从 HelloGitHub、F-Droid、Droid-ify、GitHub 项目与 Releases 找可核实的新项目、关键版本和好用的开源 Android 工具，也关注维护方实际改变了什么政策。回查上游仓库、许可证和版本记录，政策以官方变更公告为准。
- **搞机发烧友动态**从酷安原帖、B 站极客湾（Geekerwan）的原视频或动态找线索。优先 Android、Root、Shizuku、ROM/刷机、设备云控、性能与硬件调度、新电子产品测评，以及 Scene、Brevent、MD SE、Ice Box、MT 管理器等工具的实用更新。装机、家用服务器、嵌入式 DIY 和本地模型部署仍可选，优先能看清测试条件与适用范围的内容。

每期正文与私聊简报的五个栏目各至少一条。当天无合适内容时依 `digest-spec.md` 扩窗或选未收录的代表条目，标原始日期和补读理由。

3DGS、逆向渲染和 Real2Sim 等历史兴趣仍可作为候选，有强相关或明确技术价值时收录，不再统领日报或占固定位置。旧笔记里的 active、strong 和「主线」标记按当时语境理解，不覆盖这份选题偏好。

## notes 与 blog 联合校准（每日必做）

`rubatotree/notes` 是 Agent 科研对话笔记及维护者科研零散想法的整理仓库，与 `rubatotree/blog` 同等重点关注；`academic` 继续用于公开身份与成果核验。Cocoa、Cream 及后续所有维护 Bot 均执行：

- 每日兴趣同步及实际写稿前，检查 notes 与 blog 自上次成功检查以来的 commits，并阅读相关变更正文，不能只看提交标题或网页。首次接入时先了解当前研究状态，再按需阅读近期笔记。
- 根据新增研究问题、阅读线索和明确偏好调整选题权重；区分用户意图、自述观察、Agent 建议、待验证假设与已验证结果，零散想法不自动替换既定分区或选题偏好。
- 私有运行记录保留成功读取的版本和日期；读取失败不推进检查点，并如实说明，不能当作没有更新。
- notes 的可访问性不等于公开授权；具体研究设想、实验细节、草稿、私人信息及笔记正文不得直接复制到公开日报或 meta。这里只公开通用规则，可公开的兴趣摘要仍遵守 `privacy.md`。
- Cream 的既有每日兴趣同步纳入同样检查；Cocoa 及接管写稿者仍核对源仓增量。发布任务先执行成功守卫和认领，已发布即退出；独立兴趣同步继续按原职责执行。

## 更新约定
兴趣漂移时，优先改本文件与 `LONG_TERM_MEMORY.md`，再改定时任务 prompt；勿把私人草稿直接贴进公开仓。

## 随手兴趣笔记
轻度、易变的兴趣记在 [`interest-notes.md`](./interest-notes.md)。写作前按需取用匹配分区的线索，以本页「当前选题偏好」为准。Cream 于每日兴趣同步（平台 cron **04:45**）汇总当天讨论并更新该文件。

以下保留历史上的公开阅读线索，供相关条目对照，不作为当期固定优先级。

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
