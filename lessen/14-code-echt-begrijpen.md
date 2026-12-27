---
titel: Code begrijpen die AI schreef
fase: 4
vaardigheid: Bouwen
doel: Je kunt zonder AI uitleggen wat een stuk code doet, en waar het kan breken.
---

# Code begrijpen die AI schreef

## Waarom dit telt
In een kleine studie van Anthropic (52 ontwikkelaars) scoorde de groep met AI gemiddeld 50% op een kennistest, en de groep zonder AI 67%. **Hoe** je AI gebruikte maakte veel uit. Volledig uitbesteden gaf lage scores. Om uitleg vragen hield het leren in stand.

## De kern
**De vijf vragen bij elk belangrijk stuk code:**
1. Wat gaat erin en wat komt eruit?
2. Wat is de volgorde van stappen?
3. Welke aanname zit erin?
4. Wat gebeurt er bij een fout, een lege invoer of twee keer klikken?
5. Hoe zou ik merken dat het stuk is?

**Leer met wrijving:**
- Voorspel de uitvoer **voor** je de code uitvoert.
- Schrijf eerst zelf een poging. Vergelijk daarna.
- Vraag "waarom zo en niet anders?" in plaats van "fix dit".
- Maak expres iets stuk en zoek zelf de oorzaak.

**Let op tests die te makkelijk slagen.** Een agent kan een antwoord vastzetten zodat de test groen wordt. Kijk of de oplossing ook werkt met andere invoer. Wees extra alert als een test is aangepast of verwijderd.

**Wat je minstens moet kunnen lezen:** invoercontrole, rechten, betalingen, verwijderen van data en foutafhandeling.

## Voorbeeld
```python
def korting(prijs, procent):
    return prijs - prijs * procent / 100
```
Werkt voor `korting(100, 20)`. Maar wat met 120%, een negatieve prijs, of afronding op centen? De code klopt pas als je weet wat er dan **moet** gebeuren.

## Zelf doen
1. Kies 50 regels code die AI voor jou schreef.
2. Leg ze 5 minuten hardop uit, zonder AI. Neem het op.
3. Schrijf 3 testgevallen die nog niet bestonden.
4. Laat AI je daarna 5 vragen stellen, zonder antwoorden te geven.

## Klaar als
Je uitleg klopt, en minstens één nieuwe test leerde je iets over de code.

## Verder lezen
- [De studie: AI en het leren van programmeren](https://www.anthropic.com/research/AI-assistance-coding-skills)
