---
titel: Hoe een taalmodel antwoordt
fase: 1
vaardigheid: Begrijpen
doel: Je kunt voorspellen bij welke taken AI sterk is en waar je moet opletten.
---

# Hoe een taalmodel antwoordt

## Waarom dit telt
Wie snapt hoe het antwoord ontstaat, herkent fouten sneller. Je hoeft dan niet te gokken wanneer je AI kunt vertrouwen.

## De kern
Een taalmodel leest je tekst in stukjes: **tokens**. Een token is een woord, een deel van een woord of een leesteken. Daarna voorspelt het telkens het volgende token.

Daaruit volgen vier dingen:

1. **Vloeiend is niet hetzelfde als waar.** Een verzonnen bron klinkt even zeker als een echte. Dat heet *hallucineren*.
2. **Het model ziet alleen zijn context.** Dat is je bericht, eerdere berichten, bestanden en resultaten van tools. Wat er niet in staat, moet het uit training halen of raden.
3. **Training stopt op een datum.** Nieuws, prijzen en versies van software moet het opzoeken.
4. **Twee keer vragen kan twee antwoorden geven.** Eén goed resultaat bewijst dus weinig.

Moderne modellen kunnen eerst *nadenken* voor ze antwoorden, en tools gebruiken zoals een zoekmachine of rekenmachine. Dat maakt ze veel sterker, maar niet foutloos.

| Meestal sterk | Extra opletten |
|---|---|
| Tekst herschrijven die je meegeeft | Exacte cijfers zonder bron |
| Code schrijven die je kunt testen | Recente feiten zonder zoektool |
| Ideeën en varianten bedenken | Citaten, wetten en verwijzingen |
| Patronen vinden in gegeven tekst | Dingen tellen of rekenen uit het hoofd |

## Voorbeeld
**Zwak:** "Wat kost dit abonnement?" Zonder zoektool krijg je misschien een oude prijs.

**Sterk:** "Zoek de prijs op de officiële site. Geef de link en de datum. Vind je hem niet, zeg dat dan."

De tweede vraag geeft het model een bron én een eerlijke uitweg.

## Zelf doen
1. Kies 5 vragen uit een vakgebied dat je goed kent.
2. **Voorspel eerst** per vraag: goed, half goed of fout?
3. Stel ze aan een AI en controleer elk antwoord met een echte bron.
4. Tel hoe vaak je voorspelling klopte.

Wil je zelf zien wat tokens zijn? Maak dan code-oefening 1.

## Klaar als
Je hebt 5 voorspellingen met uitkomst genoteerd, en je kunt in één zin zeggen waar jij AI te veel of te weinig vertrouwde.

## Verder lezen
- [Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows)
- [Elements of AI](https://www.elementsofai.com/), gratis en zonder wiskunde
