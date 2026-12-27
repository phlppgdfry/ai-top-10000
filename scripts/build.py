#!/usr/bin/env python3
"""Bouwt de site in dist/ en stopt bij fouten in de inhoud."""
import json
import pathlib
import re
import shutil

import markdown

ROOT = pathlib.Path(__file__).parent.parent
DATA = ("fasen", "vindfout", "prompts", "technieken", "eindbazen", "missies", "bronnen", "nummer1")
KOPPEN = ("Waarom dit telt", "De kern", "Voorbeeld", "Zelf doen", "Klaar als", "Verder lezen")


def lees_vragen(tekst):
    """Geef {groepsnummer: [vraag, ...]}. Formaat: # groep, ? vraag, + juist, - fout, ! uitleg."""
    groepen, groep, vraag = {}, None, None
    for nr, regel in enumerate(tekst.splitlines(), 1):
        if not regel.strip():
            continue
        teken, inhoud = regel[0], regel[2:].strip()
        if teken == "#":
            groep = int(re.search(r"\d+", inhoud)[0])
            groepen[groep] = []
        elif teken == "?":
            vraag = {"vraag": inhoud, "opties": [], "goed": None, "uitleg": ""}
            groepen[groep].append(vraag)
        elif teken in "+-":
            if teken == "+":
                if vraag["goed"] is not None:
                    raise ValueError(f"regel {nr}: twee juiste antwoorden")
                vraag["goed"] = len(vraag["opties"])
            vraag["opties"].append(inhoud)
        elif teken == "!":
            vraag["uitleg"] = inhoud
        else:
            raise ValueError(f"regel {nr}: onbekend teken {teken!r}")
    for g, vragen in groepen.items():
        for i, v in enumerate(vragen, 1):
            v["id"] = f"{g}-{i}"
            if len(v["opties"]) != 4 or len(set(v["opties"])) != 4 or v["goed"] is None or not v["uitleg"]:
                raise ValueError(f"vraag {v['id']} is niet compleet")
    return groepen


def lees_les(pad):
    _, kop, body = pad.read_text(encoding="utf-8").split("---\n", 2)
    les = dict(r.split(": ", 1) for r in kop.strip().splitlines())
    les["nr"], les["fase"] = int(pad.name[:2]), int(les["fase"])
    gevonden = tuple(re.findall(r"^## (.+)$", body, re.M))
    if gevonden != KOPPEN:
        raise ValueError(f"{pad.name}: koppen kloppen niet: {gevonden}")
    body = re.sub(r"^# .+\n", "", body.lstrip(), count=1)
    # python-markdown wil een witregel voor een lijst; GitHub niet.
    regels, uit, code = body.splitlines(), [], False
    item = re.compile(r"(- |\d+\. )")
    for r in regels:
        if r.startswith("```"):
            code = not code
        if not code and item.match(r) and uit and uit[-1].strip() and not item.match(uit[-1]):
            uit.append("")
        uit.append(r)
    html = markdown.markdown("\n".join(uit), extensions=["tables", "fenced_code"])
    html = html.replace("<table>", '<div class="tabel" tabindex="0" role="region" aria-label="Tabel"><table>').replace("</table>", "</table></div>")
    les["html"] = html
    return les


def bouw(uitmap):
    vragen = {}
    for naam in ("lessen", "lessen2"):
        vragen |= lees_vragen((ROOT / f"vragen/{naam}.txt").read_text(encoding="utf-8"))
    lessen = [lees_les(p) for p in sorted((ROOT / "lessen").glob("*.md"))]
    for les in lessen:
        les["vragen"] = vragen[les["nr"]]
        for v in les["vragen"]:
            v["id"] = "L" + v["id"]
    instap = lees_vragen((ROOT / "vragen/instaptest.txt").read_text(encoding="utf-8"))
    for fase, lijst in instap.items():
        for v in lijst:
            v["id"], v["fase"] = "I" + v["id"], fase
    data = {n: json.loads((ROOT / f"data/{n}.json").read_text(encoding="utf-8")) for n in DATA}
    woorden = [r.split("|") for r in (ROOT / "data/woorden.txt").read_text(encoding="utf-8").splitlines() if r]
    data["woorden"] = [{"woord": w, "uitleg": u, "les": int(n)} for w, u, n in woorden]
    data |= {"lessen": lessen, "instap": [v for f in sorted(instap) for v in instap[f]]}
    shutil.rmtree(uitmap, ignore_errors=True)
    shutil.copytree(ROOT / "site", uitmap)
    (uitmap / "data.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    shutil.copy(ROOT / "data/radar.json", uitmap / "radar.json")
    leerplan = [{k: les[k] for k in ("nr", "titel", "fase", "doel", "vaardigheid")} for les in lessen]
    (uitmap / "leerplan.json").write_text(json.dumps(leerplan, ensure_ascii=False), encoding="utf-8")
    return data


if __name__ == "__main__":
    d = bouw(ROOT / "dist")
    print(f"{len(d['lessen'])} lessen, {sum(len(x['vragen']) for x in d['lessen'])} lesvragen, {len(d['instap'])} instapvragen")
