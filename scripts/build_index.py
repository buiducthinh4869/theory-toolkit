#!/usr/bin/env python3
"""Sinh năm file chỉ mục, chạy sau mỗi lần sửa dữ liệu: python scripts/build_index.py
data/index.json: tầng → module → thẻ, đọc kèm, đề thi (mọi trang đều tải, nên giữ nhẹ)
data/terms.json: thuật ngữ và ký hiệu của từng thẻ (tìm kiếm, trang Ký hiệu)
data/citations.json: mọi trích dẫn (trang Nguồn)
data/exercises.json: mọi bài tập, kèm câu mở đầu (ngân hàng bài tập, đề rút ngẫu nhiên)
data/papers.json: bài báo gốc của từng module, lấy từ nguồn của các thẻ"""
import json
import re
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
rows = [{**{k: c[k] for k in ("id", "module", "order", "title", "hook", "prereqs", "viz")}, "ready": True} for c in cards.values()]
rows += [{**{k: p[k] for k in ("id", "module", "order", "title", "prereqs")}, "ready": False} for p in result["planned"] if p["id"] not in cards]
rows.sort(key=lambda r: (r["module"], r["order"]))
strip = lambda r: {k: v for k, v in r.items() if k != "module"}
layers = [{**l, "modules": [{**m, "cards": [strip(r) for r in rows if r["module"] == m["id"]]} for m in l["modules"]]} for l in result["layers"]]
citations = [{"card": c["id"], **s} for c in cards.values() for s in c["sources"]]
reading = sorted(({"ch": r["ch"], "title": r["title"]} for r in result["reading"].values()), key=lambda r: r["ch"])
FIELDS = ("math", "micro", "macro", "metrics")
exams = [{**{k: e[k] for k in ("id", "field", "order", "minutes", "title", "intro")}, "questions": len(e["questions"]),
          "points": sum(p["points"] for q in e["questions"] for p in q["parts"]),
          "cards": sorted({c for q in e["questions"] for c in q["cards"]})} for e in result["exams"].values()]
exams.sort(key=lambda e: (FIELDS.index(e["field"]), e["order"]))
names = lambda c: [{"vi": v, "en": e} for v, e in zip(*(re.findall(r"\*\*(.+?)\*\*", c["statement"][l]) for l in ("vi", "en")))]   # tên định lý in đậm trong phát biểu
terms = {c["id"]: {"terms": [d["term"] for d in c["definitions"]] + names(c), "notation": c["notation"]} for c in cards.values()}
ok = sum(c["status"] == "verified" for c in citations)


def lead(text):
    """Câu mở đầu của một bài tập: cụm in đậm nếu có, nếu không thì câu đầu, không cắt giữa công thức."""
    m = re.match(r"\*\*(.+?)\*\*", text)
    if m:
        return m[1].rstrip(".")
    out = ""
    for t in re.findall(r"\$\$[\s\S]+?\$\$|\$[^$]+?\$|[^$]+", text.replace("**", "")):
        if t.startswith("$$"):
            return out.strip() + " …"
        if t.startswith("$"):
            out += t
            continue
        stop = re.search(r"[.?](?=\s)", t) if len(out) + len(t) > 60 else None
        out += t[:stop.end()] if stop else t
        if stop:
            return " ".join(out.split())
    return " ".join(out.split())


exercises = [{"card": c["id"], "n": i, "level": e["level"], "lead": {l: lead(e["prompt"][l]) for l in ("vi", "en")}}
             for r in rows if r["ready"] for c in [cards[r["id"]]] for i, e in enumerate(c["exercises"], 1)]
bib = {s["id"]: s for s in json.loads((ROOT / "data/sources.json").read_text(encoding="utf-8"))}
papers = {}
for r in rows:
    for s in cards[r["id"]]["sources"] if r["ready"] else []:
        b = bib[s["source_id"]]
        if b["type"]["en"] == "article" and b["url"]:
            p = papers.setdefault(r["module"], {}).setdefault(b["id"], {**{k: b[k] for k in ("author", "year", "title", "url")}, "cards": []})
            if r["id"] not in p["cards"]:
                p["cards"].append(r["id"])
papers = {m: sorted(v.values(), key=lambda p: (p["year"] or 0, p["author"])) for m, v in papers.items()}


def write(name, data):
    (ROOT / "data" / name).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace('{"id":', '\n{"id":') + "\n", encoding="utf-8", newline="\n")


write("index.json", {"layers": layers, "reading": reading, "exams": exams, "counts": {"citations": len(citations), "verified": ok, "exercises": len(exercises)}})
write("terms.json", terms)
write("papers.json", papers)
(ROOT / "data/exercises.json").write_text("[\n" + ",\n".join(json.dumps(e, ensure_ascii=False, separators=(",", ":")) for e in exercises) + "\n]\n", encoding="utf-8", newline="\n")
(ROOT / "data/citations.json").write_text(json.dumps(citations, ensure_ascii=False, indent=0) + "\n", encoding="utf-8", newline="\n")
print(f"data/index.json: {len(cards)} thẻ, {len(rows) - len(cards)} ô chờ, {len(reading)} file đọc kèm, {len(exams)} đề thi, {len(exercises)} bài tập, {ok}/{len(citations)} trích dẫn đã đối chiếu")
