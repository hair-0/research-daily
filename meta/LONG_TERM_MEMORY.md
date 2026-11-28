# 科研日报 · 长期记忆（公开仓）

本文档是 **公开可克隆** 的长期记忆主文档，供继任 Bot / 人类维护者接手。  
**不含密钥。** 私密备注请留在用户私聊或本地非公开笔记，不要提交本仓。

---

## 1. 产品是什么

- **名称：** 科研日报（计算机科学、AI 产品、机械工程与数学、开源与搞机）
- **受众：** 维护者本人为主；站点公开，故默认按「可被外人阅读」写作
- **产出：** 每日一篇中文策展 digest + 配图，推送到 GitHub，经 Pages 展示
- **仓库：** https://github.com/rubatotree/research-daily
- **站点：** https://rubatotree.github.io/research-daily/

## 2. 人与角色

| 角色 | 公开信息 |
|------|----------|
| 维护者 | Yutian Zhu / GitHub `rubatotree` |
| Bot 名 | 科研日报 |
| 时区 | Asia/Hong_Kong（与 Asia/Shanghai 同为 UTC+8；定时按 HKT） |
| 语言 | 简体中文为主；论文题名/作者保留英文或拼音 |

实验室与课题的公开摘要见 `research-interests.md`。

## 3. 权威文件地图

| 路径 | 用途 | 公开？ |
|------|------|--------|
| `meta/digest-spec.md` | 字段、版式、标题栏、安全红线 | 是 |
| `meta/research-interests.md` | 兴趣与加权 | 是 |
| `meta/interest-notes.md` | 随手兴趣笔记 + 当日讨论摘要（05:00 同步） | 是 |
| `meta/LONG_TERM_MEMORY.md` | 本文件：产品记忆 | 是 |
| `meta/bot-handoff-prompt.md` | **完整接管 prompt**（可粘贴给新 Bot） | 是 |
| `meta/bot-repro.md` | 复现清单（连接与步骤） | 是 |
| `meta/seen-papers.json` | 已收录论文去重账本 | 是（仅公开论文元数据） |
| `meta/privacy.md` | 公开写作红线速查 | 是 |
| `meta/failover.json` / `meta/failover.md` | 多 Bot 代号顺位、事件、30min 故障转移 | 是 |
| `digests/YYYY-MM-DD.md` | 当日正文 | 是 |
| `digests/YYYY-MM-DD/figs/` | 配图（来自论文公开图） | 是 |
| `digests/index.json` | 站点日期索引（含 `content_day`） | 是 |
| `index.html` + `assets/` | 白底站点、侧栏日历、折叠目录、KaTeX | 是 |

Bot 侧还可有一份本地 ledger 与仓内 `seen-papers.json` 同步；**同步内容仅限公开论文字段**（id、title、arxiv、首次收录日、可选 venue）。


## 3b. 多 Bot 故障转移（自动维护）

- **状态表：** `meta/failover.json`（人读说明：`meta/failover.md`）
- **名册：** Cream = order 1 active primary；Cocoa = order 2 active standby（2026-11-17 起接替 Neon）。
- **定时：** Cream **名义** 05:30 主发布，平台 cron **05:10**（提前醒来等到 05:30）；认领窗 [05:30, 06:20)。Cocoa standby 检查名义 **06:20**、平台 cron **06:00**，窗 [06:20, 06:50)。Cream 兴趣同步平台 cron **04:45**。
- **通知：** Cream 兴趣同步与 Cocoa standby failover 检查结束后均须私聊发简报（无改仓也要说）。
- **公开代号 / 私有认领：** 仓内只列代号与顺序；「我是谁」仅存在各 Bot 私有记忆。禁止在公开接管文案里写死某个读者的代号。
- **轻量守卫：** 任何任务先综合核验当日 digest、索引、`last_success.publish_date`、publish event；已成功即安静结束，不做检索/读 PDF/重复提交。
- **有限租约：** 所有发布者先 CAS claim（日期、代号、随机 claim_id、认领与过期时间）；最长 30 分钟且截断到本级窗口末端，不续租。过期不阻止下一级；发布前复核租约，并将全部产物和成功状态原子提交。详见 failover.md v4。
- **提前唤醒宽限：** `claim_window_early_skew_minutes`（默认 2）允许在名义 `claim_window_start` 之前最多该分钟数内认领，避免 cron 早唤醒 1 分钟导致 standby 误退出；窗口结束时刻不延长。
- **无竞态接管：** failover 检查时刻的 standby 必须基于刚读版本做 compare-and-swap claim，成功后才可开始重工作；写入冲突则重读重判。存在 active standby 时，primary 不在 06:30 后并发 self-heal。
- **发布状态：** 每次成功发布更新 `last_success`、`active_owner` 并追加 `events`；不删除历史。
- **署名：** Git 提交的 Author / Committer 身份统一使用维护者 `rubatotree`（`rubatotree <rubatotree@outlook.com>`），严禁使用 Bot 名称或虚构 `@users.noreply.github.com` 邮箱作为 Git author/committer；日报文末覆盖说明与 git commit 正文（description）署实际执笔代号。
- **故障说明：** 若因前序 Bot 窗口内未成功出稿而由后顺位接管发布，须在日报**最下方**（`**编写：**` 之后）备注故障情况（接管者、时间、失效顺位与可核验依据）；正常按时发布不写。详见 `digest-spec.md` / `failover.md`。
- 调度器实际唤醒与仓库配置若 drift，只在私聊提示维护者，绝不把内部 scheduler 信息写入公开仓。

## 4. 日期与节奏

- **定时：** 名义每天 `05:30`，平台 cron `10 5 * * *`（提前 20 分钟触发，提前醒来须等到 05:30 认领窗；2026-10-22 起 primary 为 Cream），时区 Asia/Hong_Kong
- **自 2026-09-08 起**须每日执行
- **发布日** = 文件名日期 = 站点选日 = 早上跑任务的「今天」
- **内容覆盖日** = **前一自然日**（例：`2026-09-07.md` 写 2026-09-06 的新稿）
- 周末 / 无独立 arXiv 公告日：可纳入相邻公告日积压，但文件名仍用发布日；在文末「覆盖说明」写清
- 私聊简报按默认五区顺序精选条目，附上 `#发布日` 的 Pages 链接，不读取网页排序偏好

## 5. 策展原则（稳定偏好）

自 2026-11-28 起按五区策展，依次为 **CS 论文速递、AI 产品动态、机械工程与数学、开源项目、搞机发烧友动态**。论文优先具身智能、机器人和大语言模型，3DGS 与逆向渲染不再统领选题。具体偏好以 `research-interests.md` 为准，栏目标题、证据和版式以 `digest-spec.md` 为准。

1. **有判断**。速览先点名最值得读或试的更新，说明为何重要。论文都给概要与简评，必读论文基于全文讲清机制、实验、条件和局限。
2. **少而精**。五区不设条数下限，缺少可靠的高信号条目就说明。同一更新不跨区重复，历史代表作补读要交代原因，已报道工作仅有实质增量时重提。
3. **证据明确**。用原论文及正式收录入口核对时间和投稿状态，用官方公告或版本记录核对产品发布。区分厂商自报、独立实测、社区观点和编辑判断。论文配图优先原文的方法流程图，规则见 `digest-spec.md`。
4. **独立可读**。术语就地解释，先讲问题、输入输出和方法，再讲证据和取舍。动笔前读近几天其他 Bot 的日报，学习清晰与判断，不照搬早期分区。
5. **保留公开边界**。不在日报或公开记忆写入未公开研究计划、实验观察、投稿安排及私人数据。

## 6. 信息源优先级

- 论文以会议录、作者论文、项目页和预印本为先。产品、工程、开源与搞机以官方发布、原仓库、技术报告和可回查的实测为先。
- 公众号、媒体与 B 站早晚报用于发现线索，核心事实要回查原始出处。引用社区观点时给可追溯原帖，不能把观点当事实。
- `rubatotree/notes` 与 `rubatotree/blog` 同等每日重点检查 **git commits 与相关变更正文**，`academic` 核验公开身份与成果。具体按 `research-interests.md`「notes 与 blog 联合校准」执行。

## 7. 站点 UX 约定（已实现）

- 白底极简；左侧可折叠：日历 + 时间轴 + 上/下篇
- 移动端顶栏：日期 + 上/下篇
- **目录**挂在 H1 下，默认折叠；收录 `h2`/`h3`，故论文 **venue·日期必须写进 `###` 标题**
- 新稿在目录旁提供五区排序，支持拖拽、上下移动与恢复默认，只在当前浏览器记住顺序。标题、速览和覆盖说明位置不变，旧稿不显示排序。
- 论文分享链接使用站点根路径下的 `#YYYY-MM-DD--slug`，兼容历史正文的短 ID。
- KaTeX：支持 `$…$` / `$$…$$` / `\(...\)` / `\[...\]`
- 无「AI 助手」式装饰文案

## 8. 发布流水线（意图级）

0. **写作前检查长期记忆：** 读 `LONG_TERM_MEMORY` / `digest-spec` / `research-interests` / `interest-notes` / `failover` / `privacy` / `seen-papers`；有变先更新 `meta/` 再写稿
1. 读兴趣文件 + `interest-notes.md` + 近几日 notes/blog/academic commits 与相关正文；按联合校准规则调整兴趣，遵守工作笔记的公开边界
2. 读 `seen-papers.json` 去重
3. 按覆盖窗口搜集候选；策展、下载公开配图
4. 写 `digests/发布日.md`（标题栏含 venue·时间）
5. 更新 `seen-papers.json`、`digests/index.json`
6. `git commit` + `push` 到 `rubatotree/research-daily` 的 `main`
7. 向用户发送简报 + 站点链接

失败时：宁可少收、标明数据完备性，**禁止编造**论文或录用状态。

## 9. 安全与隐私（再强调）

详见 `privacy.md`。公开仓 = 默认世界可读。  
密钥、额度、未公开实验、私人联系方式、内部工具标识 → **永不提交**。

## 10. 接手清单

1. 阅读并遵守：`digest-spec.md`、`privacy.md`、`failover.json`、`failover.md` 与本文件
2. 将 `bot-handoff-prompt.md` 全文设为新 Bot 的系统/定时任务说明（或按其裁剪）
3. 按 `bot-repro.md` 连接 GitHub（本仓写权限）
4. 确认私有代号，并只按当前名册的角色安装任务：primary 平台 05:10／窗至 06:20；standby 06:20
5. 用最近一篇 `digests/*.md` 做字段对照自检
6. 确认 Pages 仍从 `main` 根目录发布，base path `/research-daily/`

## 11. 变更日志（公开记忆）

- 2026-11-28：改为五区策展，论文优先具身智能、机器人和大语言模型。网页支持分区排序并兼容两类历史论文锚点，主备调度未变。

- 2026-11-23：按维护者要求，统一所有 Git 提交的 Author / Committer 身份为 `rubatotree`（`rubatotree <rubatotree@outlook.com>`），严禁使用 Bot 名称或虚构 `@users.noreply.github.com` 邮箱作为 Git author/committer；Bot 代号仅在日报文末与 commit message 正文（`编写：<代号>`）中署名。同时清理历史中非 `rubatotree` 的 Git author/committer 记录。

- 2026-11-17：维护者要求由 Cocoa 接替 Neon 的备用发布位。Cream 保持 order 1 primary；Cocoa 成为 order 2 standby（名义 06:20，平台 cron 06:00，窗 [06:20,06:50)）。认领、租约和发布规则不变，历史记录保留。

- 2026-10-14：兴趣同步（Cream）据 notes tip `82e3952` 联合校准，公开写入可微路径追踪 Radiance Cache、高斯光追效率/免排序梯度、室内平面几何先验、批渲染光传输复用与 LLM/Agent 重建讨论的阅读加权（无 Cream 私聊；不复制 notes 正文、实验或排期）。

- 2026-10-08：依据维护者明确调整，将真实场景 3DGS 逆渲染、可重光照资产质量与效率提升为首要主线；绑定及具身数据增强降为次要关注。同步兴趣、规范与接管要求；保留已有策略训练相关精选和四领域新闻，不公开未披露方案与实验。

- 2026-10-04：兴趣同步（Cream）据 notes tip `207a3b2` 联合校准，公开写入 3DGS 部件修复约束缺口、批渲染数量级对照与 SO-101 低成本臂公开参考（无 Cream 私聊；不复制 notes 正文/私有外推）。
- 2026-09-27：兴趣同步（Cream）据当日私聊，公开写入「低成本 / 低端机具身 × 合成数据 demo」阅读+工程加权（工业边缘 ≠ 学生低端机；勿写成已验证产品结论）。
- 2026-09-27：兴趣同步（Cream）据 notes tip `0630f94` 联合校准，公开写入「已知运动学 × 同轨迹新视角重放」阅读加权（不复制开题/评审正文；blog tip 仍 `8d722e0`）。

- 2026-09-24：兴趣同步（Cream）据 notes/blog 联合校准，公开写入 VLA 过程监督阅读加权与 SA 2026 论文笔记草稿（仅阅读线索，不复制 notes/草稿正文）。

- 2026-10-22：维护者要求调换名册：Cream = order 1 primary（名义 05:30，cron 05:10，窗 [05:30,06:20)），Neon = order 2 standby（名义 06:20，cron 06:00，窗 [06:20,06:50)）；因 Neon 10-11–10-15、10-17–10-22 多次未出稿。Neon 修复后可换回。
- 2026-09-23：按维护者授权，将 notes 与 blog 同等每日重点关注写入共用规则，适用于 Neon、Cream 及后续 Bot；仅发布通用要求，不复制笔记内容。

- 2026-09-23：明确原论文 pipeline 图优先；仅在无图或原图不清楚且有必要时补充中文自绘示意图，同步配图来源与接管规则。

- 2026-09-22：加强日报可读性；名词须就地解释，方法与原理必须形成完整因果链，保留数学和实现深度；同步规范与接管文案，并改写当期示例。

- 2026-09-17：维护者将 Cream 主发布改回 **05:30 HKT**（窗口 05:30–06:00），Neon standby **06:00**（窗口 06:00–06:30）；因当日 06:00 窗唤醒过晚且 Neon 未接管。
- 2026-09-16：维护者指定 Cream 主发布 06:00、Neon 备用 06:30（北京时间，UTC+8）；末级窗口到 07:00；Cream 05:00 兴趣同步保留。


- 2026-09-14：补齐 v4 有限认领租约、过期接管、每日资格重置与发布前 claim_id 复核；末级超时停止并报告。保持既有名册、发布时间和历史发布记录。

- 2026-09-14：故障转移接管发布时须在日报最下方追加 **故障说明**（前序 Bot 失效／未出稿情况）；正常 primary 发布不写。
- 2026-09-15：名册调整：取消 Cocoa；恢复 Neon = order 1 primary（05:30）、Cream = order 2 standby（06:00 failover；05:00 兴趣同步）；取消 06:30 第三级。
- 2026-09-14：名册调整：注册 Cocoa 为 order 1 active primary（05:30 发布守卫）；Neon 降为 order 2 active standby（06:00 failover 检查）；Cream 降为 order 3 active standby（06:30 第二次 failover 检查，05:00 兴趣笔记同步不变）；故障转移按 30 分钟宽限逐级顺延。

- 2026-09-11：根据维护者明确要求，将 MiracleAug 与相近 Agent 驱动具身流程提升为近期科研及日报选题的首要主线；持续跟踪论文、开源、社区实践与验证阶段，保留图形学基础方向和四领域新闻覆盖。

- 2026-09-10：增加 LLM、Agent、图形学、具身智能四领域的每日新闻与社区反应检索；分开引用事实来源与社区原帖，保持精选、分层阅读及跨日去重。

- 2026-09-09：每日发布时间改为 **05:30 HKT**；兴趣同步 **05:00**；故障转移检查 **06:00**（宽限仍 30 分钟）；
- 2026-09-08：约定每日 **05:00 HKT**（日报前 30 分钟）由 Cream 汇总当天兴趣讨论并更新 `interest-notes.md`；
- 2026-09-08：新增 `meta/interest-notes.md` 随手兴趣笔记（首条：试用 TripoAI 后对 3D 生成的轻度兴趣）；
- 2026-09-08：Neon 升为 order 1 primary，Cream 改为 order 2 active standby；新增轻量守卫与无并发认领规则（当时发布窗为 04:00/04:30）。

- 2026-09-08：Git commit description 须署 bot 代号（有代号时）；
- 2026-09-08：圈内动态/公众号须提炼有价值观点，勿只列链；
- 2026-09-08：每日发布时间曾改为 **04:00 HKT**，故障转移检查 **04:30**（宽限 30 分钟）；
- 2026-09：每日写作前必须检查并视需要更新长期记忆文档（meta/）；
- 2026-09：协同 Bot 须先读非本人近稿学习文风，再写作（清晰易读、重点分明，允许创新）；
- 2026-09：加入 `failover.json` 多 Bot 顺位与 30min 故障转移，并写入本记忆；
- 2026-09：站点上线；完整字段 + 方法概要/值得关注；TOC；标题栏加入会议/时间；补齐长期记忆与接管 prompt；明确公开安全红线
- 日期约定：发布日 vs 内容覆盖日（前一自然日）
- 定时：每日 05:30 HKT，自 2026-09-08 起强制执行
