"""Zoekmachine en recall (les 15)

Vul de functies in. Controleer met: python3 oefen.py 04
"""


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
    raise NotImplementedError("Jouw beurt")


def recall_bij_k(vragen, documenten, k=3):
    """vragen is een lijst (vraag, juiste_documentnaam). Geef het deel waarbij het juiste in de top k zit."""
    raise NotImplementedError("Jouw beurt")
