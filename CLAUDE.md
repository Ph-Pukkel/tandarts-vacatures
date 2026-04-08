# Tandarts Vacatures — Claude CLI Update Instructies

## Doel

Dit project toont alle tandarts vacatures in Nederland. Jij (Claude) bent verantwoordelijk voor het dagelijks bijwerken van de vacature-data.

## Bestanden

- `data/vacatures.json` — Alle vacatures (JSON array)
- `data/bronnen.json` — Alle bronnen en praktijkwebsites (referentie)
- `scripts/scrape-all.ts` — **Unified scraper voor alle bronnen**
- `scripts/import-knmt-sitemap.ts` — Standalone KNMT sitemap scraper (backup)

## Primaire Methode: Unified Scraper

De unified scraper scrapt **alle bronnen automatisch** in één run:

```bash
cd /Users/macminion/Vac/tandarts-vacatures
npx tsx scripts/scrape-all.ts --enrich=50
```

### Wat het script doet per bron:

| Bron | Methode | Verwacht |
|------|---------|----------|
| **KNMT** | Sitemap XML → filter → enrich | 600-700 vacatures |
| **Dental Clinics** | HTML parse carrièrepagina | 10-20 vacatures |
| **Dental365** | Vaste 17 locaties (permanent) | 17 vacatures |
| **Colosseum Dental** | HTML + fallback | 2-5 vacatures |
| **PUUR Mondzorg** | 12 locaties (Noord-NL) | 12 vacatures |
| **Lassus Tandartsen** | 5 locaties | 5 vacatures |
| **Indeed** | RSS feed | 0-30 vacatures |
| **BGB Dentistry** | Recruitee JSON API | 2-10 vacatures |
| **GAEV Dental** | Recruitee JSON API | 5-15 vacatures |
| **Fresh Tandartsen** | Sitemap XML | 1-5 vacatures |
| **Dental Hero** | Sitemap XML | 2-5 vacatures |
| **Talent voor Tanden** | Sitemap XML | 30-60 vacatures |

### Script opties:

```bash
npx tsx scripts/scrape-all.ts                    # Alles scrapen
npx tsx scripts/scrape-all.ts --dry-run          # Alleen tonen, niet schrijven
npx tsx scripts/scrape-all.ts --source=knmt      # Alleen KNMT
npx tsx scripts/scrape-all.ts --source=bgb       # Alleen BGB Dentistry
npx tsx scripts/scrape-all.ts --enrich=100       # KNMT 100 pagina's verrijken
```

Beschikbare `--source` waarden: `knmt`, `dental-clinics`, `dental365`, `colosseum`, `puur`, `lassus`, `indeed`, `bgb`, `gaev`, `sitemaps`

## Na het script: Handmatige Claude taken

Na het draaien van `scrape-all.ts`, doe je het volgende:

### 1. Verrijk vacatures met stad="Onbekend"
Zoek vacatures met `"stad": "Onbekend"` en probeer de stad te achterhalen via de bronUrl.

### 2. Check secundaire bronnen niet in het script
Deze bronnen zijn JS-gerenderd of geblokkeerd en moeten handmatig gechecked:
- https://www.nationalevacaturebank.nl/vacatures/functie/tandarts
- https://dentaljob.nl/vacatures/?_sft_beroepscategorie=tandarts
- https://jouwmondzorgjob.nl/vacatures/
- https://www.mondzorgbaan.nl/
- https://www.werkenbijpda.nl/vacatures
- https://werkenbijtandartstoday.nl/vacatures/
- https://www.dentalzorg.com/careers
- https://tandartsenkliniek.nl/vacatures/
- https://teamtandartsen.nl/en/vacatures/
- https://www.corusdental.com/nl/werken-bij
- https://mkagroep.nl/

### 3. Uitgelichte vacatures
Kies 5-8 vacatures als `"uitgelicht": true`. Criteria: goed betaald, moderne praktijken, interessante specialisatie.

### 4. Markeer verlopen vacatures
Vacatures ouder dan 30 dagen: zet `"actief": false`.

## Filter criteria

Neem **ALLEEN** vacatures op voor deze functies:
- Tandarts (algemeen)
- Tandarts-implantoloog
- Tandarts-endodontoloog
- Orthodontist
- Parodontoloog
- Kaakchirurg
- Kindertandarts
- Prosthodontist
- Tandarts gehandicaptenzorg / bijzondere tandheelkunde
- Cosmetisch tandarts

**NIET** opnemen:
- Tandartsassistent / Preventieassistent
- Baliemedewerker / Receptionist
- Mondhygiënist
- Praktijkmanager
- Tandtechnicus / Tandprotheticus
- Stagiair

## Data format

Elk vacature-object in `data/vacatures.json`:

```json
{
  "id": "knmt-tandarts-rotterdam-zuid",
  "titel": "Tandarts Rotterdam-Zuid",
  "praktijk": "Dental Clinics Rotterdam",
  "stad": "Rotterdam",
  "provincie": "Zuid-Holland",
  "lat": 51.9244,
  "lng": 4.4777,
  "specialisme": "Algemeen Tandarts",
  "uren": "24-40 uur",
  "dienstverband": "Loondienst/ZZP",
  "salarisType": "vast",
  "salarisMin": 5000,
  "salarisMax": 9000,
  "salarisLabel": "€5.000 - €9.000/mnd",
  "beschrijving": "Uitgebreide beschrijving in het Nederlands...",
  "eisen": ["BIG-registratie", "Minimaal 2 jaar ervaring"],
  "voordelen": ["Pensioenregeling", "Nascholingsbudget"],
  "bron": "KNMT",
  "bronUrl": "https://knmt.nl/vacatures/tandarts-rotterdam-zuid",
  "datum": "2026-04-08",
  "actief": true,
  "uitgelicht": false
}
```

### Geldige waarden

**specialisme**: `Algemeen Tandarts` | `Implantoloog` | `Endodontoloog` | `Orthodontist` | `Parodontoloog` | `Kaakchirurg` | `Kindertandarts` | `Prosthodontist` | `Tandarts Gehandicaptenzorg` | `Cosmetisch Tandarts`

**dienstverband**: `Loondienst` | `ZZP` | `Loondienst/ZZP` | `Parttime` | `Fulltime` | `In overleg`

**salarisType**: `vast` | `percentage` | `nvt`

**provincie**: `Noord-Holland` | `Zuid-Holland` | `Utrecht` | `Gelderland` | `Noord-Brabant` | `Limburg` | `Overijssel` | `Flevoland` | `Groningen` | `Friesland` | `Drenthe` | `Zeeland` | `Onbekend`

### bronUrl — CRUCIAAL

De `bronUrl` moet ALTIJD naar de specifieke vacaturepagina wijzen, NIET naar de homepage.

## Cron Setup

```bash
# Dagelijks om 8:00 — unified scraper + Claude handmatige taken
0 8 * * * cd /Users/macminion/Vac/tandarts-vacatures && npx tsx scripts/scrape-all.ts --enrich=50 && claude -p "Lees CLAUDE.md en voer de post-scrape taken uit: verrijk Onbekend-steden, check secundaire bronnen, kies uitgelichte vacatures, markeer verlopen."
```

Handmatig:
```bash
cd /Users/macminion/Vac/tandarts-vacatures
npx tsx scripts/scrape-all.ts --enrich=50
claude -p "Lees CLAUDE.md en voer de post-scrape taken uit."
```
