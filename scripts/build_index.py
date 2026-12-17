#!/usr/bin/env python3
"""Sinh data/index.json cho bản đồ. Chạy sau mỗi lần thêm hoặc sửa thẻ: python3 scripts/build_index.py"""
import json
import sys

from validate_cards import ROOT, validate

cards, planned, errors = validate()
if errors:
    print("\n".join("✗ " + e for e in errors))
    sys.exit("Chưa ghi index.json. Sửa các lỗi trên trước.")

rows = [{"id": c["id"], "tier": c["tier"], "title": c["title"], "prereqs": c["prereqs"], "hook": c.get("hook", ""), "ready": True}
        for c in cards.values()]
rows += [{"id": p["id"], "tier": p["tier"], "title": p["title"], "prereqs": p["prereqs"], "ready": False}
         for p in planned.values() if p["id"] not in cards]
order = {i: n for n, i in enumerate(planned)}
rows.sort(key=lambda r: (r["tier"], not r["ready"], order.get(r["id"], -1), r["id"]))
(ROOT / "data/index.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"data/index.json: {len(cards)} thẻ, {len(rows) - len(cards)} ô chờ")
