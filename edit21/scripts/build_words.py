"""IMG_4082 (digital-marketing → AI story). Kinetic caption layout -> src/data.json.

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
 ("top", ["Once:s upon:s a:s time,:Io", "when:s digital:Bc", "marketing:Iy started,:s"]),
 ("low", ["many:s businesses:b", "ignored:Bo it:s", "in:s the:s beginning.:Iy"]),
 ("top", ["They:s thought:s it:s was:s", "just:s a:s trend.:Bl"]),
 ("low", ["But:s the:s businesses:b", "who:s adopted:Ic it:s in:s time,:b"]),
 ("top", ["they:s grew:Il up:s to:s", "10x:Bc to:s 100x.:Bo"]),
 ("low", ["And:s those:s who:s stayed:s", "behind:Bo"]),
 ("top", ["struggle:Iy to:s compete:b", "with:s competitors.:Bo"]),
 ("low", ["Today,:Ic", "history:Bw", "is:s repeated.:Iy"]),
 ("top", ["But:s the:s revolution:Io", "is:s about:s", "AI:Bc automation.:Bc"]),
 ("low", ["Whether:s you:s want:s to:s", "find:s customers:Bl"]),
 ("top", ["or:s interact:Ic", "with:s them,:b"]),
 ("low", ["or:s have:s a:s", "repetitive:Iy task:Bo", "of:s your:s business,:b"]),
 ("top", ["AI:Bc automation:Bc", "is:s changing:Il", "the:s way:s of:s running:s business.:b"]),
 ("low", ["But:s don't:b miss:Bo", "this:s opportunity.:Il"]),
 ("top", ["So:s book:s your:s", "demo:Bc call:Bc", "today.:Iy"]),
 ("end", ["Neuraxine,:Bw", "automate:Ic your:s business:b", "and:s stay:s ahead.:Bl"]),
]

# Whisper sometimes stamps a run of words with one start time: spread such runs
# evenly up to the next distinct start so words still pop one by one.
j = 0
while j < len(asr):
    k = j
    while k + 1 < len(asr) and abs(asr[k + 1]["s"] - asr[j]["s"]) < 1e-6:
        k += 1
    if k > j:
        nxt = asr[k + 1]["s"] if k + 1 < len(asr) else asr[k]["e"]
        step = min(0.22, max(0.06, (nxt - asr[j]["s"]) / (k - j + 1)))
        for n in range(j, k + 1):
            asr[n]["s"] = asr[j]["s"] + (n - j) * step
    j = k + 1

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
