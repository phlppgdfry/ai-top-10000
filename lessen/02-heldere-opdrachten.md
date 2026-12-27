---
titel: Heldere opdrachten geven
fase: 1
vaardigheid: Opdrachten geven
doel: Je schrijft een opdracht die een vreemde zonder extra uitleg kan uitvoeren.
---

# Heldere opdrachten geven

## Waarom dit telt
Anthropic vergelijkt Claude met een briljante nieuwe collega die jouw gewoontes niet kent. Wat jij vanzelfsprekend vindt, weet die collega niet.

## De kern
**De collega-test:** geef je opdracht aan iemand zonder voorkennis. Raakt die in de war, dan raakt AI dat ook.

Zes bouwstenen:

1. **Doel:** wat wil je bereiken, en voor wie?
2. **Context en waarom:** leg de reden uit. Een model kan daaruit meer afleiden dan uit een kale regel.
3. **Materiaal:** geef de echte tekst, cijfers of bestanden mee.
4. **Vorm:** lengte, taal, opbouw.
5. **Voorbeelden:** 3 tot 5 goede en gevarieerde voorbeelden sturen vorm en toon heel sterk.
6. **Klaar als:** hoe zie je dat het goed is?

Je hebt ze niet altijd alle zes nodig. Bij een kleine vraag is één duidelijke zin genoeg.

**Zeg wat je wél wilt.** "Schrijf in vloeiende alinea's" werkt beter dan "gebruik geen opsommingen".

**Zet soorten tekst apart** met labels, zodat instructies en materiaal niet door elkaar lopen:

```text
<context>Ik mail een klant die al twee weken wacht.</context>
<voorbeeld>Dag An, je levering vertrekt morgen. ...</voorbeeld>
<opdracht>Schrijf een mail van maximaal 100 woorden.</opdracht>
```

**Vraag om actie als je actie wilt.** "Kun je verbeteringen voorstellen?" levert vaak alleen voorstellen op. "Verbeter deze functie" levert een aangepaste functie op.

## Voorbeeld
**Zwak:** "Gebruik nooit een beletselteken."

**Sterk:** "Je antwoord wordt voorgelezen door een computerstem. Gebruik dus geen beletselteken, want die stem kan dat niet uitspreken."

Dankzij de reden vermijdt het model ook andere tekens die een stem niet goed uitspreekt.

## Zelf doen
1. Neem een opdracht die je vorige week aan AI gaf en die tegenviel.
2. Herschrijf hem **zonder AI** met de bouwstenen.
3. Voer de oude en nieuwe versie elk 3 keer uit, telkens in een nieuw gesprek.
4. Beoordeel de 6 resultaten zonder te kijken welke versie ze maakte.

## Klaar als
Je kunt aanwijzen welke bouwsteen het meeste verschil maakte, met een voorbeeld uit de resultaten.

## Verder lezen
- [Prompting best practices van Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices), de belangrijkste bron van deze les
- De pagina **Prompts** op deze site, met sjablonen
