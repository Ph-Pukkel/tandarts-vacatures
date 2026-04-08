# TandartsBanen.nl — Alle tandarts vacatures in Nederland

Professionele vacaturesite die alle tandarts posities in Nederland aggregeert. Zoekbaar op afstand, specialisme, salaris (vast én percentage), provincie en dienstverband.

## Starten

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- **88+ vacatures** van 24+ bronnen (ketens, platforms, bemiddelingsbureaus)
- **Salaris filter** — filter op vast salaris (€/mnd) of percentage van omzet (ZZP)
- **Afstand zoeken** — typ je stad, kies radius (10-150 km), sorteer op dichtstbij
- **10 specialismen** — van Algemeen Tandarts tot Implantoloog en Kaakchirurg
- **Alle 12 provincies** vertegenwoordigd
- **Uitgelichte vacatures** — topposities gemarkeerd
- **Responsive** — sidebar filters op desktop, opvouwbaar op mobiel
- **Dagelijks bijgewerkt** via Claude CLI cron job

## Bronnen (26+)

### Vacatureplatforms
KNMT · Indeed · Nationale Vacaturebank · MondzorgVacatures · Dentaljob · JouwMondzorgJob · Mondzorgbaan

### Bemiddelingsbureaus
Talent voor Tanden · Care Force · Dental Care Professionals · Dental Hero

### Tandartsketens (24)
Dental Clinics · Colosseum Dental · Fresh Tandartsen · Prime Dental Alliance · Dental365 · Lassus Tandartsen · BGB Tandartsen · Tandarts Today · DentalZorg · PUUR Mondzorg · GAEV Dental · Clinias · Denteam · De Tandartsengroep · Mondzorggilde · TCN · Vitadent · De Tandartsenkliniek · Team Tandartsen · Ortho Center · TopMondzorg · MKA Groep · Corus Dental · Europe Medicare

Volledige bronnenlijst met URLs: `data/bronnen.json`

## Dagelijkse Updates (Claude CLI)

```bash
# Handmatig
claude -p "Lees CLAUDE.md en voer de dagelijkse vacature-update uit."

# Automatisch via crontab (dagelijks 8:00)
0 8 * * * cd /Users/macminion/Vac/tandarts-vacatures && claude -p "Lees CLAUDE.md en voer de dagelijkse vacature-update uit."
```

## Tech Stack

- Next.js 16 (App Router, Turbopack)
- Tailwind CSS v4
- TypeScript
- Lucide React icons
- JSON-based data (geen externe database)

## Projectstructuur

```
data/vacatures.json      # Alle vacatures (door Claude CLI bijgewerkt)
data/bronnen.json        # Alle bronnen met URLs (referentie voor cron)
src/app/page.tsx          # Hoofdpagina
src/components/           # Header, Filters, VacatureCard, StatsBar, etc.
src/lib/types.ts          # Types (incl. SalarisType)
src/lib/geo.ts            # 70+ NL steden met coördinaten + haversine
src/lib/vacatures.ts      # Filter-, sorteer- en statistieklogica
CLAUDE.md                 # Instructies voor Claude CLI cron job
```
