"""Chạy: python3 -m unittest discover tests"""
import copy
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
from validate_cards import ROOT, check_card, find_cycle, validate  # noqa: E402

CARDS, PLAN, ERRORS = validate()
GOOD = CARDS["berge-maximum"]
KNOWN = set(CARDS) | set(PLAN)


class Validator(unittest.TestCase):
    def broken(self, change):
        card = copy.deepcopy(GOOD)
        change(card)
        return check_card(card, "berge-maximum", KNOWN, ROOT / "js/viz")

    def test_repo_is_valid(self):
        self.assertEqual(ERRORS, [])

    def test_optional_fields_may_be_absent(self):
        self.assertEqual(self.broken(lambda c: (c.pop("hook"), c.pop("viz"))), [])

    def test_catches_bad_cards(self):
        cases = {
            "thiếu trường": lambda c: c.pop("source"), "sai id": lambda c: c.update(id="khac"),
            "tier": lambda c: c.update(tier=9), "prereq lạ": lambda c: c.update(prereqs=["khong-co"]),
            "tự trỏ": lambda c: c.update(prereqs=["berge-maximum"]), "thiếu gợi ý": lambda c: c["exercises"][0]["hints"].pop(),
            "thiếu role": lambda c: c["conditions"][0].pop("role"), "dấu $": lambda c: c.update(intuition="$x"),
            "viz": lambda c: c.update(viz="khong-co"),
        }
        for name, change in cases.items():
            with self.subTest(name):
                self.assertTrue(self.broken(change))

    def test_cycle(self):
        self.assertTrue(find_cycle({"a": ["b"], "b": ["a"]}))
        self.assertIsNone(find_cycle({"a": ["b", "c"], "b": ["c"], "c": []}))


if __name__ == "__main__":
    unittest.main()
