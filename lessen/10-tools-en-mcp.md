---
titel: Tools en MCP
fase: 3
vaardigheid: Agents bouwen
doel: Je ontwerpt een tool die een model bijna niet verkeerd kan gebruiken.
---

# Tools en MCP

## Waarom dit telt
Zonder tools kan een model alleen tekst teruggeven. Met tools kan het zoeken, rekenen, bestanden wijzigen en berichten sturen. Slechte tools zijn een veelvoorkomende oorzaak van slechte agents.

## De kern
De lus van elke agent:

```text
1. Model krijgt doel + lijst met tools
2. Model vraagt een tool: zoek_order(nummer="A12")
3. JOUW code controleert de vraag en voert uit
4. Resultaat gaat terug naar het model
5. Herhaal tot klaar, of tot de limiet
```

**Het model voert zelf niets uit.** Het vraagt iets, jouw code beslist. Daar horen dus de rechten en controles.

**Een goede tool:**
- heeft een naam en beschrijving die zeggen **wanneer** je hem gebruikt
- vraagt weinig velden, met vaste keuzes waar dat kan
- geeft een korte, bruikbare uitkomst
- geeft een fout waar het model iets mee kan: "Order A12 bestaat niet. Formaat: 6 cijfers."
- overlapt niet met andere tools

**MCP** (Model Context Protocol) is een open standaard om tools aan AI-apps te koppelen. Je bouwt een koppeling één keer en gebruikt haar in meerdere apps. MCP maakt een tool niet vanzelf veilig. Bekijk wie hem maakte en welke rechten hij krijgt.

## Voorbeeld
**Zwak:** `beheer(actie, data)`. Alles kan, dus alles kan fout.

**Sterk:** `zoek_order(ordernummer)` en `vraag_terugbetaling_aan(ordernummer, reden)`. De tweede maakt een aanvraag die een mens goedkeurt.

## Zelf doen
1. Maak code-oefening 3 (agentlus).
2. Ontwerp op papier 3 tools voor een taak uit je eigen werk.
3. Laat een ander alleen de beschrijvingen lezen. Weet die welke tool wanneer past?
4. Beschrijf per tool de ergste fout, en hoe je code die tegenhoudt.

## Klaar als
Oefening 3 slaagt, en elke tool heeft een beschrijving, een duidelijke fout en een limiet.

## Verder lezen
- [Tool use met Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
