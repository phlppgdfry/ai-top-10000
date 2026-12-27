"""Betrouwbaarheidsinterval (les 8): voorbeeldoplossing. Probeer het eerst zelf."""


import math


def wilson(goed, totaal, z=1.96):
    """Geef (laag, hoog) van het Wilson-interval, als getallen tussen 0 en 1.
    p = goed / totaal
    midden = (p + z²/2n) / (1 + z²/n)
    marge  = z * wortel(p(1-p)/n + z²/4n²) / (1 + z²/n)
    totaal = 0 geeft (0.0, 1.0): je weet dan nog niets.
    """
    if totaal == 0:
        return (0.0, 1.0)
    p, n = goed / totaal, totaal
    deler = 1 + z * z / n
    midden = (p + z * z / (2 * n)) / deler
    marge = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / deler
    return (max(0.0, midden - marge), min(1.0, midden + marge))


def kans_op_rij(p, k):
    """Kans dat k losse pogingen allemaal slagen."""
    return p ** k
