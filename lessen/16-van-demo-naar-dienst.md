---
titel: Van demo naar iets waar mensen op rekenen
fase: 4
vaardigheid: Bouwen
doel: Je brengt één AI-functie veilig naar echte gebruikers en leert van wat er misgaat.
---

# Van demo naar iets waar mensen op rekenen

## Waarom dit telt
Een demo werkt met jouw voorbeeld. Een dienst werkt met de rare invoer van iemand anders, op een moment dat jij slaapt.

## De kern
**Voor je live gaat:**
- vaste testset slaagt, ook de valstrikken
- limiet op kosten, tijd en aantal pogingen
- nette terugval als het model niet antwoordt
- een mens bij risicovolle beslissingen
- een manier om terug te draaien

**Terwijl het live staat:**
- bewaar per verzoek: versie van prompt en model, tijd, kosten, uitkomst
- bewaar **zo weinig mogelijk** persoonsgegevens, met een bewaartermijn
- lees elke week een aantal echte resultaten
- maak van elke echte fout een nieuwe testtaak

**Rol klein uit.** Begin met 3 tot 10 gebruikers. Draai eventueel eerst mee zonder dat iemand het ziet, en vergelijk met de mens.

**Kijk mee hoe iemand het gebruikt.** Leg niets uit en zwijg. Waar die persoon stopt, zit je volgende verbetering.

**Regels:** verwerk je persoonsgegevens, dan geldt in Europa de AVG. Ook de Europese AI-verordening kan van toepassing zijn, afhankelijk van het gebruik. Kijk de actuele tekst na of vraag advies bij werving, krediet, zorg of andere gevoelige toepassingen.

## Voorbeeld
Een samenvattool scoort 95% op de testset. In week één plakken gebruikers vooral chatgesprekken, geen rapporten. De score zakt. De testset leek niet op het echte gebruik. Oplossing: 10 echte, geanonimiseerde chats toevoegen.

## Zelf doen
1. Kies iets kleins dat je al hebt.
2. Laat 3 mensen het gebruiken terwijl jij zwijgt.
3. Noteer waar ze stoppen, twijfelen of iets anders doen.
4. Los **één** ding op en laat het opnieuw proberen.

## Klaar als
Drie echte mensen gebruikten het, en je hebt minstens 3 nieuwe testtaken uit hun gebruik.

## Verder lezen
- [Evals en monitoring voor agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
- [Europese AI-verordening, officiële pagina](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai)
