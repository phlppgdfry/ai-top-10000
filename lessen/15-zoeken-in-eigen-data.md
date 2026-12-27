---
titel: AI laten zoeken in eigen data
fase: 4
vaardigheid: Bouwen
doel: Je bouwt en meet een zoekstap apart van het antwoord.
---

# AI laten zoeken in eigen data

## Waarom dit telt
Veel nuttige AI beantwoordt vragen over eigen documenten. Dat heet vaak **RAG**: eerst zoeken, dan antwoorden met wat gevonden is.

## De kern
```text
vraag → zoek stukken → geef de beste aan het model → antwoord met bron
```

**Meet de twee delen apart.** Staat het juiste stuk niet bij de resultaten, dan kan het model alleen gokken. Een betere prompt lost dat niet op.

- **Recall@k:** bij welk deel van de vragen zit het juiste stuk in de eerste *k* resultaten?
- **Trouw aan de bron:** wordt elke bewering door het gevonden stuk ondersteund?

**Zoekmanieren:**

| Manier | Sterk in | Zwak in |
|---|---|---|
| Op woorden | Codes, namen, exacte termen | Synoniemen |
| Op betekenis (embeddings) | Andere woorden, zelfde idee | Exacte codes |
| Beide | Meestal het stevigst | Meer onderdelen |

**Knippen telt.** Knip op logische plekken, zoals een kop of artikel. Bewaar titel, datum en bron bij elk stuk.

**Heb je RAG wel nodig?** Een klein handboek past misschien gewoon in de context. Begin daar.

**Vergeet rechten niet.** Filter *voor* het zoeken op wat deze gebruiker mag zien. Vraag het model niet om geheimen te bewaren.

## Voorbeeld
Van 20 vragen zit het juiste stuk 12 keer in de top 3. Recall@3 is dus 60%. Zelfs een perfect antwoordend model komt dan voor de andere 8 bronnen tekort. Je verbetert eerst het zoeken.

## Zelf doen
1. Maak code-oefening 4 (zoekmachine).
2. Neem 10 eigen documenten en schrijf 15 vragen met het juiste document erbij.
3. Voeg 3 vragen toe waarop **geen** antwoord bestaat.
4. Meet recall@3 en bekijk elke misser.

## Klaar als
Je kunt per fout zeggen: zocht hij verkeerd, of antwoordde hij verkeerd?

## Verder lezen
- [Hamel Husain over evals, ook voor RAG](https://hamel.dev/blog/posts/evals-faq/)
