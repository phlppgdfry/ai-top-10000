---
titel: Betekenis als getallen
fase: 5
vaardigheid: Modellen begrijpen
doel: Je kunt uitleggen en uitrekenen hoe een computer ziet dat twee teksten op elkaar lijken.
---

# Betekenis als getallen

## Waarom dit telt
Vanaf hier kijk je onder de motorkap. Je hoeft geen wiskundige te worden. Je moet wel genoeg snappen om onzin te herkennen.

## De kern
Een model rekent met getallen, dus elk token wordt een rij getallen: een **vector**. Zo'n vector die betekenis voorstelt heet een **embedding**.

Stel dat we maar twee getallen gebruiken:

| Woord | Dier | Voertuig |
|---|---|---|
| hond | 0,9 | 0,1 |
| kat | 0,8 | 0,2 |
| truck | 0,1 | 0,9 |

Echte embeddings hebben honderden of duizenden getallen, en die hebben meestal geen simpele naam.

**Inproduct:** vermenigvuldig per plaats en tel op.

- hond · kat = 0,9×0,8 + 0,1×0,2 = **0,74**
- hond · truck = 0,9×0,1 + 0,1×0,9 = **0,18**

Hoger betekent hier: meer dezelfde richting. Bij **cosinusgelijkenis** deel je ook nog door de lengtes, zodat alleen de richting telt.

**Een matrix** is een tabel met getallen. Vermenigvuldigen met een matrix maakt van de ene vector een andere. Een neuraal netwerk doet dat laag na laag, met daartussen een niet-lineaire stap. Zonder die stap zouden alle lagen samen niet meer kunnen dan één laag.

**De gewichten** zijn de getallen in die matrices. Die worden bij training geleerd.

## Voorbeeld
"Factuur niet betaald" en "openstaande rekening" delen geen enkel woord. Zoeken op woorden mist dat. Goede embeddings liggen dicht bij elkaar.

**Let op:** dichtbij betekent verwant, niet waar. "Ik heb betaald" en "ik heb niet betaald" kunnen ook dicht bij elkaar liggen.

## Zelf doen
1. Bereken met pen en papier kat · truck.
2. Bereken de cosinusgelijkenis van hond en kat.
3. Schrijf beide functies zelf in Python, zonder AI en zonder bibliotheek.
4. Leg in 2 minuten aan iemand uit wat een embedding is.

Controle: kat · truck = 0,26. Cosinus van hond en kat is ongeveer 0,99.

## Klaar als
Je functies geven dezelfde uitkomst als je papier.

## Verder lezen
- [Lessen van 3Blue1Brown](https://www.3blue1brown.com/), met beelden over lineaire algebra en neurale netwerken
- [LLM-cursus van Hugging Face](https://huggingface.co/learn/llm-course)
