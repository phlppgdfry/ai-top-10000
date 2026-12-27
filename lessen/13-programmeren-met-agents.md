---
titel: Programmeren met een agent
fase: 4
vaardigheid: Bouwen
doel: Je stelt een project zo in dat de agent zijn eigen werk kan controleren.
---

# Programmeren met een agent

## Waarom dit telt
Het verschil tussen snel iets hebben en iets goeds hebben zit in de omgeving. Een agent met tests en duidelijke regels vindt veel eigen fouten voor jij ze ziet.

## De kern
**Geef een controle die ja of nee zegt.** Tests, een build, een linter of een schermafbeelding. Vraag om het bewijs, niet om "het werkt".

**Houd `CLAUDE.md` kort.** Zet er alleen in wat de agent niet uit de code kan halen:
- commando's om te testen en te starten
- afspraken die afwijken van normaal
- valkuilen die al eens misgingen

**Weet wat hard is en wat zacht is:**

| Zacht: model kan het missen | Hard: systeem dwingt het af |
|---|---|
| Regel in `CLAUDE.md` | Hook |
| Vraag in je opdracht | Geweigerd recht |
| "Test alsjeblieft" | Controle in CI |

Mag iets **nooit** gebeuren? Maak het hard.

**Werkritme voor grotere taken:**
1. **Verkennen:** laat relevante code lezen en uitleggen.
2. **Plan:** kies een aanpak en lees het plan zelf.
3. **Bouwen:** in kleine, werkende stappen.
4. **Bewijzen:** tests, plus zelf gebruiken.
5. **Vastleggen:** kleine commit met de reden.

Voor een klein, duidelijk klusje sla je het plan over.

**Verse ogen:** laat een nieuw gesprek de wijziging nakijken. Meerdere sessies tegelijk kan ook, maar geef elke sessie een eigen werkmap (*git worktree*).

## Voorbeeld
**Zwak:** "Fix de login."

**Sterk:** "Inloggen faalt na een verlopen sessie. Schrijf eerst een test die dit laat zien. Los daarna de oorzaak op en toon de testuitvoer voor en na."

## Zelf doen
1. Kies één bestaand project.
2. Schrap elke regel uit `CLAUDE.md` die de agent zelf kan vinden.
3. Maak één commando dat alles controleert.
4. Maak één harde grens, bijvoorbeeld een geweigerd commando.
5. Laat een kleine bug oplossen, met eerst een falende test.

## Klaar als
Je kunt de testuitvoer van voor en na de oplossing tonen.

## Verder lezen
- [Best practices voor Claude Code](https://code.claude.com/docs/en/best-practices)
