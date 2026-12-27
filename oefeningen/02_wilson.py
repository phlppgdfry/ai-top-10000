"""Betrouwbaarheidsinterval (les 8)

Vul de functies in. Controleer met: python3 oefen.py 02
"""


import math


def wilson(goed, totaal, z=1.96):
    """Geef (laag, hoog) van het Wilson-interval, als getallen tussen 0 en 1.
    p = goed / totaal
    midden = (p + z²/2n) / (1 + z²/n)
    marge  = z * wortel(p(1-p)/n + z²/4n²) / (1 + z²/n)
    totaal = 0 geeft (0.0, 1.0): je weet dan nog niets.
    """
    raise NotImplementedError("Jouw beurt")


def kans_op_rij(p, k):
    """Kans dat k losse pogingen allemaal slagen."""
    raise NotImplementedError("Jouw beurt")
