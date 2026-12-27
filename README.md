# AI Top 10.000

Een gratis Nederlandstalige leerroute om AI goed te **gebruiken, meten, bouwen en begrijpen**. Eén les per week, met vragen die terugkomen tot je ze echt kent.

**[Open de leerroute](https://phlppgdfry.github.io/ai-top-10000/)**

## Wat zit erin?

| Onderdeel | Wat je ermee doet |
|---|---|
| Instaptest | 18 vragen bepalen waar je start |
| 24 lessen in 6 fases | Van heldere opdrachten tot attention en Kaggle |
| 120 lesvragen | Ook met "hoe zeker ben je?", zodat je leert waar je jezelf overschat |
| Foutenboek | Fouten en gokjes komen terug na 1, 3 en 8 weken |
| Vind de fout | 14 korte teksten met één verborgen fout |
| 8 code-oefeningen | Python, nagekeken op je eigen computer |
| 6 eindbazen en 6 missies | Grotere proeven met bewijs |
| 10 promptsjablonen | Met uitleg waarom ze werken |
| Nummer 1 | Nichekiezer, 5 niveaus en een plan van 12 weken om de beste te worden in één telbaar ding |
| Hulpmiddelen | Promptbouwer, rekenhulp, voorspellingen bijhouden en een zoekbare woordenlijst |
| Radar | Elke maandag automatisch nieuwe koppen van vaste bronnen |

## De fases

1. **AI goed gebruiken** (les 1 tot 4)
2. **AI meten** (les 5 tot 8)
3. **Agents bouwen** (les 9 tot 12)
4. **Echte software maken** (les 13 tot 16)
5. **Modellen begrijpen** (les 17 tot 20)
6. **Meedoen op niveau** (les 21 tot 24)

## Eerlijk over de naam

Er bestaat geen wereldranglijst van AI-gebruikers. Deze route belooft dus geen plaats in een top 10.000. De naam is een richting. De doelen zijn dingen die anderen kunnen nakijken: een eigen testset, echte gebruikers, aanvaarde bijdragen en Kaggle-wedstrijden.

## Code-oefeningen

Je hebt alleen Python 3.10 of nieuwer nodig.

```bash
python3 oefen.py        # overzicht
python3 oefen.py 02     # controleer oefening 2
```

Vul de functies in `oefeningen/` in. Kijk pas in `oplossingen/` als je zelf hebt geprobeerd.

Modellen vergelijken op je eigen taken:

```bash
python3 scripts/score.py data/voorbeeld-resultaten.csv
```

## Privacy

Je voortgang staat in je browser. Er is geen account, geen tracking en geen eigen server. Een weekverslag verlaat je browser alleen als jij het zelf verstuurt.

Wil je op meerdere toestellen werken? Zet dan bij *Instellingen* automatisch bewaren aan. De site schrijft je voortgang dan rechtstreeks naar jouw eigen privé-repo, met een GitHub-sleutel die alleen die repo opent. De sleutel blijft in je browser. Let op: andere sites op hetzelfde `github.io`-adres delen die opslag, dus gebruik een sleutel met zo weinig mogelijk rechten.

## Zelf bouwen

```bash
pip install -r requirements.txt
python scripts/build.py
python -m http.server -d dist
```

Controles: `python -m unittest tests.test_inhoud`, `python oefen.py --oplossing` en `node --test tests/*.test.js`.

Lessen staan in `lessen/`, vragen in `vragen/` en de rest van de inhoud in `data/`.

## Bronnen

De lessen zijn in eigen woorden geschreven, met hulp van AI. Belangrijke bronnen staan bij elke les, waaronder de [promptgids van Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices). Dit project hoort niet bij Anthropic, Kaggle of een andere genoemde organisatie. Zie je een fout? Open een issue.

Code en teksten: [MIT](LICENSE).
