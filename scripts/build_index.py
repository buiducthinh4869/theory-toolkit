#!/usr/bin/env python3
"""Sinh data/index.json: tầng → module → thẻ, danh sách đọc kèm và mọi trích dẫn. Chạy sau mỗi lần sửa dữ liệu:
python scripts/build_index.py"""
import json
import sys

from validate_cards import ROOT, validate

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")
result = validate()
for w in result["warnings"]:
    print("! cảnh báo:", w)
if result["errors"]:
    print("\n".join("✗ " + e for e in result["errors"]))
    sys.exit("Chưa ghi index.json. Sửa các lỗi trên trước.")

cards = result["cards"]
rows = [{**{k: c[k] for k in ("id", "module", "order", "title", "hook", "prereqs", "viz", "notation")}, "ready": True} for c in cards.values()]
rows += [{**{k: p[k] for k in ("id", "module", "order", "title", "prereqs")}, "ready": False} for p in result["planned"] if p["id"] not in cards]
rows.sort(key=lambda r: (r["module"], r["order"]))
strip = lambda r: {k: v for k, v in r.items() if k != "module"}
layers = [{**l, "modules": [{**m, "cards": [strip(r) for r in rows if r["module"] == m["id"]]} for m in l["modules"]]} for l in result["layers"]]
citations = [{"card": c["id"], **s} for c in cards.values() for s in c["sources"]]
reading = sorted(({"ch": r["ch"], "title": r["title"]} for r in result["reading"].values()), key=lambda r: r["ch"])
(ROOT / "data/index.json").write_text(json.dumps({"layers": layers, "reading": reading, "citations": citations}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
ok = sum(c["status"] == "verified" for c in citations)
print(f"data/index.json: {len(cards)} thẻ, {len(rows) - len(cards)} ô chờ, {len(reading)} file đọc kèm, {ok}/{len(citations)} trích dẫn đã đối chiếu")
