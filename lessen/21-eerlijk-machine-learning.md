---
titel: Machine learning zonder jezelf te bedriegen
fase: 6
vaardigheid: Meedoen
doel: Je zet een eerlijke validatie op en herkent datalekken.
---

# Machine learning zonder jezelf te bedriegen

## Waarom dit telt
Een model met 99% score is vaak geen doorbraak, maar een fout in de test. Op Kaggle en in bedrijven zakt zo'n model later door het ijs.

## De kern
**Drie delen:**
- **Training:** hiervan leert het model.
- **Validatie:** hiermee kies je.
- **Test:** één keer, helemaal op het einde.

**Datalek:** informatie die je in het echt niet zou hebben, zit toch in de training.

| Lek | Voorbeeld | Oplossing |
|---|---|---|
| Zelfde groep | Foto's van één patiënt in beide delen | Splits per patiënt |
| Tijd | Voorspellen met data van later | Oud trainen, nieuw testen |
| Voorbewerking | Gemiddelde berekend over alles | Alleen op training berekenen |
| Verklikker | Kolom "datum terugbetaling" bij fraude | Kolom weglaten |

**Kies de juiste maat.** Bij 1% fraude scoort "nooit fraude" 99% nauwkeurigheid, en vindt niets.
- **Precision:** van alles wat ik aanduid, hoeveel klopt?
- **Recall:** van alles wat er is, hoeveel vond ik?

**Begin met een domme basislijn.** Altijd het gemiddelde of de grootste klasse. Wint je model daar nauwelijks van, dan is ingewikkelder maken niet de eerste stap.

## Voorbeeld
Er zijn 10 fraudegevallen. Je model duidt er 8 aan, waarvan 6 juist. Precision = 6/8 = 75%. Recall = 6/10 = 60%.

## Zelf doen
1. Maak code-oefening 8 (splitsen per groep).
2. Kies een tabel met echte data en maak een basislijn.
3. Bouw één eenvoudig model en vergelijk.
4. Zoek actief naar een lek: welke kolom weet te veel?

## Klaar als
Je kunt uitleggen waarom je splitsing lijkt op het echte gebruik.

## Verder lezen
- [Gratis microcursussen van Kaggle](https://www.kaggle.com/learn)
- [Practical Deep Learning van fast.ai](https://course.fast.ai/)
