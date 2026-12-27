---
titel: Attention en transformers
fase: 5
vaardigheid: Modellen begrijpen
doel: Je kunt attention met kleine getallen uitrekenen en in gewone taal uitleggen.
---

# Attention en transformers

## Waarom dit telt
Bijna elk groot taalmodel is een **transformer**. Als je dit onderdeel snapt, kun je veel nieuws over AI beter plaatsen.

## De kern
In "De bank stond in de tuin" bepaalt *tuin* wat *bank* betekent. **Attention** laat elk token informatie halen bij andere tokens.

Elk token maakt drie vectoren:
- **Query:** wat zoek ik?
- **Key:** waar ga ik over?
- **Value:** welke informatie geef ik door?

Dan:
1. Vergelijk de query met elke key (inproduct).
2. Deel door de wortel van de lengte van de key, zodat scores niet te groot worden.
3. Maak er met softmax gewichten van die samen 1 zijn.
4. Neem het gewogen gemiddelde van de values.

```text
attention = softmax(Q · Kᵀ / √d) · V
```

**Niet in de toekomst kijken.** Een taalmodel dat het volgende token voorspelt, mag alleen terugkijken. Een *masker* zet latere posities op nul gewicht.

**Een transformerblok** bestaat grofweg uit attention, een klein neuraal netwerk per token, en verbindingen die de invoer erbij optellen. Stapel er veel op elkaar en je hebt een groot model.

**Waarom lange context duur is:** in de basisvorm vergelijkt elk token met elk ander token. Twee keer zoveel tokens geeft ongeveer vier keer zoveel vergelijkingen. Moderne systemen gebruiken trucs om dat te verminderen.

**Van voorspeller naar assistent:** eerst training op veel tekst, daarna training op voorbeelden en feedback. Die tweede fase maakt het model bruikbaar en stuurt zijn gedrag.

## Voorbeeld
Scores na delen: 2, 0 en 0. Softmax geeft ongeveer 79%, 11% en 11%. Het token haalt dus vooral informatie bij het eerste woord, maar niet uitsluitend.

## Zelf doen
1. Teken Q, K en V voor een zin van 4 woorden.
2. Maak code-oefening 7.
3. Zet het masker uit en bekijk wat verandert.
4. Leg attention in 2 minuten uit zonder de woorden query, key en value.

## Klaar als
Oefening 7 slaagt, en iemand zonder AI-kennis snapt je uitleg.

## Verder lezen
- [Karpathy bouwt een GPT vanaf nul](https://karpathy.ai/zero-to-hero.html)
- [Attention Is All You Need](https://arxiv.org/abs/1706.03762), het oorspronkelijke artikel
