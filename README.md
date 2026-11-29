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

右上角可切换浅色和纯黑深色，首次访问跟随系统设置。「配色」可选一个强调色生成两套主题配色。自动模式使用浏览器可提供的强调色，否则用默认青绿。桌面端拖动日期侧栏右缘可调整宽度，聚焦后可按左右方向键，双击恢复默认宽度。主题、配色与侧栏宽度都只保存在当前浏览器，手机端使用顶部日期面板。

各栏目标题右侧的三角可以折叠正文，目录或论文锚点会打开对应栏目。新版日报在目录旁提供「调整分区顺序」，历史稿不显示排序。网页版支持论文原图与带图注的 SVG。Bot 私聊简报按 [推送版式](meta/digest-spec.md#私聊推送版式) 整齐排版，仍用五区默认顺序。
