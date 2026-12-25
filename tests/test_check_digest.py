from datetime import date, timedelta
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from scripts import check_digest as checker


DAY = date(2026, 12, 25)
PAPER = "[原文](https://arxiv.org/abs/2612.39702)"
DRAFT = f"""# 科研日报 · {DAY}

## 今日速览

- [先读](#{DAY}--paper) 说明入选原因。

<h2 id="rd-papers">CS 论文速递</h2>

<a id="{DAY}--paper"></a>

### 论文 · arXiv · 2026-12-24

{PAPER}

## 覆盖说明

覆盖前一自然日。
"""


def errors(text):
    return "\n".join(checker.structure(DAY, *checker.parse(text)))


def product(title, link, extra=""):
    return checker.Entry("rd-ai-tools", "test", title, f"[原文](https://example.org/{link})\n{extra}")


class DigestChecks(unittest.TestCase):
    def test_single_section_multiple_entries(self):
        second = f'<a id="{DAY}--new"></a>\n\n### 另一篇\n\n[原文](https://example.org/)\n\n'
        self.assertEqual(errors(DRAFT.replace("## 覆盖说明", second + "## 覆盖说明")), "")

    def test_rejects_structural_errors(self):
        examples = [
            (DRAFT.replace("rd-papers", "unknown"), "未知栏目"),
            (DRAFT.replace("### 论文", "论文"), "无正文"),
            (DRAFT.replace("## 覆盖说明", '<h2 id="rd-open-source">开源项目</h2>\n## 覆盖说明'), "空栏目"),
            (DRAFT.replace("### 论文", "### 补读 · 2026-02-30 · 论文"), "有效原始日期"),
            (DRAFT.replace(PAPER, "**补读 · 2026-12-18 首次公告。** " + PAPER), "有效原始日期"),
            (DRAFT.replace(">CS 论文速递", ">错名"), "名称与 ID"),
            (DRAFT.replace("#2026-12-25", "#2026-12-24"), "速览缺少"),
            (DRAFT.replace("<a id=\"2026-12-25", "<a id=\"2026-12-24"), "日期锚点"),
            (DRAFT.replace(PAPER, "!" + PAPER), "来源链接"),
            (DRAFT.replace(PAPER, "~~~\n" + PAPER + "\n~~~"), "来源链接"),
            (DRAFT.replace("- [先读]", "- [甲](#x)\n- [乙](#y)\n- [丙](#z)\n- [先读]"), "1–3"),
        ]
        for text, message in examples:
            with self.subTest(message=message):
                self.assertIn(message, errors(text))

    def test_backlog_and_duplicate_work(self):
        first = DRAFT.replace("### 论文", "### 补读 · 2026-12-01 · 论文")
        self.assertEqual(errors(first), "")
        second = f'<a id="{DAY}--second"></a>\n### 补读 · 2026-12-01 · 改名\n\n'
        second += "[全文](https://arxiv.org/html/2612.39702v2#S1)\n\n"
        result = errors(first.replace("## 覆盖说明", second + "## 覆盖说明"))
        self.assertIn("论文重复", result)
        self.assertIn("补读每期最多", result)

    def test_same_product_under_different_sections(self):
        first = DRAFT.replace("rd-papers", "rd-ai-tools").replace("CS 论文速递", "AI 产品动态")
        first = first.replace("论文 · arXiv · 2026-12-24", "Example Desktop v2.5：新界面")
        second = f'<h2 id="rd-open-source">开源项目</h2>\n\n<a id="{DAY}--cli"></a>\n\n'
        second += "### Example CLI 2.6：导出\n\n[原文](https://example.org/cli)\n\n"
        self.assertIn("同一产品", errors(first.replace("## 覆盖说明", second + "## 覆盖说明")))

    def test_ledger_does_not_leak_future_or_same_day_into_preview(self):
        entries = checker.parse(DRAFT)[1]
        for offset in (-1, 0, 1):
            first_seen = DAY + timedelta(days=offset)
            ledger = {"2612.39702": {"first_seen": first_seen.isoformat()}}
            warnings = list(checker.review(DAY, entries, [], ledger))
            self.assertEqual(bool(warnings), offset < 0)

    def test_older_paper_needs_backlog_or_update(self):
        older = DRAFT.replace("2026-12-24", "2026-12-12")
        entries = checker.parse(older)[1]
        self.assertIn("补读标记", list(checker.review(DAY, entries, [], {}))[0])
        marked = older.replace("### 论文", "### 补读 · 2026-12-12 · 论文")
        self.assertEqual(list(checker.review(DAY, checker.parse(marked)[1], [], {})), [])

    def test_cooldown_event_and_explicit_update(self):
        old = product("OpenCode Desktop 1.0", "old")
        current = product("OpenCode Native v2.0", "new")

        def warnings(days):
            return list(checker.review(DAY, [current], [(DAY - timedelta(days=days), [old])], {}))

        self.assertIn("7 天", warnings(7)[0])
        self.assertEqual(warnings(8), [])
        current = product("另一个名字", "old")
        self.assertIn("出处相同", warnings(30)[0])
        self.assertEqual(warnings(31), [])
        current = product("另一个名字", "old", "**新增价值**")
        self.assertTrue(warnings(7))
        current = product("另一个名字", "old", "**新增价值** 上周的限制已经解除。")
        self.assertEqual(warnings(7), [])

    def test_independent_path_and_legacy_history(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(checker, "ROOT", Path(tmp)):
            (Path(tmp) / "meta").mkdir()
            (Path(tmp) / "meta/seen-papers.json").write_text('{"entries": {}}', encoding="utf-8")
            path = Path(tmp) / "preview.md"
            path.write_text(DRAFT, encoding="utf-8")
            archive = Path(tmp) / "digests"
            archive.mkdir()
            with patch.object(checker, "DIGESTS", archive):
                self.assertEqual(checker.check(path), ([], []))
                for n in range(7):
                    (archive / f"{DAY - timedelta(days=n)}.md").write_text(DRAFT, encoding="utf-8")
                self.assertEqual(len(list(checker.history(DAY))), 6)
                issues, messages = checker.check(path)
                self.assertFalse(issues)
                self.assertIn("连续 7 期", messages[0])

    def test_changed_only_selects_added_or_edited_issues(self):
        names = "digests/2026-12-25.md\ndigests/2026-12-25/figs/sample.md\ndigests/README.md\n"
        with patch("subprocess.check_output", return_value=names) as diff:
            self.assertEqual(checker.changed("a" * 40), [checker.DIGESTS / "2026-12-25.md"])
            self.assertIn("--diff-filter=AMR", diff.call_args.args[0])
