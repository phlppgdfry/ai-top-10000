"""Tokens tellen en samenvoegen (les 1): voorbeeldoplossing. Probeer het eerst zelf."""


def vaakste_paar(tokens):
    """Geef het paar buren dat het vaakst voorkomt, als tuple.
    Bij gelijke stand wint het paar dat eerst voorkomt. Minder dan 2 tokens: None.
    vaakste_paar(list("banaan")) -> ("a", "n")   # an komt 2 keer voor
    """
    tel = {}
    for paar in zip(tokens, tokens[1:]):
        tel[paar] = tel.get(paar, 0) + 1
    return max(tel, key=tel.get) if tel else None


def voeg_samen(tokens, paar):
    """Vervang van links naar rechts elk voorkomen van paar door één token.
    voeg_samen(list("banaan"), ("a", "n")) -> ["b", "an", "a", "an"]
    """
    uit, i = [], 0
    while i < len(tokens):
        if tuple(tokens[i:i + 2]) == tuple(paar):
            uit.append(tokens[i] + tokens[i + 1])
            i += 2
        else:
            uit.append(tokens[i])
            i += 1
    return uit
