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
        import shutil, tempfile
        with tempfile.TemporaryDirectory() as tmp:
            for d in ("data", "js"):
                shutil.copytree(ROOT / d, Path(tmp) / d)
            f = Path(tmp) / "data/cards/berge-maximum.json"
            c = json.loads(f.read_text(encoding="utf-8"))
            c["prereqs"].append("no-such-card")
            f.write_text(json.dumps(c, ensure_ascii=False), encoding="utf-8")
            r = validate(Path(tmp))
        self.assertEqual(r["errors"], [])
        self.assertIn("berge-maximum: prereq no-such-card chưa có thẻ", r["warnings"])

    def test_optional_fields_may_be_empty(self):
        self.assertEqual(self.card(lambda c: c.update(cased=[], notation=[], definitions=[])), [])

    def test_catches_bad_cards(self):
        cases = {
            "thiếu trường": lambda c: c.pop("sources"), "sai id": lambda c: c.update(id="khac"), "layer": lambda c: c.update(layer=9),
            "module khác tầng": lambda c: c.update(module="2.1"), "thiếu tiếng Anh": lambda c: c["title"].update(en=""),
            "sources rỗng": lambda c: c.update(sources=[]), "status": lambda c: c["sources"][0].update(status="ok"),
            "uses": lambda c: c["proof"][0].update(uses=[9]), "chữ Việt trong công thức": lambda c: c["statement"].update(vi="$x\\text{với}$"),
            "em dash": lambda c: c["hook"].update(en="a — b"), "we": lambda c: c["hook"].update(en="Here we show it."),
            "viz_key": lambda c: c["conditions"][0].update(viz_key="khac"), "thiếu mức": lambda c: c["exercises"][2].update(level=1),
            "tự trỏ": lambda c: c.update(prereqs=["berge-maximum"]), "không gợi ý": lambda c: c["exercises"][0].update(hints=[]),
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
        cases = {"trùng id": lambda s: s.append(s[0]), "tier": lambda s: next(x for x in s if x["chapters"])["chapters"][0].update(layers=[0]), "thiếu url": lambda s: s[0].pop("url")}
        for name, change in cases.items():
            with self.subTest(name):
                self.assertTrue(broken(SOURCES, change, check_sources))

    def test_cycle(self):
        self.assertTrue(find_cycle({"a": ["b"], "b": ["a"]}))
        self.assertIsNone(find_cycle({"a": ["b", "c"], "b": ["c"], "c": []}))


if __name__ == "__main__":
    unittest.main()
