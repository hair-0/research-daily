import unittest
from datetime import date

from scripts.select_digest import Entry, LIMITS, shortlist


DAY = date(2026, 12, 25)


def candidate(title, **changes):
    return {
        "section": "rd-papers", "date": "2026-12-24", "title": title,
        "url": "https://example.org/" + title, "verified": True,
        "scores": [20, 20, 15, 10, 10, 5], **changes,
    }


def picks(*items, earlier=(), ledger=None):
    return shortlist(DAY, list(items), earlier, ledger or {})["selected"]


class SelectionTest(unittest.TestCase):
    def test_boundaries_and_ranking_with_no_quotas(self):
        items = picks(candidate("A", scores=[20, 15, 15, 10, 5, 5]),
                      candidate("B", scores=[20, 15, 15, 10, 5, 4]),
                      candidate("C", scores=[20, 25, 15, 10, 10, 5]))
        self.assertEqual([(i["title"], i["depth"]) for i in items], [("C", "深读"), ("A", "精选")])
        self.assertEqual(len(picks(*(candidate(str(i)) for i in range(10)))), 8)

    def test_only_one_justified_backlog_after_new_items(self):
        older = {"date": "2026-12-20", "why_now": "支持本期方法对照"}
        items = picks(candidate("A", **older), candidate("B", date="2026-12-20"),
                      candidate("C", scores=list(LIMITS), **older), candidate("D"))
        self.assertEqual([i["title"] for i in items], ["D", "C"])
        self.assertTrue(items[-1]["backlog"])

    def test_bad_inputs_do_not_fill_an_issue(self):
        self.assertEqual(picks(candidate("A", verified=False), candidate("B", url=""),
                               candidate("C", date="2026-12-25"), candidate("D", url="https://["),
                               candidate("E", url="https://some example.org")), [])
        for scores in ([26, 20, 15, 10, 10, 5], [87], [20, 20, 15, 10, 10, True]):
            with self.assertRaises(ValueError):
                picks(candidate("A", scores=scores))

    def test_versions_ledger_and_same_day_preview(self):
        url = "https://arxiv.org/abs/2612.39768"
        items = [candidate("A", url=url), candidate("B", url=url + "v2", section="rd-me-math")]
        same = {"2612.39768": {"first_seen": "2026-12-25"}}
        older = {"2612.39768": {"first_seen": "2026-12-22"}}
        self.assertEqual(len(picks(*items, ledger=same)), 1)
        self.assertFalse(picks(*items, ledger=older))
        self.assertTrue(picks(dict(items[0], update="新增真机对照"), ledger=older))

    def test_product_cooldown_and_release_consolidation(self):
        old = Entry("rd-ai-tools", "", "OpenCode Desktop v2.6.5", "")
        now = candidate("OpenCode Native 0.1", section="rd-ai-tools", url="https://example.org/native")
        latest = dict(now, title="OpenCode v3", url="https://example.org/v3", scores=list(LIMITS))
        self.assertFalse(picks(now, earlier=[(date(2026, 12, 18), [old])]))
        self.assertEqual([i["title"] for i in picks(now, latest, earlier=[(date(2026, 12, 17), [old])])],
                         ["OpenCode v3"])
