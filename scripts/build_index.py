#!/usr/bin/env python3
"""Sinh data/index.json cho bản đồ, lộ trình và danh sách đọc kèm. Chạy sau mỗi lần thêm hoặc sửa dữ liệu:
python3 scripts/build_index.py"""
import json
import sys

from validate_cards import ROOT, validate

result = validate()
for w in result["warnings"]:
    print("! cảnh báo:", w)
if result["errors"]:
    print("\n".join("✗ " + e for e in result["errors"]))
    sys.exit("Chưa ghi index.json. Sửa các lỗi trên trước.")

cards = result["cards"]
rows = [{"id": c["id"], "tier": c["tier"], "title": c["title"], "prereqs": c["prereqs"], "hook": c.get("hook", ""), "ready": True}
        for c in cards.values()]
rows += [{**p, "ready": False} for p in result["planned"] if p["id"] not in cards]
rows.sort(key=lambda r: (r["tier"], not r["ready"], r["id"]))
reading = sorted(({"ch": r["ch"], "title": r["title"]} for r in result["reading"].values()), key=lambda r: r["ch"])
out = {"cards": rows, "reading": reading}
(ROOT / "data/index.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"data/index.json: {len(cards)} thẻ, {len(rows) - len(cards)} ô chờ, {len(reading)} file đọc kèm")
