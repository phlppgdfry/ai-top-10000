---
titel: Foutanalyse
fase: 2
vaardigheid: Meten
doel: Je leest resultaten, groepeert fouten en lost eerst de grootste groep op.
---

# Foutanalyse

## Waarom dit telt
Andrew Ng noemt een gedisciplineerde lus van testen en foutanalyse een kernvaardigheid van AI-bouwers. De meeste mensen slaan dit over en veranderen op gevoel hun prompt.

## De kern
De lus:

1. **Lees** 20 tot 50 echte resultaten, helemaal.
2. **Noteer** bij elke fout in gewone taal wat er misging. Bedenk vooraf geen categorieën.
3. **Groepeer** je notities tot 4 à 7 soorten fouten.
4. **Tel** elke soort.
5. **Los** eerst de soort op die het vaakst voorkomt of het meeste schade doet.
6. **Test opnieuw** op alles, zodat je merkt of iets anders stuk ging.

**Kijk naar de eerste fout.** In een proces met stappen veroorzaakt één vroege fout vaak alle latere.

**Zoek de oorzaak op de juiste plek:**

| Wat je ziet | Vaak de oorzaak |
|---|---|
| Mist info die jij wel kent | Context ontbreekt |
| Verkeerde vorm | Voorbeeld of vormeis ontbreekt |
| Verzint iets | Geen uitweg of bron gevraagd |
| Kiest verkeerde tool | Beschrijving van de tool is onduidelijk |
| Goed antwoord afgekeurd | Je test is fout |

Die laatste komt vaker voor dan je denkt. Controleer dus ook je test.

**Verander één ding per keer.** Anders weet je niet wat hielp.

## Voorbeeld
Van 40 samenvattingen zijn er 14 fout: 8 missen een deadline, 4 zijn te lang en 2 hebben een foute naam. Je begint bij de deadlines. Eén extra zin in je prompt pakt mogelijk meer dan de helft van alle fouten aan.

## Zelf doen
1. Laat AI je 14 oefentaken uit les 6 uitvoeren.
2. Lees alles en maak een tabel met fout, soort en eerste oorzaak.
3. Verander één ding en voer alles opnieuw uit.
4. Vergelijk per taak: wat werd beter, en wat slechter?

## Klaar als
Je hebt een telling van fouten **voor en na** één wijziging.

## Verder lezen
- [Hamel Husain: veelgestelde vragen over evals](https://hamel.dev/blog/posts/evals-faq/)
- [Andrew Ng: de vaardighedenkaart](https://www.deeplearning.ai/the-batch/the-ai-engineering-skills-map)
