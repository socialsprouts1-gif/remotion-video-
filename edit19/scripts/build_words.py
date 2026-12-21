"""Kinetic caption layout -> src/data.json.

Each group is a few stacked lines. A token is  word:style  where style is
  s = small bold   b = medium bold   B = big bold   i = italic serif   I = big italic serif
plus an optional colour letter: w white, o orange, c cyan, l lime, y yellow.
Words must follow the spoken order; times come from work/asr_small.json.
Group flags: place = top (above her head, layered BEHIND her) or low (in front, lower third).
"""
import json, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
asr = json.load(open(os.path.join(ROOT, "work", "asr_small.json")))

G = [
 ("top", ["Every:s generation:Bo", "has:s a:s technology:Ic"]),
 ("low", ["that:s changes:b the:s way:s", "the:s world:Bc", "works.:Iy"]),
 ("top", ["Internet:Bo", "changed:s everything,:Iw"]),
 ("low", ["smartphone:Bc", "changed:s everything,:Iy"]),
 ("top", ["now:s AI:Bl", "is:s changing:b", "everything:Iw again.:Io"]),
 ("low", ["Businesses:bw are:s entering:s", "a:s new:s era,:Bo"]),
 ("top", ["but:s technology:Ic", "is:s only:s powerful:Bl"]),
 ("low", ["when:s it:s solves:b", "real:Iy problems.:Bo"]),
 ("top", ["That's:s where:s", "Neuraxine:Bw", "comes:s in.:Ic"]),
 ("low", ["We:s are:s an:s", "AI:Bc automation:Bc", "agency:Io"]),
 ("top", ["helping:s businesses:bw", "through:s intelligent:Il", "automation.:Bo"]),
 ("low", ["Our:s vision:Ic", "is:s simple.:Bo"]),
 ("top", ["Help:s businesses:s", "spend:s less:Il time:Bc"]),
 ("low", ["on:s repetitive:Iy", "tasks:Bo"]),
 ("top", ["and:s more:Il time:s on:s", "innovation:Bc"]),
 ("low", ["customers:Iy and:s", "growth.:Bl"]),
 ("top", ["The:s future:Bc", "isn't:s waiting:Iy", "for:s anyone,:b"]),
 ("low", ["it's:s being:s", "built:Bo", "right:s now.:Ic"]),
 ("top", ["And:s your:s business:Bw", "deserves:Il", "to:s be:s a:s part:b of:s it.:s"]),
 ("low", ["So:s book:s your:s", "demo:Bc call:Bc", "today.:Iy"]),
 ("end", ["Neuraxine,:Bw", "automate,:Ic connect:Ic", "and:s grow.:Bl"]),
]

norm = lambda t: re.sub(r"[^a-z0-9']", "", t.lower())
i = 0
groups = []
for place, lines in G:
    out_lines = []
    for line in lines:
        toks = []
        for tok in line.split():
            word, st = tok.rsplit(":", 1)
            a = asr[i]
            assert norm(a["w"]) == norm(word), (i, a["w"], word)
            size = st[0]
            color = st[1] if len(st) > 1 else "w"
            toks.append({"t": word, "s": round(a["s"], 3), "e": round(a["e"], 3), "size": size, "color": color})
            i += 1
        out_lines.append(toks)
    if place == "low":  # lower third sits over her orange top: keep warm colours off it
        for l in out_lines:
            for w in l:
                w["color"] = {"o": "c", "y": "l"}.get(w["color"], w["color"])
    groups.append({"place": place, "lines": out_lines})
assert i == len(asr), (i, len(asr))
json.dump({"groups": groups}, open(os.path.join(ROOT, "src", "data.json"), "w"), indent=1)
print(len(groups), "groups,", i, "words")
