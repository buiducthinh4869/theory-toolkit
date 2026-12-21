#!/usr/bin/env python3
"""Chuyển thẻ schema v1 (tier, chỉ tiếng Việt) sang khung schema v2. Đã chạy một lần ngày 2026-12-21 cho 8 thẻ và data/reading/ch6.json.
Script chỉ đổi cấu trúc: bản tiếng Anh, definitions, proof và sources để trống và phải viết tay, nên validate_cards.py sẽ báo lỗi cho tới khi viết xong.
python scripts/migrate_v1_to_v2.py data/cards/<id>.json ..."""
import json
import sys
from pathlib import Path

PLACE = {c["id"]: c for c in json.loads((Path(__file__).resolve().parent.parent / "data/layer1_map.json").read_text(encoding="utf-8"))["cards"]}


def bi(s):
    return {"vi": s, "en": ""}


def card(c):
    p = PLACE.get(c["id"], {"module": "2.4", "order": 1, "prereqs": c["prereqs"]})
    return {"id": c["id"], "layer": int(p["module"][0]), "module": p["module"], "order": p["order"], "title": bi(c["title"]), "hook": bi(c.get("hook", "")), "intuition": bi(c["intuition"]),
            "definitions": [], "statement": bi(c["statement"]),
            "conditions": [{"viz_key": x.get("viz_key"), **{k: bi(x[k]) for k in ("cond", "role", "counterexample")}, "weaker": bi(x["weaker"]) if x["weaker"] else None} for x in c["conditions"]],
            "proof_sketch": bi(c["proof_sketch"]), "proof": [], "econ_use": [{k: bi(u[k]) for k in ("ref", "where")} for u in c["econ_use"]], "pitfalls": [bi(x) for x in c["pitfalls"]],
            "prereqs": p["prereqs"], "exercises": [{"level": e["level"], "prompt": bi(e["prompt"]), "hints": [bi(h) for h in e["hints"]], "solution": bi(e["solution"])} for e in c["exercises"]],
            "sources": [], "cased": [], "notation": [], "viz": c.get("viz", c["id"])}


def reading(r):
    for p in r["reading_plan"] + r["extensions"]:
        p["why"] = bi(p["why"])
    for s in r["sections"]:
        s.update(question=bi(s["question"]), checks=[bi(x) for x in s["checks"]], pitfalls=[bi(x) for x in s["pitfalls"]])
        for k in s["key_results"]:
            k["text_latex"] = bi(k["text_latex"])
    r["layers"], r["title"] = [1], bi(r["title"])
    r.pop("tiers")
    return r


for f in map(Path, sys.argv[1:]):
    old = json.loads(f.read_text(encoding="utf-8"))
    if "tier" not in old and "tiers" not in old:
        print(f"{f}: already v2, skipped")
        continue
    f.write_text(json.dumps(card(old) if "tier" in old else reading(old), ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    print(f"{f}: structure migrated, English and missing fields still to write")
