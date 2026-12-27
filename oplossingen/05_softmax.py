"""Softmax en verlies (les 18): voorbeeldoplossing. Probeer het eerst zelf."""


import math


def softmax(scores, temperatuur=1.0):
    """Maak van scores kansen die samen 1 zijn. Deel eerst door temperatuur.
    Tip: trek eerst de hoogste score af, dan wordt e^x nooit te groot.
    """
    s = [x / temperatuur for x in scores]
    top = max(s)
    e = [math.exp(x - top) for x in s]
    return [x / sum(e) for x in e]


def verlies(scores, juist):
    """Cross-entropy: -ln(kans van het token op plaats juist)."""
    return -math.log(softmax(scores)[juist])
