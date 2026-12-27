---
titel: Je eigen testset maken
fase: 2
vaardigheid: Meten
doel: Je hebt 20 echte taken met een gecontroleerd goed antwoord.
---

# Je eigen testset maken

## Waarom dit telt
Een ranglijst zegt hoe een model scoort op andermans taken. Jouw testset zegt hoe het scoort op **jouw** werk. Die blijft bruikbaar bij elk nieuw model.

## De kern
**Begin klein.** Anthropic raadt voor agents 20 tot 50 taken aan, gehaald uit echte fouten. Honderden zijn in het begin niet nodig.

Een goede taak heeft:
- een **invoer** zoals die in het echt voorkomt
- een **goed antwoord** of duidelijke regels om te beoordelen
- een **soort**, zoals gewoon, randgeval of valstrik

Een bruikbare verdeling voor 20 taken:

| Soort | Aantal | Voorbeeld |
|---|---|---|
| Gewoon | 10 | Normale factuur |
| Randgeval | 6 | Creditnota, twee btw-tarieven |
| Valstrik | 4 | Bedrag ontbreekt, juiste antwoord is "niet gevonden" |

**Valstrikken zijn belangrijk.** Als elke taak een antwoord heeft, merk je nooit dat het model verzint.

**Houd een deel apart.** Verbeter je prompt met bijvoorbeeld 14 taken en bekijk de andere 6 pas aan het einde. Anders pas je je prompt aan op de test, niet op het echte werk.

**Jij controleert de antwoorden.** Laat je AI de goede antwoorden schrijven, dan meet je of AI het met AI eens is.

**Let op privacy:** haal namen, adressen en klantgegevens eruit voor je iets deelt.

## Voorbeeld
```json
{"id": "f07", "soort": "valstrik",
 "invoer": "Factuur zonder vervaldatum: ...",
 "goed": "niet gevonden",
 "waarom": "Model mag geen datum raden"}
```

## Zelf doen
1. Verzamel 20 taken uit je eigen werk.
2. Schrijf zelf het goede antwoord bij elke taak.
3. Markeer 6 taken als *apart* en kijk er niet meer naar.
4. Bewaar ze in je privé-repo in `modeltest/taken.json`.

## Klaar als
Je hebt 20 taken met minstens 4 valstrikken, en elk antwoord is door jou nagekeken.

## Verder lezen
- [Evals voor AI-agents, uitgelegd door Anthropic](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
