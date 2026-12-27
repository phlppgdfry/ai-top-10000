---
titel: Kansen, softmax en verlies
fase: 5
vaardigheid: Modellen begrijpen
doel: Je kunt uitrekenen hoe zeker een model is en hoe fout dat was.
---

# Kansen, softmax en verlies

## Waarom dit telt
Een model leert door zijn kansen te vergelijken met wat er echt stond. Dat ene getal, het **verlies**, stuurt de hele training.

## De kern
**Van scores naar kansen.** Het model geeft elk mogelijk token een score (*logit*). **Softmax** maakt daar kansen van die samen 1 zijn:

```text
kans van i = e^score_i / som van alle e^score
```

Scores 2, 1 en 0 worden ongeveer 67%, 24% en 9%.

**Temperatuur** deelt de scores vóór softmax:
- laag: de favoriet wint bijna altijd
- hoog: meer variatie

Lage temperatuur maakt een antwoord voorspelbaarder, niet automatisch juister. Niet elk model laat je deze instelling zelf kiezen.

**Verlies (cross-entropy):** `verlies = -ln(kans van het juiste token)`

| Kans op juist token | Verlies |
|---|---|
| 90% | 0,11 |
| 50% | 0,69 |
| 10% | 2,30 |
| 1% | 4,61 |

**Zeker en fout** wordt dus zwaar gestraft.

**Kalibratie:** als iets 80% zekerheid zegt, zou het in ongeveer 80 van de 100 gevallen moeten kloppen. Deze site meet dat ook bij jou. Als een model in woorden "95% zeker" schrijft, is dat trouwens gewoon tekst. Het hoeft niet te kloppen.

## Voorbeeld
"De hoofdstad van België is ..." geeft *Brussel* een hoge kans. "Mijn lievelingseten is ..." verdeelt de kans over veel woorden. Beide antwoorden komen er even vloeiend uit.

## Zelf doen
1. Bereken softmax van 2, 1 en 0 met een rekenmachine.
2. Doe het opnieuw met temperatuur 0,5: deel eerst elke score door 0,5.
3. Maak code-oefening 5.
4. Kijk op je dashboard naar je eigen kalibratie.

Controle bij stap 2: ongeveer 87%, 12% en 2% (afgerond).

## Klaar als
Oefening 5 slaagt en je kunt uitleggen waarom zeker en fout zo duur is.

## Verder lezen
- [Neural networks: zero to hero, van Andrej Karpathy](https://karpathy.ai/zero-to-hero.html)
