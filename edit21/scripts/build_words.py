"""IMG_4619 (gym owners / WhatsApp enquiries). Kinetic caption layout -> src/data.json.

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
 ("top", ["You:s are:s running:s", "advertisements:Bo", "for:s your:s gym:Bc"]),
 ("low", ["and:s investing:Iy in:s", "marketing.:Bo"]),
 ("top", ["You:s are:s generating:b", "new:Il leads.:Bc"]),
 ("low", ["But:s there:s is:s an:s", "important:Iy question:Bo"]),
 ("top", ["that:s the:s customer:b", "is:s already:Ic messaging:s you:s", "on:s WhatsApp.:Bl"]),
 ("low", ["Are:s you:s able:s to:s", "properly:Ic handle:Bo them?:s"]),
 ("top", ["Because:s it:s is:s important:Iy", "to:s get:s more:b leads.:Bc"]),
 ("low", ["But:s it:s is:s also:s important:Ic", "to:s save:Bo existing:s", "enquiries:b from:s getting:s lost.:Bo"]),
 ("top", ["Imagine:Io someone:s is:s asking:s", "about:s your:s gym:b", "membership:Bc and:s fees.:Bo"]),
 ("low", ["Someone:s is:s comparing:Ic", "the:s membership:b plan:Bo"]),
 ("top", ["and:s taking:s the:s decision:Iy", "to:s join:s a:s gym.:Bc"]),
 ("low", ["But:s your:s team:b", "is:s busy.:Bo"]),
 ("top", ["An:s enquiry:b reply:s", "is:s delayed.|laid.:Bo"]),
 ("low", ["Someone's:s follow-up|follow:b |-up:s", "is:s delayed.|laid.:Bo"]),
 ("top", ["And:s gradually,:Ic", "potential:s members:b"]),
 ("low", ["start:s exploring:Ic", "other:s options.:Bo"]),
 ("top", ["Imagine:Io you:s are:s", "spending:s so:s much:Bc", "on:s advertising.:b"]),
 ("low", ["But:s you:s also:s need:s", "a:s system:Bo", "to:s manage:s those:s enquiries.:Ic"]),
 ("top", ["Automatically:Bc", "respond:s to:s customer:s enquiries.:Iy"]),
 ("low", ["Share:s members':b", "plans:s and:s pricing:Bo", "information.:Ic"]),
 ("top", ["Managing:s incoming:Ic", "enquiries.:Bo"]),
 ("low", ["Set:s up:s automated:Ic", "follow-up|follow:b |-up:s workflow.:Bo"]),
 ("top", ["Keep:s customer:s", "conversation:Bc", "organized.:Iy"]),
 ("low", ["And:s here's:s something:s", "special:Bo", "for:s gym:b owners.:Ic"]),
 ("top", ["Book:s your:s first:s meeting:b", "with:s Neuraxine:Bc", "before:s 31:Bo December.:Bo"]),
 ("low", ["And:s get:s a:s business:s", "professional:Ic website:b", "absolutely:s free.:Bo"]),
 ("top", ["Build:s a:s system:Bc", "that:s takes:s care:Iy", "of:s your:s customer:s conversation.:b"]),
 ("end", ["Neuraxine.:Bw", "Automate,:Ic convert:Ic", "and:s grow.:Bl"]),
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
            shown, _, heard = word.partition("|")  # "shown|heard": caption spelling vs what Whisper wrote
            heard = heard if _ else shown
            a = asr[i]
            assert norm(a["w"]) == norm(heard), (i, a["w"], heard)
            word = shown
            size = st[0]
            color = st[1] if len(st) > 1 else "w"
            toks.append({"t": word, "s": round(a["s"], 3), "e": round(a["e"], 3), "size": size, "color": color})
            i += 1
        out_lines.append(toks)
    # Motion-graphic cards own the lower half, so every caption sits up top on the
    # yellow wall: keep yellow/lime off it.
    if place != "end":
        place = "top"
        for l in out_lines:
            for w in l:
                w["color"] = {"y": "w", "l": "c"}.get(w["color"], w["color"])
    groups.append({"place": place, "lines": out_lines})
assert i == len(asr), (i, len(asr))
json.dump({"groups": groups}, open(os.path.join(ROOT, "src", "data.json"), "w"), indent=1)
print(len(groups), "groups,", i, "words")
