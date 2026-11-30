"""Section 3.3: how much does the risk index ranking depend on the assumed decay length L?

Uses dumpwatch-web's own data (20 municipal dump sites, WorldPop 2026 grid) and the same
formula as the app: R = S * exp(-d / L), S = 0.5 + 0.5 * min(tons, 90) / 90, the strongest
single site counts (no summing). For each L it ranks the 20 sites by people-weighted risk
(sum over populated cells of people * R from that site) and reports the Spearman rank
correlation and top-5 overlap against L = 500 m, plus people in each risk level.
usage: python sensitivity.py
"""
import json
import math
import os

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "..", "dumpwatch-web", "public", "data")
sites = json.load(open(os.path.join(DATA, "sites.json"), encoding="utf-8"))
meta = json.load(open(os.path.join(DATA, "grid.json")))
pop = np.frombuffer(open(os.path.join(DATA, "pop.bin"), "rb").read(), dtype="<u2").astype(float) / 10

rows, cols = meta["rows"], meta["cols"]
idx = np.nonzero(pop)[0]
lat = meta["north"] - (idx // cols + 0.5) * meta["dy"]
lon = meta["west"] + (idx % cols + 0.5) * meta["dx"]
people = pop[idx]

def dist_m(la, lo, s):
    x = (lo - s["lon"]) * 111320 * math.cos(math.radians(s["lat"]))
    y = (la - s["lat"]) * 110570
    return np.hypot(x, y)

D = np.vstack([dist_m(lat, lon, s) for s in sites])          # sites x cells
S = np.array([0.5 + 0.5 * min(max(s["tons"], 0), 90) / 90 for s in sites])

def ranks(v):
    order = np.argsort(-v)
    r = np.empty(len(v))
    r[order] = np.arange(1, len(v) + 1)
    return r

def spearman(a, b):
    ra, rb = ranks(a), ranks(b)
    return float(np.corrcoef(ra, rb)[0, 1])

LS = [200, 350, 500, 750, 1000, 1500]
res = {}
for L in LS:
    R = S[:, None] * np.exp(-D / L)
    best = R.max(axis=0)
    site_score = (R * people[None, :]).sum(axis=1)
    levels = {"high": people[best >= 0.5].sum(), "mid": people[(best >= 0.25) & (best < 0.5)].sum(),
              "low": people[(best >= 0.1) & (best < 0.25)].sum()}
    res[L] = (site_score, levels)

base = res[500][0]
top5 = set(np.argsort(-base)[:5])
print("L(m)  spearman_vs_500  top5_overlap  people_high  people_mid  people_low")
for L in LS:
    sc, lv = res[L]
    ov = len(top5 & set(np.argsort(-sc)[:5]))
    print(f"{L:5d}  {spearman(base, sc):15.3f}  {ov:12d}  {lv['high']:11.0f}  {lv['mid']:10.0f}  {lv['low']:10.0f}")
print("top5 at L=500:", [sites[i]["name"] for i in np.argsort(-base)[:5]])
