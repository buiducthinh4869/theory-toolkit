#!/usr/bin/env python3
"""Kiểm tra data/cards/ (schema v2), data/exams/, data/layers.json, data/reading/, data/sources.json. Chạy: python scripts/validate_cards.py
Lỗi thì thoát với mã 1. Prereq hoặc card_id trỏ tới thẻ chưa có chỉ là cảnh báo. Chỉ dùng thư viện chuẩn."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ID = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*")
MATH = re.compile(r"\$\$([\s\S]+?)\$\$|\$([^$]+?)\$")
VIETNAMESE = re.compile(r"[À-ỹĐđ]")
# Từ và dấu không dùng trong văn bản của trang (xem method.html)
STYLE = {"vi": re.compile(r"[—“”\"]"),
         "en": re.compile(r"[—“”\"]|\b(significant(ly)?|crucial(ly)?|powerful|robust|worth noting|we|our|us)\b", re.I)}


def is_text(v):
    return isinstance(v, str) and bool(v.strip())


def is_bi(v):
    return isinstance(v, dict) and set(v) == {"vi", "en"} and is_text(v["vi"]) and is_text(v["en"])


def is_int(v):
    return type(v) is int


def is_list(v):
    return isinstance(v, list)


def is_str(v):
    return isinstance(v, str)


def is_texts(v):
    return isinstance(v, list) and all(map(is_text, v))


def is_layers(v):
    return isinstance(v, list) and bool(v) and all(is_int(t) and 1 <= t <= 5 for t in v)


def is_url(v):
    return v == "" or (isinstance(v, str) and v.startswith("https://"))


def opt(check):
    return lambda v: v is None or check(v)


CARD = {"id": is_text, "layer": lambda v: is_int(v) and 1 <= v <= 5, "module": lambda v: is_str(v) and bool(re.fullmatch(r"[1-5]\.\d{1,2}", v)), "order": is_int,
        "title": is_bi, "hook": is_bi, "intuition": is_bi, "definitions": is_list, "statement": is_bi, "conditions": is_list, "proof_sketch": is_bi, "proof": is_list,
        "econ_use": is_list, "pitfalls": lambda v: is_list(v) and all(map(is_bi, v)), "prereqs": is_texts, "exercises": is_list, "sources": is_list, "cased": is_list,
        "notation": is_list, "viz": is_text}
ITEMS = {"definitions": {"term": is_bi, "text": is_bi},
         "conditions": {"viz_key": opt(is_text), "cond": is_bi, "role": is_bi, "counterexample": is_bi, "weaker": opt(is_bi)},
         "proof": {"claim": is_bi, "argument": is_bi, "uses": lambda v: is_list(v) and all(map(is_int, v))},
         "econ_use": {"ref": is_bi, "where": is_bi},
         "exercises": {"level": lambda v: v in (1, 2, 3), "prompt": is_bi, "hints": lambda v: is_list(v) and bool(v) and all(map(is_bi, v)), "solution": is_bi},
         "sources": {"source_id": is_text, "ch": is_str, "section": is_str, "result": is_str, "pdf_page": opt(is_int), "printed_page": opt(is_int), "status": lambda v: v in ("verified", "to_check")},
         "cased": {"exam": is_text, "topic": is_bi, "exercise": opt(is_int)},
         "notation": {"symbol": is_text, "meaning": is_bi}}


def texts(v, key=""):
    """Mọi chuỗi trong v, kèm ngôn ngữ (vi, en hoặc rỗng)."""
    if isinstance(v, str):
        yield v, key if key in STYLE else ""
    elif isinstance(v, (list, dict)):
        for k, x in (v.items() if isinstance(v, dict) else ((key, x) for x in v)):
            yield from texts(x, k)


def text_errors(obj):
    err = []
    for s, lg in texts(obj):
        if s.count("$") % 2:
            err.append(f"dấu $ không khép kín: {s[:60]}")
        err += [f"chữ tiếng Việt có dấu trong công thức: {m.group(0)[:50]}" for m in MATH.finditer(s) if VIETNAMESE.search(m.group(0))]
        if lg and (m := STYLE[lg].search(MATH.sub("", s))):
            err.append(f"văn phong ({lg}), không dùng {m.group(0)!r}: {s[:60]}")
    return err


def viz_conditions(path):
    """Danh sách CONDITIONS khai trong một file mô phỏng, hoặc None."""
    if not path.is_file():
        return None
    m = re.search(r"export const CONDITIONS = \[([^\]]*)\]", path.read_text(encoding="utf-8"))
    return re.findall(r"'([\w-]+)'", m.group(1)) if m else None


def check_card(card, stem, viz_dir, source_ids=None):
    """Trả về danh sách lỗi của một thẻ."""
    err = fields(card, CARD, "thẻ")
    if err:
        return err
    if not ID.fullmatch(card["id"]) or card["id"] != stem:
        err.append(f"id {card['id']} phải trùng tên file {stem}, chỉ gồm a-z, 0-9 và gạch nối")
    if card["module"][0] != str(card["layer"]):
        err.append("module phải thuộc layer")
    for name, spec in ITEMS.items():
        err += each(card[name], spec, name)
    if err:
        return err
    if not card["sources"]:
        err.append("sources rỗng")
    if not card["proof"]:
        err.append("proof rỗng")
    if {e["level"] for e in card["exercises"]} != {1, 2, 3}:
        err.append("exercises cần đủ ba mức 1, 2, 3")
    if card["id"] in card["prereqs"]:
        err.append("thẻ không thể là prereq của chính nó")
    err += [f"proof bước {i}: uses {u} không trỏ tới điều kiện nào" for i, s in enumerate(card["proof"], 1) for u in s["uses"] if not 1 <= u <= len(card["conditions"])]
    err += [f"cased trỏ tới bài {c['exercise']} không có" for c in card["cased"] if c["exercise"] and c["exercise"] > len(card["exercises"])]
    for s in card["sources"]:
        if source_ids is not None and s["source_id"] not in source_ids:
            err.append(f"sources: {s['source_id']} chưa có trong data/sources.json")
        if s["status"] == "verified" and not (s["result"] or s["section"]):
            err.append(f"sources: {s['source_id']} ghi verified nhưng không nêu mục hay kết quả")
    declared = viz_conditions(viz_dir / f"{card['viz']}.js")
    if declared is None:
        err.append(f"không thấy js/viz/{card['viz']}.js hoặc CONDITIONS trong đó")
    elif sorted(keys := [c["viz_key"] for c in card["conditions"] if c["viz_key"]]) != sorted(declared):
        err.append(f"viz_key {sorted(keys)} khác CONDITIONS {sorted(declared)} của mô phỏng")
    return err + text_errors(card)


def find_cycle(graph):
    """graph: id -> prereqs. Trả về một chu trình nếu có."""
    done = set()

    def walk(n, path):
        if n in path:
            return path[path.index(n):] + [n]
        if n in done:
            return None
        for p in graph.get(n, []):
            if c := walk(p, path + [n]):
                return c
        done.add(n)
        return None
    for n in graph:
        if c := walk(n, []):
            return c
    return None


def fields(obj, spec, where):
    """spec: tên trường -> hàm kiểm tra. Báo trường thiếu, lạ, sai kiểu."""
    if not isinstance(obj, dict):
        return [f"{where} phải là object"]
    return ([f"{where} thiếu {k}" for k in spec if k not in obj] + [f"{where} có trường lạ {k}" for k in obj if k not in spec]
            + [f"{where}: {k} sai kiểu" for k, ok in spec.items() if k in obj and not ok(obj[k])])


def is_bis(v):
    return isinstance(v, list) and all(map(is_bi, v))


def each(items, spec, where):
    return [e for i, x in enumerate(items, 1) for e in fields(x, spec, f"{where} mục {i}")]


def check_reading(r, stem, viz_dir):
    err = fields(r, {"ch": lambda v: type(v) is int, "title": is_bi, "layers": is_layers, "reading_plan": is_list,
                     "sections": is_list, "extensions": is_list}, "file")
    if err:
        return err
    if stem != f"ch{r['ch']}":
        err.append(f"ch = {r['ch']} không khớp tên file {stem}")
    err += each(r["reading_plan"], {"section": is_text, "mode": lambda v: v in ("kỹ", "lướt", "bỏ qua"), "why": is_bi}, "reading_plan")
    err += each(r["extensions"], {"title": is_text, "url": is_url, "why": is_bi}, "extensions")
    bad = each(r["sections"], {"section": is_text, "question": is_bi, "key_results": is_list, "viz": is_str,
                               "checks": is_bis, "pitfalls": is_bis}, "sections")
    if not bad:
        names = [s["section"] for s in r["sections"]]
        bad += ["sections có mục trùng tên"] if len(set(names)) != len(names) else []
        for s in r["sections"]:
            bad += each(s["key_results"], {"text_latex": is_bi, "card_id": is_str}, f"{s['section']}, key_results")
            if s["viz"] and not (viz_dir / f"{s['viz']}.js").is_file():
                bad.append(f"{s['section']}: không thấy js/viz/{s['viz']}.js")
    err += bad
    return err + text_errors(r)


EXAM = {"id": is_text, "field": lambda v: v in ("math", "micro", "macro", "metrics"), "order": is_int, "minutes": lambda v: is_int(v) and v > 0, "title": is_bi, "intro": is_bi, "questions": is_list}


def check_exam(x, stem):
    """Đề thi: mỗi câu có đề dẫn, danh sách thẻ liên quan và các ý có điểm."""
    err = fields(x, EXAM, "đề")
    if err:
        return err
    if x["id"] != stem or not ID.fullmatch(x["id"]):
        err.append(f"id {x['id']} phải trùng tên file {stem}")
    err += each(x["questions"], {"title": is_bi, "stem": is_bi, "cards": lambda v: is_texts(v) and bool(v), "parts": lambda v: is_list(v) and bool(v)}, "câu")
    if not err:
        for i, q in enumerate(x["questions"], 1):
            err += each(q["parts"], {"points": lambda v: is_int(v) and v > 0, "prompt": is_bi, "hint": opt(is_bi), "solution": is_bi}, f"câu {i}, ý")
    if not err and (total := sum(p["points"] for q in x["questions"] for p in q["parts"])) != 100:
        err.append(f"tổng điểm {total}, cần 100")
    return err + text_errors(x)


def check_sources(sources):
    if not isinstance(sources, list):
        return ["phải là danh sách"]
    err = each(sources, {"id": lambda v: is_str(v) and bool(ID.fullmatch(v)), "title": is_text, "author": is_text,
                         "year": lambda v: v is None or type(v) is int, "url": is_url, "type": is_bi, "chapters": is_list}, "nguồn")
    if err:
        return err
    ids = [s["id"] for s in sources]
    if len(set(ids)) != len(ids):
        err.append("có id trùng")
    for s in sources:
        err += each(s["chapters"], {"ch": is_str, "title": is_text, "layers": is_layers}, f"{s['id']}, chapters")
    return err


MODULE = {"id": is_text, "title": is_bi, "desc": is_bi, "prereqs": is_texts, "drawing": is_text, "status": lambda v: v in ("open", "planned")}


def check_layers(layers):
    err = each(layers, {"n": is_int, "title": is_bi, "desc": is_bi, "drawing": is_text, "modules": is_list}, "tầng") if is_list(layers) else ["phải là danh sách"]
    if err:
        return err
    mods = [m for l in layers for m in l["modules"]]
    err = each(mods, MODULE, "module")
    err += [e for m in mods for e in each(m.get("questions", []), {"ask": is_bi, "answer": is_bi}, f"câu hỏi {m.get('id')}")]
    if not err:
        ids = {m["id"] for m in mods}
        err += ["có module trùng id"] if len(ids) != len(mods) else []
        err += [f"{m['id']}: prereq {p} không có" for m in mods for p in m["prereqs"] if p not in ids]
        if c := find_cycle({m["id"]: m["prereqs"] for m in mods}):
            err.append("prereqs của module tạo thành vòng: " + " → ".join(c))
    return err + text_errors(layers)


def load(folder, errors):
    out = {}
    for f in sorted(folder.glob("*.json")):
        try:
            out[f.stem] = json.loads(f.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError) as e:
            errors.append(f"{folder.name}/{f.name}: không đọc được JSON, {e}")
    return out


def validate(root=ROOT):
    """Trả về {cards, reading, exams, planned, layers, errors, warnings}."""
    errors, warnings = [], []
    cards, reading, exams = load(root / "data/cards", errors), load(root / "data/reading", errors), load(root / "data/exams", errors)
    top = load(root / "data", errors)
    planned, viz, layers = top.get("planned", []), root / "js/viz", top.get("layers", [])
    source_ids = {s.get("id") for s in top.get("sources", []) if isinstance(s, dict)}
    for stem, card in cards.items():
        errors += [f"cards/{stem}.json: {e}" for e in check_card(card, stem, viz, source_ids)]
    for stem, r in reading.items():
        errors += [f"reading/{stem}.json: {e}" for e in check_reading(r, stem, viz)]
    for stem, x in exams.items():
        errors += [f"exams/{stem}.json: {e}" for e in check_exam(x, stem)]
    errors += [f"layers.json: {e}" for e in check_layers(layers)]
    errors += [f"sources.json: {e}" for e in check_sources(top.get("sources"))]
    errors += [f"planned.json: {e}" for e in each(planned, {"id": is_text, "layer": is_int, "module": is_text, "order": is_int,
                                                             "title": is_bi, "prereqs": is_texts}, "ô chờ")]
    if not errors:
        known = {m["id"] for l in layers for m in l["modules"]}
        errors += [f"cards/{k}.json: module {c['module']} không có trong layers.json" for k, c in cards.items() if c["module"] not in known]
        graph = {**{p["id"]: p["prereqs"] for p in planned}, **{k: c["prereqs"] for k, c in cards.items()}}
        if len({p["id"] for p in planned}) != len(planned):
            errors.append("planned.json có id trùng")
        if c := find_cycle(graph):
            errors.append("prereqs tạo thành vòng: " + " → ".join(c))
        warnings += [f"{k}: prereq {p} chưa có thẻ" for k, ps in graph.items() for p in ps if p not in cards]
        warnings += [f"exams/{stem}.json: thẻ {c} chưa có" for stem, x in exams.items() for q in x["questions"] for c in q["cards"] if c not in cards]
        warnings += [f"reading/{stem}.json: card_id {k['card_id']} chưa có thẻ" for stem, r in reading.items()
                     for s in r["sections"] for k in s["key_results"] if k["card_id"] and k["card_id"] not in cards]
    return {"cards": cards, "reading": reading, "exams": exams, "planned": planned, "layers": layers, "errors": errors, "warnings": warnings}


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")                     # console Windows mặc định là cp1252
    result = validate()
    for w in result["warnings"]:
        print("! cảnh báo:", w)
    for e in result["errors"]:
        print("✗", e)
    print(f"{len(result['cards'])} thẻ, {len(result['reading'])} file đọc kèm, {len(result['exams'])} đề thi, {len(result['errors'])} lỗi, {len(result['warnings'])} cảnh báo")
    sys.exit(bool(result["errors"]))
