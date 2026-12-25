# research-daily · 科研日报

中文科研日报与**公开**编辑规范。具身智能、机器人和大语言模型并重，同时关注 AI 产品、机械工程与数学、开源项目和硬件实测。五个栏目按当日内容取舍，通常选 3–8 条，开头用 1–3 条速览点出最值得读的工作。

- **站点（GitHub Pages）** [hair-0.github.io/research-daily](https://hair-0.github.io/research-daily/)
- **发布仓库** [hair-0/research-daily](https://github.com/hair-0/research-daily)
- **同日对照** [12 月 25 日新版样稿](https://hair-0.github.io/research-daily/?preview=2026-12-25) · [原稿](https://hair-0.github.io/research-daily/#2026-12-25)。样稿的速览下方可展开选题说明，原始归档、索引和论文账本保持独立。

本仓内容默认世界可读。密钥、未公开实验、私人信息请勿提交——见 [`meta/privacy.md`](meta/privacy.md)。

## 目录

```
digests/                    # 每日 Markdown 与配图
  index.json                # 日期列表（站点读取）
  YYYY-MM-DD.md
  YYYY-MM-DD/figs/
previews/                   # 独立对照样稿
scripts/                    # 本地选题与校验工具
tests/                      # 编辑规则回归测试
meta/
  LONG_TERM_MEMORY.md       # 长期记忆主文档
  bot-handoff-prompt.md     # Bot 接管 Prompt（可复制）
  bot-repro.md              # 复现清单
  digest-spec.md            # 日报规范（含标题栏会议/时间）
  research-interests.md
  interest-notes.md         # 随手兴趣笔记
  privacy.md                # 公开安全红线
  failover.json / .md       # 原项目的历史调度记录
  seen-papers.json
index.html                  # 子站
assets/                     # 样式与脚本
```

## Bot 接手

每日任务先核对当期稿件与索引，再读最新的[日报规范](meta/digest-spec.md)、[阅读偏好](meta/research-interests.md)和[复现清单](meta/bot-repro.md)。[接管说明](meta/bot-handoff-prompt.md)含完整提示和短版。沿用现有授权与调度，仓库中的旧名册仅供追溯。

### 候选筛选

先检索并核实原始来源，再按[六项评分](meta/digest-spec.md#选题与评分)逐项给整数分。候选是仓库外的临时 JSON 数组。以下为单条输入示例，分数仅演示用法。

```json
[
  {
    "section": "rd-papers",
    "title": "MimicNow",
    "url": "https://arxiv.org/abs/2612.39768",
    "date": "2026-12-24",
    "verified": true,
    "scores": [25, 21, 18, 11, 10, 5]
  }
]
```

`date` 填 UTC+8 的原始日期，重推时填本次实质进展日期并提供 `update` 说明。补读另填 `why_now`。产品标题以产品名开头。六项依次为相关性、创新、证据、实用性、时效、差异性。只有编辑已核验原文的候选才能标为 `verified`。

```bash
python3 -B scripts/select_digest.py 2026-12-25 < ../candidates.json
python3 -B scripts/check_digest.py previews/2026-12-25.md
python3 -B -m unittest discover -s tests
```

筛选工具按**发布日**回看此前 30 天和论文账本，优先当日进展，按总分和证据分排序，同一产品 7 天内默认不重推，最多一条补读。输出入围项 `selected` 与未选原因 `skipped`，不改文件。编辑仍需判断改名、同类技术路线和证据是否值得报道。没有合格条目时跳过本期。

### 来稿检查

正式稿发布前运行 `python3 -B scripts/check_digest.py YYYY-MM-DD`。结构错误须修正，重复选题、冷却期和连续出现相同栏目条数会提醒编辑复核。脚本能检查来源链接是否存在，链接内容和实验结论需对照原文核实。

GitHub Actions 的 **Digest quality** 在拉取请求和推送相关改动到 main 后运行单测、样稿检查及变更日报检查。历史稿未修改时只作比对。工作流只有读取权限，不会代写或回滚稿件。Pages 从 main 独立发布，外部写稿任务能否采用新规范取决于它实际读取的指令。

## 本地预览

```bash
cd research-daily
python3 -m http.server 8080
# 打开 http://127.0.0.1:8080/
```

GitHub Pages 的发布来源为 `main` 分支根目录，站点路径为 `/research-daily/`。保留根目录的 `.nojekyll`，让 Pages 原样发布日报 Markdown、索引和配图。

右上角可切换浅色和深色，首次访问跟随系统设置。默认浅色是方格纸，默认深色背景是 `#1B1B1B`。齿轮里的「配色与背景」另有深色方格纸、浏览器强调色、纯黑 `#000000` 和 VS Code 风格预设。选预设会切换到对应模式，也可用色盘或六位 HEX 分别修改页面背景和强调色，浅色和深色各自记住选择。 [VS Code 内置主题参考](https://code.visualstudio.com/docs/configure/themes)

「正文布局」可选限宽、满宽或论文双列。限宽的最大宽度可在「限宽宽度」中调整，范围为 480–1280 px，默认 832 px，空间不足时自动收窄。满宽保留单列，双列仅在论文区可用宽度足够时并排。桌面端可分别拖动日期栏和目录栏的右缘调整宽度，聚焦分隔线后可按左右方向键，双击可恢复该栏默认宽度。主题、配色、布局和宽度偏好都只保存在当前浏览器，手机端使用顶部日期面板。

版式以细方格为背景，刊头使用双线和书签，每个栏目独立成纸张块，论文区内每篇各占一张卡片。正文使用 Palatino 和随站分发的 LXGW Bright GB 网页子集，字形缺失时使用系统字体。右下角蓝弧按阅读百分比顺时针填充，点击可回到顶部。 [参考博客样式](https://github.com/physnya/blog/blob/main/docs/.vuepress/custom.css) · [字体来源](https://github.com/lxgw/LxgwBright) · [字体许可](assets/fonts/OFL-LXGW-Bright.txt)

宽屏分层目录紧接日期归档栏的右侧，是独立滚动的第二个侧栏。收起日期归档时，目录仍留在左边。窄屏使用可展开的粘顶入口。滚动时高亮正在读的栏目或条目。各栏目标题右侧的三角可折叠正文，从目录或分享链接跳转会打开对应栏目。分区顺序在「阅读设置」里调整，只排列当期实际刊出的栏目，无法识别的旧格式保留原顺序。

覆盖窗口按香港时间（UTC+8）显示到秒。网页版支持论文原图、带图注的 SVG 和固定三项的 AI 简评。已启用的私聊简报按默认顺序精选本期实际入选内容。 [发布检查](meta/digest-spec.md#发布检查) · [推送版式](meta/digest-spec.md#私聊推送版式)
