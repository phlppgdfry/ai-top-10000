#!/usr/bin/env python3
"""Vergelijk modellen op je eigen taken.

python3 scripts/score.py resultaten.csv

CSV met kolommen: model,taak,poging,goed,kosten
goed is 1 of 0. kosten is in euro en mag leeg zijn.
"""
import csv
import importlib.util
import pathlib
import sys
from collections import defaultdict

pad = pathlib.Path(__file__).parent.parent / "oplossingen" / "02_wilson.py"
spec = importlib.util.spec_from_file_location("wilson", pad)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


def lees(bestand):
    data = defaultdict(lambda: defaultdict(list))
    kosten = defaultdict(list)
    with open(bestand, newline="", encoding="utf-8") as f:
        for nr, rij in enumerate(csv.DictReader(f), 2):
            if rij["goed"] not in ("0", "1"):
                raise SystemExit(f"Regel {nr}: goed moet 0 of 1 zijn, niet {rij['goed']!r}")
            data[rij["model"]][rij["taak"]].append(int(rij["goed"]))
            if rij.get("kosten"):
                kosten[rij["model"]].append(float(rij["kosten"]))
    return data, kosten


def rapport(data, kosten):
    """Een taak telt als goed als alle pogingen slagen. Zo is één taak één waarneming."""
    regels = ["| Model | Elke keer goed | Interval (95%) | Pogingen goed | Kosten per succes |", "|---|---|---|---|---|"]
    for model, taken in sorted(data.items()):
        vast = sum(all(p) for p in taken.values())
        pogingen = [x for p in taken.values() for x in p]
        laag, hoog = module.wilson(vast, len(taken))
        k = kosten.get(model, [])
        per = f"€{sum(k) / sum(pogingen):.3f}" if len(k) == len(pogingen) and sum(pogingen) else "onbekend"
        regels.append(f"| {model} | {vast}/{len(taken)} | {laag:.0%} tot {hoog:.0%} | {sum(pogingen)}/{len(pogingen)} | {per} |")
    namen = sorted(data)
    if len(namen) == 2:
        a, b = namen
        samen = set(data[a]) & set(data[b])
        wint = sum(all(data[a][t]) and not all(data[b][t]) for t in samen)
        verliest = sum(all(data[b][t]) and not all(data[a][t]) for t in samen)
        regels += ["", f"Op {len(samen)} gedeelde taken lukt alleen {a} er {wint}, en alleen {b} er {verliest}."]
        if set(data[a]) != set(data[b]):
            regels.append("Let op: de modellen deden niet dezelfde taken. Vergelijk de totalen niet.")
    return "\n".join(regels)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    print(rapport(*lees(sys.argv[1])))
