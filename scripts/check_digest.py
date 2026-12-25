"""Check the editorial Markdown format locally, without fetching external links."""

import argparse
from collections import Counter
from dataclasses import dataclass
from datetime import date, timedelta
import json
import os
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
DIGESTS = ROOT / "digests"
SECTIONS = {
    "rd-papers": "CS 论文速递",
    "rd-ai-tools": "AI 产品动态",
    "rd-me-math": "机械工程与数学",
    "rd-open-source": "开源项目",
    "rd-tinkering": "搞机发烧友动态",
}
DATE = r"\d{4}-\d{2}-\d{2}"
SECTION = re.compile(r"""^(?:## (.+)|<h2 id=["']([^"']+)["']>(.+)</h2>)\s*$""", re.M)
ITEM = re.compile(r"""^(?:<a id=["']([^"']+)["']></a>\s*\n)?### (.+)$""", re.M)
BACKLOG = re.compile(rf"^补读 · ({DATE}) · (?=\S)")
SOURCE = re.compile(r"(?<!!)\[[^\]\n]+\]\((https?://[^/)\s][^)\s]*)(?:[ \t]+[^)\n]*)?\)")
PAPER = re.compile(r"https?://(?:(?:www\.)?arxiv\.org/(?:abs|pdf|html)/(\d{4}\.\d{4,5})"
                   r"|(?:dx\.)?doi\.org/(10\.\d+/[^?#\s]+))", re.I)


def blocks(pattern, text):
    matches = list(pattern.finditer(text))
    for i, match in enumerate(matches):
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        yield match.groups(), text[match.end():end].strip()


@dataclass
class Entry:
    section: str
    anchor: str
    title: str
    body: str

    def keys(self):
        """Use the first paper link, not later comparison papers, as the primary work."""
        title = BACKLOG.sub("", self.title).strip().casefold()
        links = SOURCE.findall(self.body)
        if self.section in ("rd-papers", "rd-me-math"):
            for link in links:
                paper = PAPER.match(link)
                if paper:
                    return (paper[1] or paper[2]).casefold(), None, ()
        # A single changelog can cover many releases. A tagged release is more specific.
        event = next((url for url in links if "/releases/tag/" in url), links[0] if links else "")
        product = None
        if self.section in ("rd-ai-tools", "rd-open-source", "rd-tinkering"):
            product = re.split(r"[｜：:]| · |\s+[vbr]?\d", title)[0].strip()
            product = re.sub(r"^github ", "", product)
            # Changing clients or platforms does not reset a product's cooldown.
            product = re.sub(r" (?:native|desktop|mobile|web|cli|for android|for ios)$", "", product)
        return None, product, (title, event.rstrip("/"))


def parse(text):
    # Code examples inside an article are neither headings nor sources.
    text = re.sub(r"^(\x60{3,}|~{3,})[^\n]*\n.*?^\1[ \t]*$", "", text, flags=re.M | re.S)
    sections = list(blocks(SECTION, text))
    entries = [Entry(section, anchor, title, body)
               for (_, section, _), content in sections
               for (anchor, title), body in blocks(ITEM, content)]
    return sections, entries


def structure(day, sections, entries):
    if not sections or sections[0][0][0] != "今日速览" or sections[-1][0][0] != "覆盖说明":
        yield "须以「## 今日速览」开始，以「## 覆盖说明」结束"
        return
    if not sections[-1][1]:
        yield "缺少覆盖说明正文"
    counts = Counter(item.section for item in entries)
    seen = set()
    for (name, section, label), _ in sections[1:-1]:
        if section not in SECTIONS or SECTIONS[section] != label:
            yield f"未知栏目或名称与 ID 不符，检查「{name or label}」"
        elif section in seen:
            yield f"重复栏目「{label}」"
        elif not counts[section]:
            yield f"请省略空栏目「{label}」"
        seen.add(section)
    if not entries:
        yield "无正文条目，不发布空稿"
    anchors, papers, titles, releases, products = set(), set(), set(), set(), set()
    backlog = 0
    for entry in entries:
        anchor, title = entry.anchor, entry.title
        if entry.section not in SECTIONS:
            yield f"「{title}」未归入有效栏目"
        if not re.fullmatch(rf"{day}--[^\s#]+", anchor or "") or anchor in anchors:
            yield f"「{title}」缺少唯一的当期日期锚点"
        anchors.add(anchor)
        if not SOURCE.search(entry.body):
            yield f"「{title}」缺少正文中的原始来源链接"
        # Older issues sometimes put the date in a bold lead instead of the heading.
        if title.startswith("补读") or re.match(r"^(?:\*\*)?补读[\s·：:]", entry.body):
            backlog += 1
            match = BACKLOG.match(title)
            try:
                if not match or date.fromisoformat(match[1]) >= day - timedelta(days=1):
                    raise ValueError
            except ValueError:
                yield f"「{title}」须用「补读 · YYYY-MM-DD · 条目名」并填写早于覆盖日的有效原始日期"
        paper, product, keys = entry.keys()
        if paper and paper in papers:
            yield f"本期论文重复，检查「{title}」"
        elif title.casefold() in titles:
            yield f"本期标题重复，检查「{title}」"
        if keys and "/releases/tag/" in keys[1]:
            if keys[1] in releases:
                yield f"同一版本重复报道，检查「{title}」"
            releases.add(keys[1])
        if product:
            if product in products:
                yield f"同一产品的连续更新应合并，检查「{title}」"
            products.add(product)
        papers.add(paper)
        titles.add(title.casefold())
    if backlog > 1:
        yield "补读每期最多一条"
    bullets = re.findall(r"^[-*+] (.+)$", sections[0][1], re.M)
    if not 1 <= len(bullets) <= 3:
        yield "今日速览须有 1–3 条列表项"
    for line in bullets:
        targets = re.findall(r"\]\(#([^)]+)\)", line)
        if not targets or not anchors.issuperset(targets):
            yield f"速览缺少有效的当期条目链接，检查「{line[:36]}」"


def history(day):
    for offset in range(1, 31):
        previous = day - timedelta(days=offset)
        path = DIGESTS / f"{previous}.md"
        if path.is_file():
            yield previous, parse(path.read_text(encoding="utf-8"))[1]


def recent_keys(day, earlier, ledger):
    # Compare with earlier issues only, including when validating a draft for an archived day.
    papers = {key.casefold(): date.fromisoformat(info["first_seen"]) for key, info in ledger.items()
              if info["first_seen"] < day.isoformat()}
    products, events = {}, {}
    for previous, items in earlier:
        if not 1 <= (day - previous).days <= 30:
            continue
        for item in items:
            paper, product, keys = item.keys()
            if paper:
                papers.setdefault(paper, previous)
            if product and (day - previous).days <= 7:
                products.setdefault(product, previous)
            for key in keys:
                if key:
                    events.setdefault(key, previous)
    return papers, products, events


def review(day, entries, earlier, ledger):
    earlier = list(earlier)
    papers, products, events = recent_keys(day, earlier, ledger)
    layout = Counter(e.section for e in entries)
    streak = 1
    for _, items in earlier:
        if layout != Counter(e.section for e in items):
            break
        streak += 1
    if streak >= 7:
        yield f"连续 {streak} 期栏目条数相同，请复核是否按名额填稿"
    for item in entries:
        update = re.search(r"^(?:\*\*新增价值\*\*|新增价值[：:])[ ：:。]*[^\s：:。]", item.body, re.M)
        if update and not BACKLOG.match(item.title):
            continue
        paper, product, keys = item.keys()
        dated = re.search(rf" · ({DATE})$", item.title)
        if paper and dated and not BACKLOG.match(item.title) and dated[1] != str(day - timedelta(days=1)):
            yield f"「{item.title}」日期与覆盖日不同，请核对补读标记或当日新增价值"
        repeated = next((events[key] for key in keys if key in events), None)
        if paper in papers:
            yield f"「{item.title}」论文已于 {papers[paper]} 收录，复推请说明新增价值"
        elif repeated:
            yield f"「{item.title}」与 {repeated} 标题或出处相同，请核对是否重复报道"
        elif product in products:
            yield f"「{item.title}」在 7 天内已推荐同一产品（{products[product]}），请核对新增价值"


def check(path):
    text = path.read_text(encoding="utf-8")
    title = re.search(rf"^# 科研日报 · ({DATE})\s*$", text, re.M)
    if not title:
        return ["缺少「# 科研日报 · YYYY-MM-DD」"], []
    day = date.fromisoformat(title[1])
    if path.parent.resolve() == DIGESTS and path.stem != str(day):
        return ["归档文件名与日报日期不一致"], []
    sections, entries = parse(text)
    ledger = json.loads((ROOT / "meta/seen-papers.json").read_text(encoding="utf-8"))
    return list(structure(day, sections, entries)), list(review(day, entries, history(day), ledger["entries"]))


def changed(base):
    # Avoid retroactively enforcing new rules on the entire archive.
    if not re.fullmatch("[a-f0-9]{40}", base) or not base.strip("0"):
        raise ValueError("缺少有效的比较基线")
    files = subprocess.check_output(
        ["git", "diff", "--name-only", "--diff-filter=AMR", base, "HEAD", "--", "digests/*.md"],
        cwd=ROOT, text=True)
    return [ROOT / name for name in files.splitlines() if re.fullmatch(rf"digests/{DATE}\.md", name)]


def main():
    parser = argparse.ArgumentParser(description="校验日报结构并提醒人工复查重复选题")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("draft", nargs="?", help="日报日期 YYYY-MM-DD 或独立 Markdown 路径")
    group.add_argument("--changed", metavar="BASE_SHA", help="只检查相对指定提交有变动的日报")
    args = parser.parse_args()
    if args.changed is not None:
        try:
            paths = changed(args.changed)
        except (ValueError, subprocess.CalledProcessError) as exc:
            parser.error(str(exc))
    elif re.fullmatch(DATE, args.draft):
        paths = [DIGESTS / f"{args.draft}.md"]
    else:
        paths = [Path(args.draft)]
    failed = False
    for path in paths:
        try:
            errors, warnings = check(path)
        except (OSError, ValueError, KeyError) as exc:
            errors, warnings = [str(exc)], []
        for level, messages in (("error", errors), ("warning", warnings)):
            for message in messages:
                if os.getenv("GITHUB_ACTIONS") and path.resolve().is_relative_to(ROOT):
                    print(f"::{level} file={path.resolve().relative_to(ROOT)}::{message}")
                else:
                    print(f"{path.name} [{level}] {message}")
        print(f"{path.name}  {len(errors)} 项错误，{len(warnings)} 项提醒")
        failed |= bool(errors)
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
