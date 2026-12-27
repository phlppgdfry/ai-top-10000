"""Tokens tellen en samenvoegen (les 1)

Vul de functies in. Controleer met: python3 oefen.py 01
"""


def vaakste_paar(tokens):
    """Geef het paar buren dat het vaakst voorkomt, als tuple.
    Bij gelijke stand wint het paar dat eerst voorkomt. Minder dan 2 tokens: None.
    vaakste_paar(list("banaan")) -> ("a", "n")   # an komt 2 keer voor
    """
    raise NotImplementedError("Jouw beurt")


def voeg_samen(tokens, paar):
    """Vervang van links naar rechts elk voorkomen van paar door één token.
    voeg_samen(list("banaan"), ("a", "n")) -> ["b", "an", "a", "an"]
    """
    raise NotImplementedError("Jouw beurt")
