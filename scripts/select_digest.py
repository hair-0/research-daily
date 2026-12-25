"""Rank an editor's verified candidates. No network access or writes to the archive."""

import argparse
from datetime import date, timedelta
import json
import sys
from urllib.parse import urlsplit

if __package__:
    from .check_digest import Entry, ROOT, SECTIONS, history, recent_keys
else:
    from check_digest import Entry, ROOT, SECTIONS, history, recent_keys


# Relevance, novelty, evidence, practical value, timeliness, diversity.
LIMITS = (25, 25, 20, 15, 10, 5)


def valid_source(url):
    if not isinstance(url, str) or any(c.isspace() for c in url):
        return False
    try:
        source = urlsplit(url)
        return source.scheme in ("https", "http") and bool(source.hostname)
    except ValueError:
        return False


def shortlist(day, candidates, earlier, ledger):
    """Prefer new work. Only a substantive update may bypass historical duplicates."""
    if not isinstance(candidates, list):
        raise ValueError("候选文件须为 JSON 数组")
    papers, products, events = recent_keys(day, earlier, ledger)
    window = day - timedelta(days=1)
    ranked, skipped = [], []
    for i, item in enumerate(candidates, 1):
        if not isinstance(item, dict) or not all(
            isinstance(item.get(key), str) and item[key].strip()
            for key in ("title", "date", "section")
        ) or item["section"] not in SECTIONS:
            raise ValueError(f"第 {i} 条缺少标题、日期或有效栏目 ID")
        title = item["title"]
        url = item.get("url")
        if item.get("verified") is not True or not valid_source(url):
            skipped.append((title, "未核验一手来源"))
            continue
        scores = item.get("scores")
        if not isinstance(scores, list) or len(scores) != len(LIMITS) or not all(
            type(value) is int and 0 <= value <= limit for value, limit in zip(scores, LIMITS)
        ):
            raise ValueError(f"第 {i} 条须为六项打分，各项上限为 {LIMITS}")
        published = date.fromisoformat(item["date"])
        old = published < window
        score = sum(scores)
        paper, product, keys = Entry(item["section"], "", title, f"[原文]({url})").keys()
        repeat = paper in papers or product in products or any(key in events for key in keys)
        if published > window:
            reason = "晚于覆盖日"
        elif repeat and (old or not (item.get("update") or "").strip()):
            reason = "曾收录或处于产品冷却期，缺少当日新增价值"
        elif score < 70:
            reason = "未达 70 分"
        elif old and not (item.get("why_now") or "").strip():
            reason = "缺少补读理由"
        else:
            # Keep the highest-ranked account of an event, even across sections.
            identities = {url.rstrip("/"), title.casefold(), paper, product} - {None}
            ranked.append((old, score, scores[2], item, identities))
            continue
        skipped.append((title, reason))

    selected, seen = [], set()
    has_backlog = False
    for old, score, _, item, identities in sorted(ranked, key=lambda r: (r[0], -r[1], -r[2])):
        if seen & identities:
            skipped.append((item["title"], "合并到同一论文、产品或事件"))
        elif old and has_backlog:
            skipped.append((item["title"], "已有一条补读"))
        elif len(selected) >= 8:
            skipped.append((item["title"], "本期备选"))
        else:
            seen.update(identities)
            has_backlog |= old
            selected.append(dict(item, score=score, backlog=old, depth="深读" if score >= 85 else "精选"))
    return {"selected": selected, "skipped": skipped}


def main():
    parser = argparse.ArgumentParser(description="从标准输入读取候选 JSON，按发布日筛选日报")
    parser.add_argument("day", type=date.fromisoformat, metavar="YYYY-MM-DD")
    day = parser.parse_args().day
    ledger = json.loads((ROOT / "meta/seen-papers.json").read_text(encoding="utf-8"))["entries"]
    try:
        result = shortlist(day, json.load(sys.stdin), history(day), ledger)
    except (ValueError, TypeError, AttributeError) as exc:
        parser.error(str(exc))
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
