#!/usr/bin/env python3
"""Kiểm tra mọi thẻ trong data/cards/. Chạy: python3 scripts/validate_cards.py
Thoát với mã 1 nếu có lỗi. Chỉ dùng thư viện chuẩn."""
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


def check_card(card, stem, known_ids, viz_dir):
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
            err += [f"{field} mục {i}: {k} phải là {STR}" for k in sorted((need | extra) - {"level", "hints", "weaker"})
                    if k in item and not is_text(item[k])]
            if field == "exercises" and not (isinstance(item.get("hints"), list) and len(item["hints"]) == 3
                                             and all(map(is_text, item["hints"]))):
                err.append(f"exercises mục {i} cần đúng 3 gợi ý")
    err += [f"pitfalls mục {i} phải là {STR}" for i, p in enumerate(card["pitfalls"], 1) if not is_text(p)]
    for p in card["prereqs"]:
        if p == card["id"]:
            err.append("thẻ không thể là prereq của chính nó")
        elif p not in known_ids:
            err.append(f"prereq “{p}” không có trong data/cards/ hay data/planned.json")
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


def load(root=ROOT):
    cards, errors = {}, []
    for f in sorted((root / "data/cards").glob("*.json")):
        try:
            cards[f.stem] = json.loads(f.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError) as e:
            errors.append(f"{f.name}: không đọc được JSON, {e}")
    planned = json.loads((root / "data/planned.json").read_text(encoding="utf-8"))
    return cards, planned, errors


def validate(root=ROOT):
    cards, planned, errors = load(root)
    plan = {p["id"]: p for p in planned}
    if len(plan) != len(planned):
        errors.append("planned.json có id trùng")
    known = set(cards) | set(plan)
    for stem, card in cards.items():
        errors += [f"{stem}.json: {e}" for e in check_card(card, stem, known, root / "js/viz")]
    if not errors:
        graph = {**{k: v["prereqs"] for k, v in plan.items()}, **{k: v["prereqs"] for k, v in cards.items()}}
        errors += [f"planned.json: prereq “{p}” của “{k}” không tồn tại" for k, v in plan.items() for p in v["prereqs"] if p not in known]
        if c := find_cycle(graph):
            errors.append("prereqs tạo thành vòng: " + " → ".join(c))
    return cards, plan, errors


if __name__ == "__main__":
    cards, _, errors = validate()
    for e in errors:
        print("✗", e)
    print(f"{len(cards)} thẻ, {len(errors)} lỗi")
    sys.exit(bool(errors))
