"""Softmax en verlies (les 18)

Vul de functies in. Controleer met: python3 oefen.py 05
"""


import math


def softmax(scores, temperatuur=1.0):
    """Maak van scores kansen die samen 1 zijn. Deel eerst door temperatuur.
    Tip: trek eerst de hoogste score af, dan wordt e^x nooit te groot.
    """
    raise NotImplementedError("Jouw beurt")


def verlies(scores, juist):
    """Cross-entropy: -ln(kans van het token op plaats juist)."""
    raise NotImplementedError("Jouw beurt")
