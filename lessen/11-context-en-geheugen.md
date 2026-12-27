---
titel: Context en geheugen
fase: 3
vaardigheid: Agents bouwen
doel: Je geeft een agent precies genoeg informatie, ook bij lang werk.
---

# Context en geheugen

## Waarom dit telt
Meer context is niet altijd beter. Naarmate het venster voller raakt, wordt informatie eruit terughalen lastiger. Anthropic noemt dat *context rot*.

## De kern
Zoek de **kleinste set informatie met de meeste waarde**. Alles telt mee: instructies, tools, bestanden, eerdere berichten en toolresultaten.

**Vier technieken:**

1. **Pas ophalen als het nodig is.** Geef een bestandsnaam of link, en laat de agent alleen het nodige stuk lezen.
2. **Samenvatten (compaction).** Vat een lang gesprek samen en ga verder. Let op: details kunnen verdwijnen.
3. **Notities buiten het gesprek.** Laat de agent besluiten en open punten in een bestand zetten.
4. **Deelagents.** Een aparte agent zoekt iets uit en geeft alleen een korte conclusie terug.

**Voor werk over meerdere sessies:**
- `voortgang.md` met vrije notities: wat is klaar, wat is de volgende stap?
- `tests.json` met een vaste structuur: wat slaagt, wat faalt?
- **git** als logboek en terugvalpunt

**Instructies op de juiste hoogte.** Niet elk geval uitschrijven, maar ook niet "wees behulpzaam". Geef principes en een paar typische voorbeelden.

## Voorbeeld
Een agent leest 12 lange logbestanden en vergeet daarna het doel. Beter: hij zoekt eerst op foutcode, leest 40 regels rond de treffer en schrijft de bevinding in `voortgang.md`.

## Zelf doen
1. Open een lang project of gesprek met AI.
2. Schrijf een overdracht van maximaal 25 regels: doel, besluiten, stand, volgende stap, valkuilen.
3. Start een nieuw gesprek met alleen die overdracht.
4. Noteer wat het model toch nog moest vragen. Dat ontbrak dus.

## Klaar als
Een nieuw gesprek kan met jouw overdracht verder zonder een belangrijk besluit te herhalen.

## Verder lezen
- [Context engineering voor agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
