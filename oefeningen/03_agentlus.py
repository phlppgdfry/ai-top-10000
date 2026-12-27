"""Een veilige agentlus (les 10)

Vul de functies in. Controleer met: python3 oefen.py 03
"""


def draai(model, tools, vraag, max_stappen=5):
    """Laat een model tools gebruiken tot het klaar is.

    model(berichten) geeft een van deze twee terug:
        {"antwoord": "tekst"}
        {"tool": "naam", "invoer": {...}}
    tools is een dict: naam -> functie. Roep aan met functie(**invoer).
    berichten start als [{"rol": "gebruiker", "tekst": vraag}].

    Voeg na elke toolaanroep dit toe aan berichten:
        {"rol": "tool", "naam": naam, "tekst": str(resultaat)}
    Onbekende tool: tekst begint met "FOUT:" en de lus gaat door.
    Een tool die een Exception geeft: ook "FOUT: ..." en doorgaan.
    Geen antwoord na max_stappen modelaanroepen: geef "GESTOPT: limiet bereikt".
    """
    raise NotImplementedError("Jouw beurt")
