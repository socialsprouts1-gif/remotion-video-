#!/usr/bin/env python3
"""Faster cut: scale the Hindi timeline and event offsets by SPEED (no VO in this cut).
  python3 scripts/make_timeline.py   (reads ../neurachat-sales-hi/src/timeline.json + events.json)"""
import json, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "..", "neurachat-sales-hi", "src")
SPEED = 0.78
tl = json.load(open(f"{SRC}/timeline.json")); ev = json.load(open(f"{SRC}/events.json"))
t = 0.0
for s in tl["scenes"]:
    d = s["dur"] * SPEED
    if s["id"] == "end": d = max(d, 4.6)
    off = t - s["start"] * SPEED
    s["start"] = round(t, 3); s["dur"] = round(d, 3)
    s["line"]["at"] = round(s["line"]["at"] * SPEED + off, 3); s["line"]["dur"] = round(s["line"]["dur"] * SPEED, 3)
    for w in s["line"]["words"]: w["t0"] = round(w["t0"] * SPEED + off, 3)
    t += d
tl["total"] = round(t + 0.4, 3)
for k, v in ev.items(): v[1] = round(v[1] * SPEED, 3)
json.dump(tl, open(f"{ROOT}/src/timeline.json", "w"), indent=1)
json.dump(ev, open(f"{ROOT}/src/events.json", "w"), indent=1)
print("total", tl["total"]); [print(s["id"], s["start"], s["dur"]) for s in tl["scenes"]]
