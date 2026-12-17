"""Chạy: python3 -m unittest discover tests"""
import copy
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
from validate_cards import ROOT, check_card, check_reading, check_sources, find_cycle, validate  # noqa: E402

RESULT, VIZ = validate(), ROOT / "js/viz"
SOURCES = json.loads((ROOT / "data/sources.json").read_text(encoding="utf-8"))


def broken(obj, change, check):
    obj = copy.deepcopy(obj)
    change(obj)
    return check(obj)


class Validator(unittest.TestCase):
    def card(self, change):
        return broken(RESULT["cards"]["berge-maximum"], change, lambda c: check_card(c, "berge-maximum", VIZ))

    def test_repo_is_valid(self):
        self.assertEqual(RESULT["errors"], [])

    def test_missing_prereq_is_only_a_warning(self):
        self.assertTrue(any("weierstrass" in w for w in RESULT["warnings"]))

    def test_optional_fields_may_be_absent(self):
        self.assertEqual(self.card(lambda c: (c.pop("hook"), c.pop("viz"))), [])

    def test_catches_bad_cards(self):
        cases = {
            "thiếu trường": lambda c: c.pop("source"), "sai id": lambda c: c.update(id="khac"), "tier": lambda c: c.update(tier=9),
            "tự trỏ": lambda c: c.update(prereqs=["berge-maximum"]), "thiếu gợi ý": lambda c: c["exercises"][0]["hints"].pop(),
            "thiếu role": lambda c: c["conditions"][0].pop("role"), "dấu $": lambda c: c.update(intuition="$x"),
            "viz": lambda c: c.update(viz="khong-co"),
        }
        for name, change in cases.items():
            with self.subTest(name):
                self.assertTrue(self.card(change))

    def test_catches_bad_reading(self):
        cases = {
            "mode": lambda r: r["reading_plan"][0].update(mode="đọc"), "ch": lambda r: r.update(ch=7), "viz": lambda r: r["sections"][0].update(viz="x"),
            "trùng mục": lambda r: r["sections"].append(r["sections"][0]), "thiếu checks": lambda r: r["sections"][0].pop("checks"),
            "url": lambda r: r["extensions"][0].update(url="javascript:alert(1)"),
        }
        for name, change in cases.items():
            with self.subTest(name):
                self.assertTrue(broken(RESULT["reading"]["ch6"], change, lambda r: check_reading(r, "ch6", VIZ)))

    def test_catches_bad_sources(self):
        cases = {"trùng id": lambda s: s.append(s[0]), "tier": lambda s: s[0]["chapters"][0].update(tiers=[0]), "thiếu url": lambda s: s[0].pop("url")}
        for name, change in cases.items():
            with self.subTest(name):
                self.assertTrue(broken(SOURCES, change, check_sources))

    def test_cycle(self):
        self.assertTrue(find_cycle({"a": ["b"], "b": ["a"]}))
        self.assertIsNone(find_cycle({"a": ["b", "c"], "b": ["c"], "c": []}))


if __name__ == "__main__":
    unittest.main()
