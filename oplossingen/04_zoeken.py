"""Zoekmachine en recall (les 15): voorbeeldoplossing. Probeer het eerst zelf."""


import math
import re


def woorden(tekst):
    """Kleine letters, alleen woorden en cijfers. (Deze krijg je cadeau.)"""
    return re.findall(r"\w+", tekst.lower())


def zoek(vraag, documenten, k=3):
    """Geef de namen van de k beste documenten, beste eerst.

    documenten is een dict: naam -> tekst.
    score = som over elk uniek woord w uit de vraag van: aantal(w in document) * idf(w)
    idf(w) = ln(N / df), met N = aantal documenten en df = documenten met w.
    Laat documenten met score 0 weg. Gelijke score: op naam (a eerst).
    """
    inhoud = {naam: woorden(tekst) for naam, tekst in documenten.items()}
    scores = {naam: 0.0 for naam in documenten}
    for w in set(woorden(vraag)):
        df = sum(w in ws for ws in inhoud.values())
        if df:
            idf = math.log(len(documenten) / df)
            for naam, ws in inhoud.items():
                scores[naam] += ws.count(w) * idf
    raak = [naam for naam in scores if scores[naam] > 0]
    return sorted(raak, key=lambda naam: (-scores[naam], naam))[:k]


def recall_bij_k(vragen, documenten, k=3):
    """vragen is een lijst (vraag, juiste_documentnaam). Geef het deel waarbij het juiste in de top k zit."""
    if not vragen:
        return 0.0
    return sum(juist in zoek(v, documenten, k) for v, juist in vragen) / len(vragen)
