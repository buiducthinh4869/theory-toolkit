#!/usr/bin/env python3
"""Kiểm tra data/cards/, data/reading/ và data/sources.json. Chạy: python3 scripts/validate_cards.py
Lỗi thì thoát với mã 1. Prereq hoặc card_id trỏ tới thẻ chưa có chỉ là cảnh báo. Chỉ dùng thư viện chuẩn."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ID = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*")
STR, LIST = "chuỗi khác rỗng", "danh sách"
REQUIRED = {"id": STR, "tier": "số 1–8", "title": STR, "intuition": STR, "statement": STR, "source": STR,
            "conditions": LIST, "proof_sketch": STR, "econ_use": LIST, "pitfalls": LIST, "prereqs": LIST, "exercises": LIST}
OPTIONAL = {"hook", "viz"}
ITEMS = {"conditions": ({"cond", "role", "counterexample", "weaker"}, {"viz_key"}),
         "econ_use": ({"ref", "where"}, set()),
         "exercises": ({"level", "prompt", "hints", "solution"}, set())}


def is_text(v):
    return isinstance(v, str) and bool(v.strip())


def texts(v):
    if isinstance(v, str):
        yield v
    elif isinstance(v, (list, dict)):
        for x in (v.values() if isinstance(v, dict) else v):
            yield from texts(x)


def check_card(card, stem, viz_dir):
    """Trả về danh sách lỗi của một thẻ."""
    if not isinstance(card, dict):
        return ["thẻ phải là một object JSON"]
    err = [f"thiếu trường {k}" for k in REQUIRED if k not in card]
    err += [f"trường lạ: {k}" for k in card if k not in REQUIRED and k not in OPTIONAL]
    for k, kind in REQUIRED.items():
        if k in card and ((kind == STR and not is_text(card[k])) or (kind == LIST and not isinstance(card[k], list))):
            err.append(f"{k} phải là {kind}")
    if err:
        return err

    if not ID.fullmatch(card["id"]) or card["id"] != stem:
        err.append(f"id “{card['id']}” phải trùng tên file “{stem}”, chỉ gồm a-z, 0-9 và gạch nối")
    if type(card["tier"]) is not int or not 1 <= card["tier"] <= 8:
        err.append("tier phải là số nguyên từ 1 đến 8")
    for field, (need, extra) in ITEMS.items():
        for i, item in enumerate(card[field], 1):
            if not isinstance(item, dict):
                err.append(f"{field} mục {i} phải là object")
                continue
            err += [f"{field} mục {i} thiếu {k}" for k in sorted(need - item.keys())]
            err += [f"{field} mục {i} có trường lạ {k}" for k in sorted(item.keys() - need - extra)]
            err += [f"{field} mục {i}: {k} phải là {STR}" for k in sorted((need | extra) - {"level", "hints", "weaker", "solution"})
                    if k in item and not is_text(item[k])]
            if field == "exercises" and not (isinstance(item.get("hints"), list) and len(item["hints"]) == 3
                                             and all(map(is_text, item["hints"]))):
                err.append(f"exercises mục {i} cần đúng 3 gợi ý")
    err += [f"pitfalls mục {i} phải là {STR}" for i, p in enumerate(card["pitfalls"], 1) if not is_text(p)]
    for p in card["prereqs"]:
        if p == card["id"]:
            err.append("thẻ không thể là prereq của chính nó")
    if "viz" in card and not (viz_dir / f"{card['viz']}.js").is_file():
        err.append(f"không thấy js/viz/{card['viz']}.js")
    for s in texts(card):
        if s.count("$") % 2:
            err.append(f"dấu $ không khép kín: {s[:60]}…")
    return err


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


def is_list(v):
    return isinstance(v, list)


def is_str(v):
    return isinstance(v, str)


def is_texts(v):
    return isinstance(v, list) and all(map(is_text, v))


def is_tiers(v):
    return isinstance(v, list) and bool(v) and all(type(t) is int and 1 <= t <= 8 for t in v)


def is_url(v):
    return v == "" or (isinstance(v, str) and v.startswith("https://"))


def each(items, spec, where):
    return [e for i, x in enumerate(items, 1) for e in fields(x, spec, f"{where} mục {i}")]


def check_reading(r, stem, viz_dir):
    err = fields(r, {"ch": lambda v: type(v) is int, "title": is_text, "tiers": is_tiers, "reading_plan": is_list,
                     "sections": is_list, "extensions": is_list}, "file")
    if err:
        return err
    if stem != f"ch{r['ch']}":
        err.append(f"ch = {r['ch']} không khớp tên file {stem}")
    err += each(r["reading_plan"], {"section": is_text, "mode": lambda v: v in ("kỹ", "lướt", "bỏ qua"), "why": is_text}, "reading_plan")
    err += each(r["extensions"], {"title": is_text, "url": is_url, "why": is_text}, "extensions")
    bad = each(r["sections"], {"section": is_text, "question": is_text, "key_results": is_list, "viz": is_str,
                               "checks": is_texts, "pitfalls": is_texts}, "sections")
    if not bad:
        names = [s["section"] for s in r["sections"]]
        bad += ["sections có mục trùng tên"] if len(set(names)) != len(names) else []
        for s in r["sections"]:
            bad += each(s["key_results"], {"text_latex": is_text, "card_id": is_str}, f"{s['section']}, key_results")
            if s["viz"] and not (viz_dir / f"{s['viz']}.js").is_file():
                bad.append(f"{s['section']}: không thấy js/viz/{s['viz']}.js")
    err += bad
    err += [f"dấu $ không khép kín: {t[:60]}…" for t in texts(r) if t.count("$") % 2]
    return err


def check_sources(sources):
    if not isinstance(sources, list):
        return ["phải là danh sách"]
    err = each(sources, {"id": lambda v: is_str(v) and bool(ID.fullmatch(v)), "title": is_text, "author": is_text,
                         "year": lambda v: v is None or type(v) is int, "url": is_url, "type": is_text, "chapters": is_list}, "nguồn")
    if err:
        return err
    ids = [s["id"] for s in sources]
    if len(set(ids)) != len(ids):
        err.append("có id trùng")
    for s in sources:
        err += each(s["chapters"], {"ch": is_str, "title": is_text, "tiers": is_tiers}, f"{s['id']}, chapters")
    return err


def load(folder, errors):
    out = {}
    for f in sorted(folder.glob("*.json")):
        try:
            out[f.stem] = json.loads(f.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError) as e:
            errors.append(f"{folder.name}/{f.name}: không đọc được JSON, {e}")
    return out


def validate(root=ROOT):
    """Trả về {cards, reading, planned, errors, warnings}."""
    errors, warnings = [], []
    cards, reading = load(root / "data/cards", errors), load(root / "data/reading", errors)
    top = load(root / "data", errors)
    planned, viz = top.get("planned", []), root / "js/viz"
    for stem, card in cards.items():
        errors += [f"cards/{stem}.json: {e}" for e in check_card(card, stem, viz)]
    for stem, r in reading.items():
        errors += [f"reading/{stem}.json: {e}" for e in check_reading(r, stem, viz)]
    errors += [f"sources.json: {e}" for e in check_sources(top.get("sources"))]
    errors += [f"planned.json: {e}" for e in each(planned, {"id": is_text, "tier": lambda v: type(v) is int and 1 <= v <= 8,
                                                             "title": is_text, "prereqs": is_texts}, "ô chờ")]
    if not errors:
        graph = {**{p["id"]: p["prereqs"] for p in planned}, **{k: c["prereqs"] for k, c in cards.items()}}
        if len({p["id"] for p in planned}) != len(planned):
            errors.append("planned.json có id trùng")
        if c := find_cycle(graph):
            errors.append("prereqs tạo thành vòng: " + " → ".join(c))
        warnings += [f"{k}: prereq “{p}” chưa có thẻ" for k, ps in graph.items() for p in ps if p not in cards]
        warnings += [f"reading/{stem}.json: card_id “{k['card_id']}” chưa có thẻ" for stem, r in reading.items()
                     for s in r["sections"] for k in s["key_results"] if k["card_id"] and k["card_id"] not in cards]
    return {"cards": cards, "reading": reading, "planned": planned, "errors": errors, "warnings": warnings}


if __name__ == "__main__":
    result = validate()
    for w in result["warnings"]:
        print("! cảnh báo:", w)
    for e in result["errors"]:
        print("✗", e)
    print(f"{len(result['cards'])} thẻ, {len(result['reading'])} file đọc kèm, {len(result['errors'])} lỗi, {len(result['warnings'])} cảnh báo")
    sys.exit(bool(result["errors"]))
