"""Splitsen zonder datalek (les 21)

Vul de functies in. Controleer met: python3 oefen.py 08
"""


def splits_per_groep(rijen, groep, testgroepen):
    """rijen is een lijst dicts. Alles van een testgroep gaat naar test, de rest naar training.
    splits_per_groep(rijen, "patient", {"p3"}) -> (training, test)
    """
    raise NotImplementedError("Jouw beurt")


def schaal(training, test):
    """Zet getallen om naar (x - gemiddelde) / spreiding.
    Bereken gemiddelde en spreiding ALLEEN op training (deel door n, niet n-1).
    Spreiding 0? Gebruik dan 1. Geef (training_nieuw, test_nieuw).
    """
    raise NotImplementedError("Jouw beurt")


def precision_recall(echt, voorspeld):
    """Lijsten met True en False. Geef (precision, recall). Deel je door nul, geef dan 0.0."""
    raise NotImplementedError("Jouw beurt")
