"""Viết thẻ bằng văn bản thường, rồi chuyển sang data/cards/<id>.json (schema v2). Tránh lỗi escape khi viết LaTeX trong JSON.
Chạy: python scripts/card_from_text.py cards-src/*.txt   (rồi python scripts/build_index.py)
Định dạng:
Blocks start with '@@ name args'. Inside a block a line '===' separates Vietnamese from English (absent: same text for both).
id X | viz Y [| layer module order] ; title ; hook ; intuition ; def VI | EN ; statement
cond key|- | VI | EN  then role, counter, weaker ; sketch
step 1,2  body: claim, line '--', argument (per language) ; use VIref | ENref ; pit
ex LEVEL then hint, sol ; note SYMBOL ; cased EXAM | exercise|- | VI | EN ; src id | result | pdf | printed | section | status
Sources of the card come from data/layer1_map.json (checked pages); 'src' adds more; 'nomap' skips the map."""
import json
import re
import sys
from pathlib import Path

ROOT = str(Path(__file__).resolve().parent.parent) + "/"
MAP = {c["id"]: c for c in json.load(open(ROOT + "data/layer1_map.json", encoding="utf-8"))["cards"]}


def bi(text):
    parts = re.split(r"^===\s*$", text, flags=re.M)
    assert len(parts) <= 2, text[:80]
    a = [p.strip() for p in parts]
    return {"vi": a[0], "en": a[-1]}


def args(s):
    return [x.strip() for x in s.split(" | ")]


def pair(a):
    return {"vi": a[0], "en": a[-1]}


def build(path):
    raw = open(path, encoding="utf-8").read()
    c = {k: None for k in "id layer module order title hook intuition definitions statement conditions proof_sketch proof econ_use pitfalls prereqs exercises sources cased notation viz".split()}
    for k in "definitions conditions proof econ_use pitfalls exercises sources cased notation".split():
        c[k] = []
    use_map = True
    for block in re.split(r"^@@ ", raw, flags=re.M)[1:]:
        head, _, body = block.partition("\n")
        name, _, a = head.strip().partition(" ")
        body = body.strip()
        try:
            if name == "id":
                a = args(a)
                c["id"], c["viz"] = a[0], a[1]
                m = MAP.get(a[0])
                if len(a) > 2:
                    c["layer"], c["module"], c["order"], c["prereqs"] = int(a[2]), a[3], int(a[4]), a[5].split() if len(a) > 5 else []
                else:
                    c["layer"], c["module"], c["order"], c["prereqs"] = 1, m["module"], m["order"], m["prereqs"]
            elif name == "nomap":
                use_map = False
            elif name in ("title", "hook", "intuition", "statement"):
                c[name] = bi(body)
            elif name == "sketch":
                c["proof_sketch"] = bi(body)
            elif name == "def":
                c["definitions"].append({"term": pair(args(a)), "text": bi(body)})
            elif name == "cond":
                k, *t = args(a)
                c["conditions"].append({"viz_key": None if k == "-" else k, "cond": pair(t), "role": None, "counterexample": None, "weaker": None})
            elif name in ("role", "counter", "weaker"):
                c["conditions"][-1]["counterexample" if name == "counter" else name] = bi(body)
            elif name == "step":
                b = bi(body)
                s = {l: [x.strip() for x in re.split(r"^--\s*$", b[l], flags=re.M)] for l in b}
                assert all(len(v) == 2 for v in s.values()), body[:80]
                c["proof"].append({"claim": {l: s[l][0] for l in s}, "argument": {l: s[l][1] for l in s}, "uses": [int(x) for x in a.split(",") if x.strip()]})
            elif name == "use":
                c["econ_use"].append({"ref": pair(args(a)), "where": bi(body)})
            elif name == "pit":
                c["pitfalls"].append(bi(body))
            elif name == "ex":
                c["exercises"].append({"level": int(a), "prompt": bi(body), "hints": [], "solution": None})
            elif name == "hint":
                c["exercises"][-1]["hints"].append(bi(body))
            elif name == "sol":
                c["exercises"][-1]["solution"] = bi(body)
            elif name == "note":
                c["notation"].append({"symbol": a, "meaning": bi(body)})
            elif name == "cased":
                e, n, *t = args(a)
                c["cased"].append({"exam": e, "topic": pair(t), "exercise": None if n == "-" else int(n)})
            elif name == "src":
                i, res, pdf, pr, sec, st = args(a)
                num = lambda x: None if x == "-" else int(x)
                c["sources"].append({"source_id": i, "ch": "", "section": "" if sec == "-" else sec, "result": "" if res == "-" else res, "pdf_page": num(pdf), "printed_page": num(pr), "status": st})
            else:
                raise ValueError("unknown block " + name)
        except Exception as e:
            sys.exit(f"{path}: @@ {head}: {type(e).__name__} {e}")
    if use_map and c["id"] in MAP:
        c["sources"] = [{"source_id": s["source_id"], "ch": "", "section": s["section"], "result": "" if s["result"] == s["section"] else s["result"], "pdf_page": s["pdf_page"],
                         "printed_page": s["printed_page"], "status": s["status"]} for s in MAP[c["id"]]["sources"]] + c["sources"]
    json.dump(c, open(ROOT + f"data/cards/{c['id']}.json", "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)
    print(c["id"], len(c["conditions"]), "conditions", len(c["proof"]), "steps", len(c["exercises"]), "exercises", len(c["sources"]), "sources")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    for f in sys.argv[1:]:
        build(f)
