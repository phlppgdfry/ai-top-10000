---
titel: Leren door bijsturen
fase: 5
vaardigheid: Modellen begrijpen
doel: Je programmeert zelf een model dat leert van zijn fouten.
---

# Leren door bijsturen

## Waarom dit telt
Bijna alle moderne AI leert met hetzelfde idee: meet de fout, kijk welke kant beter is, zet een kleine stap. Dat heet **gradient descent**.

## De kern
Je staat in de mist op een berg en wilt naar beneden. Je voelt welke kant daalt en zet een stap. En nog een.

```text
nieuw gewicht = oud gewicht - leersnelheid × helling
```

**Met cijfers.** Model: `voorspelling = w × x`. Er is één voorbeeld: x = 2, juist antwoord = 6. We starten met w = 1.

1. Voorspelling = 2, fout = 2 − 6 = −4, verlies = 16
2. Helling = 2 × fout × x = 2 × −4 × 2 = −16
3. Leersnelheid 0,1: w = 1 − 0,1 × −16 = **2,6**
4. Nieuwe voorspelling = 5,2, verlies = 0,64

Na één stap is het verlies al veel kleiner. Het juiste gewicht is 3.

**Leersnelheid:** te klein gaat traag, te groot springt over het dal heen. Met 0,3 zou w hier 5,8 worden, en dat is verder van 3 dan waar je begon.

**Backpropagation** is de slimme manier om de helling voor elk gewicht te berekenen. Het werkt van achter naar voor met de kettingregel.

**Trainen en gebruiken zijn verschillend.** Als jij met een chatbot praat, veranderen de gewichten niet. Wat hij in het gesprek "onthoudt", staat in de context.

## Voorbeeld
Een model haalt 100% op zijn oefenvoorbeelden en 60% op nieuwe. Het heeft details vanbuiten geleerd: **overfitting**. Mogelijke oplossingen zijn meer gevarieerde data, een eenvoudiger model of eerder stoppen.

## Zelf doen
1. Bereken zelf de tweede stap, vanaf w = 2,6.
2. Maak code-oefening 6.
3. Probeer leersnelheden 0,001, 0,01 en 0,3. Teken het verlies.
4. Leg uit waarom het bij één ervan misgaat.

Controle bij stap 1: w = 2,92.

## Klaar als
Oefening 6 slaagt, en je kunt elke regel uitleggen.

## Verder lezen
- [Karpathy bouwt backpropagation vanaf nul](https://karpathy.ai/zero-to-hero.html). Eerste video, ongeveer 2,5 uur.
- [Practical Deep Learning van fast.ai](https://course.fast.ai/)
