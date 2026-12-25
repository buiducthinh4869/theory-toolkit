"""Viết đề thi bằng văn bản thường (exams-src/<id>.txt), rồi chuyển sang data/exams/<id>.json.
Chạy: python scripts/exam_from_text.py exams-src/*.txt   (rồi python scripts/build_index.py)
Mỗi khối mở bằng '@@ tên tham số'. Trong khối, dòng '===' ngăn tiếng Việt và tiếng Anh.
id X | field | order | minutes     field: math, micro, macro, metrics
title ; intro
q VI | EN        thân khối là đề dẫn của câu
cards a b c      các thẻ liên quan của câu
part POINTS      thân khối là câu hỏi của ý ; hint (có thể bỏ) ; sol
Tổng điểm của một đề là 100."""
import json
import sys
from pathlib import Path

from card_from_text import ROOT, args, bi, pair


def build(path):
    import re
    x = {"questions": []}
    for block in re.split(r"^@@ ", open(path, encoding="utf-8").read(), flags=re.M)[1:]:
        head, _, body = block.partition("\n")
        name, _, a = head.strip().partition(" ")
        body = body.strip()
        qs = x["questions"]
        if name == "id":
            i, field, order, minutes = args(a)
            x = {"id": i, "field": field, "order": int(order), "minutes": int(minutes), "title": None, "intro": None, "questions": qs}
        elif name in ("title", "intro"):
            x[name] = bi(body)
        elif name == "q":
            qs.append({"title": pair(args(a)), "stem": bi(body), "cards": [], "parts": []})
        elif name == "cards":
            qs[-1]["cards"] = a.split()
        elif name == "part":
            qs[-1]["parts"].append({"points": int(a), "prompt": bi(body), "hint": None, "solution": None})
        elif name in ("hint", "sol"):
            qs[-1]["parts"][-1]["hint" if name == "hint" else "solution"] = bi(body)
        else:
            raise SystemExit(f"{path}: không hiểu khối {name}")
    out = Path(ROOT) / "data/exams" / f"{x['id']}.json"
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(x, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    return x


if __name__ == "__main__":
    for p in sys.argv[1:]:
        e = build(p)
        print(f"{e['id']}: {len(e['questions'])} câu, {sum(len(q['parts']) for q in e['questions'])} ý, {sum(p['points'] for q in e['questions'] for p in q['parts'])} điểm")
