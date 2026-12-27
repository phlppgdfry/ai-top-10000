---
titel: Workflow of agent?
fase: 3
vaardigheid: Agents bouwen
doel: Je kiest de eenvoudigste opzet die werkt.
---

# Workflow of agent?

## Waarom dit telt
Een agent klinkt indrukwekkend, maar kost meer, is trager en is moeilijker te testen. Toppers bouwen vaak iets saais dat betrouwbaar werkt.

## De kern
- **Workflow:** jij legt de stappen vast in code. AI vult stukken in.
- **Agent:** AI kiest zelf de volgende stap en welke tool nodig is.

Klim deze trap alleen op als de vorige trede aantoonbaar tekortschiet:

1. Gewone code, zonder AI
2. Eén goede AI-opdracht
3. Eén opdracht met zoeken of voorbeelden
4. Een vaste workflow
5. Een agent

**Vijf bekende workflows:**

| Patroon | Wat | Voorbeeld |
|---|---|---|
| Keten | Stap na stap | Opzet → controle → tekst |
| Sorteren | Eerst soort bepalen | Klacht, vraag of spam |
| Parallel | Tegelijk uitvoeren | Drie controles naast elkaar |
| Verdelen | Eén AI verdeelt werk | Onderzoek met deelvragen |
| Maken en keuren | Eén maakt, één keurt | Vertaling verbeteren |

**Kies een agent als** je de stappen niet vooraf kent, er een duidelijke controle is, en een fout herstelbaar is. Code schrijven met tests past daar goed bij.

## Voorbeeld
"Mails met facturen verwerken" lijkt een agent. Maar de stappen liggen vast: bijlage lezen, velden halen, controleren, klaarzetten. Een workflow is hier goedkoper en beter te testen.

## Zelf doen
1. Neem een automatisering die je al hebt of wilt.
2. Teken **zonder AI** de stappen. Markeer waar echt een oordeel nodig is.
3. Vervang elke onnodige AI-stap door gewone code.
4. Schrijf in 3 zinnen waarom het wel of geen agent moet zijn.

## Klaar als
Je kunt voor elke AI-stap zeggen waarom gewone code niet volstaat.

## Verder lezen
- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents). Uit 2024: de patronen gelden nog, een deel van de tools is veranderd.
- [Gratis agentcursus van Hugging Face](https://huggingface.co/learn/agents-course)
