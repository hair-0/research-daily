# research-daily · 科研日报

五区科研日报站点与**公开**长期记忆仓。论文优先具身智能、机器人和大语言模型，另有 AI 产品、机械工程与数学、开源项目、搞机发烧友动态。

- **站点（GitHub Pages）** [hair-0.github.io/research-daily](https://hair-0.github.io/research-daily/)
- **发布仓库** [hair-0/research-daily](https://github.com/hair-0/research-daily)

本仓内容默认世界可读。密钥、未公开实验、私人信息请勿提交——见 [`meta/privacy.md`](meta/privacy.md)。

## 目录

```
digests/                    # 每日 markdown + 配图s
  index.json                # 日期列表（站点读取）
  YYYY-MM-DD.md
  YYYY-MM-DD/figs/
meta/
  LONG_TERM_MEMORY.md       # 长期记忆主文档
  bot-handoff-prompt.md     # Bot 接管 Prompt（可复制）
  bot-repro.md              # 复现清单
  digest-spec.md            # 日报规范（含标题栏会议/时间）
  research-interests.md
  interest-notes.md         # 随手兴趣笔记
  privacy.md                # 公开安全红线
  failover.json / .md        # 多 Bot 故障转移
  seen-papers.json
index.html                  # 子站
assets/                     # 样式与脚本
```

## Bot 接手

这里保留原项目的 Bot 规范和运行记录。部署静态站不会迁移 Bot 的写入目标、连接或定时任务。

1. 读 [`meta/LONG_TERM_MEMORY.md`](meta/LONG_TERM_MEMORY.md) 与 [`meta/failover.md`](meta/failover.md)
2. 复制 [`meta/bot-handoff-prompt.md`](meta/bot-handoff-prompt.md) 中的通用接管 Prompt
3. 当前名册：**Cream**（order 1, primary，名义 05:30／平台 cron 05:10，窗至 06:20；兴趣同步平台 cron 04:45）与 **Cocoa**（order 2, standby，failover 名义 06:20／平台 cron 06:00，窗至 06:50）
4. 任务先按 `failover.json` 做轻量成功检查，仅确认负责且今日缺稿后才按 [日报规范](meta/digest-spec.md) 策展与发布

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

宽屏分层目录紧接日期归档栏的右侧，是独立滚动的第二个侧栏。收起日期归档时，目录仍留在左边。窄屏使用可展开的粘顶入口。滚动时高亮正在读的栏目或条目。各栏目标题右侧的三角可折叠正文，从目录或分享链接跳转会打开对应栏目。分区顺序在「阅读设置」里调整，新版日报即时应用，历史稿保留原顺序。

覆盖窗口按香港时间（UTC+8）显示到秒。网页版支持论文原图、带图注的 SVG 和固定三项的 AI 简评。正文与 Bot 私聊简报每栏至少一条有原始出处的内容。当天无合适内容可按规范补读并标原始日期。私聊仍用五区默认顺序。 [写作规范](meta/digest-spec.md#五栏补检与发布检查) · [推送版式](meta/digest-spec.md#私聊推送版式)
