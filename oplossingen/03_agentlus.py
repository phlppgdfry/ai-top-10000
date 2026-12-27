"""Een veilige agentlus (les 10): voorbeeldoplossing. Probeer het eerst zelf."""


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
    berichten = [{"rol": "gebruiker", "tekst": vraag}]
    for _ in range(max_stappen):
        stap = model(berichten)
        if "antwoord" in stap:
            return stap["antwoord"]
        naam = stap["tool"]
        if naam not in tools:
            tekst = f"FOUT: tool {naam} bestaat niet. Kies uit: {', '.join(sorted(tools))}"
        else:
            try:
                tekst = str(tools[naam](**stap.get("invoer", {})))
            except Exception as fout:
                tekst = f"FOUT: {fout}"
        berichten.append({"rol": "tool", "naam": naam, "tekst": tekst})
    return "GESTOPT: limiet bereikt"
