---
titel: Eerlijk beoordelen en toeval herkennen
fase: 2
vaardigheid: Meten
doel: Je kunt zeggen of model A echt beter is dan B, of dat je geluk had.
---

# Eerlijk beoordelen en toeval herkennen

## Waarom dit telt
Model A haalt 16 van de 20, model B 14 van de 20. Is A beter? **Dat weet je nog niet.** Veel mensen, ook in vergelijkende blogs, trekken dan toch een conclusie.

## De kern
**Drie soorten beoordelaars:**

| Beoordelaar | Goed voor | Zwakte |
|---|---|---|
| Code | Exacte antwoorden, tests, formaten | Ziet geen nuance |
| Mens | Toon, bruikbaarheid, twijfelgevallen | Traag en duur |
| AI | Veel open antwoorden | Moet je eerst controleren |

Kies code als het kan. Gebruik je AI als beoordelaar, geef dan een duidelijke regel en laat *goed* of *fout* kiezen. Vergelijk het oordeel eerst met je eigen oordeel op een aantal voorbeelden.

**Toeval:** bij weinig taken is de onzekerheid groot. Een betrouwbaarheidsinterval laat dat zien. Met de Wilson-methode (95%):

- 16 van 20 = 80%, interval ongeveer **58% tot 92%**
- 14 van 20 = 70%, interval ongeveer **48% tot 85%**

Die overlappen sterk, dus je kunt nog niet kiezen. Overlap is een vuistregel, geen strikt bewijs. Vergelijk daarom ook **per taak**: waar wint A, waar wint B?

**Herhaal elke taak.** Een agent die elke keer 80% kans heeft op succes, slaagt drie keer op rij in ongeveer 51% van de gevallen (0,8 × 0,8 × 0,8). Voor een klant telt vaak dat laatste cijfer.

## Voorbeeld
Beslissen zonder groot verschil is ook goed: "Geen duidelijk verschil in kwaliteit. B kost de helft, dus we nemen B en meten door."

## Zelf doen
1. Maak code-oefening 2 (Wilson-interval).
2. Test 2 modellen op je 20 taken, elk 3 keer.
3. Gebruik `python3 scripts/score.py` om scores en intervallen te maken.
4. Schrijf een besluit van 5 zinnen, met wat je **niet** weet.

Herhaal dit elke maand of bij elk belangrijk nieuw model. Zo blijf je bij zonder elk nieuwtje te volgen.

## Klaar als
Je besluit noemt de score, de onzekerheid, de kosten en één beperking.

## Verder lezen
- [Beoordelaars kiezen](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
