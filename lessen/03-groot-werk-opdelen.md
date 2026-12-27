---
titel: Groot werk opdelen
fase: 1
vaardigheid: Opdrachten geven
doel: Je knipt een groot project in stappen die je elk apart kunt controleren.
---

# Groot werk opdelen

## Waarom dit telt
Een fout in stap 1 werkt door in alles daarna. Als je pas aan het einde kijkt, weet je niet waar het misging.

## De kern
**Knip waar je kunt controleren.** Een goede stap heeft een resultaat dat je binnen een paar minuten kunt nakijken.

Voorbeeld voor een marktonderzoek:

| Stap | Resultaat | Controle |
|---|---|---|
| 1. Vraag scherp stellen | 1 vraag en 3 criteria | Klopt dit met wat ik wil beslissen? |
| 2. Bronnen zoeken | Lijst met links en datum | Bestaan ze, en zijn ze recent? |
| 3. Feiten halen | Tabel met citaat per feit | Staat het echt in de bron? |
| 4. Conclusie | 1 keuze met risico's | Volgt dit uit de tabel? |

**Knip niet te fijn.** Sterke modellen kunnen veel stappen zelf aan. Splits vooral als je een tussenresultaat wilt zien of een andere controle nodig hebt.

**Bij lange documenten:**
- Zet het document **bovenaan** en je vraag **onderaan**. Volgens Anthropic kan dat de kwaliteit in tests tot 30% verhogen, vooral met meerdere documenten.
- Vraag **eerst letterlijke citaten**, daarna pas de analyse.
- Geef elk document een naam, zodat je kunt nagaan waar iets vandaan komt.

**Laat een tweede blik toe.** Start een nieuw gesprek voor de controle. Daar hangt geen eerdere redenering in die het model kan verdedigen.

## Voorbeeld
```text
<documenten>
  <document naam="contract-2026">...</document>
  <document naam="offerte">...</document>
</documenten>

Zoek eerst letterlijke citaten over opzegtermijnen, met documentnaam.
Leg daarna uit waar contract en offerte elkaar tegenspreken.
Staat er niets over in? Schrijf dan "niet gevonden".
```

## Zelf doen
1. Kies een taak van minstens 2 uur.
2. Maak **zonder AI** een tabel met stap, resultaat en controle.
3. Voer de eerste 3 stappen uit en controleer na elke stap.
4. Noteer waar je controle iets vond.

## Klaar als
Elke stap heeft een controle die ook "nee, fout" kan zeggen. "Ziet er goed uit" telt niet.

## Verder lezen
- [Lange context, in de promptgids](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#long-context-prompting)
