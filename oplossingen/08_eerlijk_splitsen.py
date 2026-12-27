"""Splitsen zonder datalek (les 21): voorbeeldoplossing. Probeer het eerst zelf."""


def splits_per_groep(rijen, groep, testgroepen):
    """rijen is een lijst dicts. Alles van een testgroep gaat naar test, de rest naar training.
    splits_per_groep(rijen, "patient", {"p3"}) -> (training, test)
    """
    training = [r for r in rijen if r[groep] not in testgroepen]
    test = [r for r in rijen if r[groep] in testgroepen]
    return training, test


def schaal(training, test):
    """Zet getallen om naar (x - gemiddelde) / spreiding.
    Bereken gemiddelde en spreiding ALLEEN op training (deel door n, niet n-1).
    Spreiding 0? Gebruik dan 1. Geef (training_nieuw, test_nieuw).
    """
    gem = sum(training) / len(training)
    spreiding = (sum((x - gem) ** 2 for x in training) / len(training)) ** 0.5 or 1
    return [(x - gem) / spreiding for x in training], [(x - gem) / spreiding for x in test]


def precision_recall(echt, voorspeld):
    """Lijsten met True en False. Geef (precision, recall). Deel je door nul, geef dan 0.0."""
    raak = sum(e and v for e, v in zip(echt, voorspeld))
    gemeld, bestaand = sum(voorspeld), sum(echt)
    return (raak / gemeld if gemeld else 0.0, raak / bestaand if bestaand else 0.0)
