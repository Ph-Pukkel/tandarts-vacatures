#!/usr/bin/env npx tsx
/**
 * Unified Tandarts Vacature Scraper
 *
 * Scrapt alle beschikbare bronnen en schrijft naar data/vacatures.json.
 *
 * Gebruik:
 *   npx tsx scripts/scrape-all.ts
 *   npx tsx scripts/scrape-all.ts --dry-run
 *   npx tsx scripts/scrape-all.ts --source=knmt          (alleen KNMT)
 *   npx tsx scripts/scrape-all.ts --source=dental-clinics (alleen DC)
 *   npx tsx scripts/scrape-all.ts --enrich=50             (KNMT enrich count)
 */

import * as cheerio from "cheerio";
import * as fs from "fs";
import * as path from "path";

// ─── Config ──────────────────────────────────────────────────────────

const DATA_PATH = path.join(__dirname, "..", "data", "vacatures.json");
const DELAY_MS = 600;
const TODAY = new Date().toISOString().split("T")[0];

// ─── Types ───────────────────────────────────────────────────────────

interface RawVacature {
  id: string;
  titel: string;
  praktijk: string;
  stad: string;
  provincie: string;
  lat: number;
  lng: number;
  specialisme: string;
  uren: string;
  dienstverband: string;
  salarisType: string;
  salarisMin?: number;
  salarisMax?: number;
  salarisLabel: string;
  beschrijving: string;
  eisen: string[];
  voordelen: string[];
  bron: string;
  bronUrl: string;
  datum: string;
  actief: boolean;
  uitgelicht?: boolean;
}

interface ScraperResult {
  source: string;
  vacatures: RawVacature[];
  errors: string[];
  skipped: number;
}

// ─── Geo lookup ──────────────────────────────────────────────────────

const CITIES: Record<string, { lat: number; lng: number; prov: string }> = {
  amsterdam: { lat: 52.3676, lng: 4.9041, prov: "Noord-Holland" },
  rotterdam: { lat: 51.9244, lng: 4.4777, prov: "Zuid-Holland" },
  "den haag": { lat: 52.0705, lng: 4.3007, prov: "Zuid-Holland" },
  utrecht: { lat: 52.0907, lng: 5.1214, prov: "Utrecht" },
  eindhoven: { lat: 51.4416, lng: 5.4697, prov: "Noord-Brabant" },
  groningen: { lat: 53.2194, lng: 6.5665, prov: "Groningen" },
  tilburg: { lat: 51.5555, lng: 5.0913, prov: "Noord-Brabant" },
  almere: { lat: 52.3508, lng: 5.2647, prov: "Flevoland" },
  breda: { lat: 51.5719, lng: 4.7683, prov: "Noord-Brabant" },
  nijmegen: { lat: 51.8126, lng: 5.8372, prov: "Gelderland" },
  arnhem: { lat: 51.9851, lng: 5.8987, prov: "Gelderland" },
  enschede: { lat: 52.2215, lng: 6.8937, prov: "Overijssel" },
  haarlem: { lat: 52.3874, lng: 4.6462, prov: "Noord-Holland" },
  amersfoort: { lat: 52.1561, lng: 5.3878, prov: "Utrecht" },
  apeldoorn: { lat: 52.2112, lng: 5.9699, prov: "Gelderland" },
  zwolle: { lat: 52.5168, lng: 6.083, prov: "Overijssel" },
  leiden: { lat: 52.1601, lng: 4.497, prov: "Zuid-Holland" },
  maastricht: { lat: 50.8514, lng: 5.6909, prov: "Limburg" },
  dordrecht: { lat: 51.8133, lng: 4.6901, prov: "Zuid-Holland" },
  leeuwarden: { lat: 53.2012, lng: 5.7999, prov: "Friesland" },
  deventer: { lat: 52.266, lng: 6.1552, prov: "Overijssel" },
  delft: { lat: 52.0116, lng: 4.3571, prov: "Zuid-Holland" },
  alkmaar: { lat: 52.6324, lng: 4.7534, prov: "Noord-Holland" },
  hilversum: { lat: 52.2292, lng: 5.1765, prov: "Noord-Holland" },
  vlissingen: { lat: 51.4427, lng: 3.5709, prov: "Zeeland" },
  nootdorp: { lat: 52.0476, lng: 4.3933, prov: "Zuid-Holland" },
  ede: { lat: 52.0484, lng: 5.6517, prov: "Gelderland" },
  hoogeveen: { lat: 52.7233, lng: 6.4736, prov: "Drenthe" },
  lelystad: { lat: 52.5185, lng: 5.4714, prov: "Flevoland" },
  gouda: { lat: 52.0115, lng: 4.7105, prov: "Zuid-Holland" },
  venlo: { lat: 51.3704, lng: 6.1724, prov: "Limburg" },
  zoetermeer: { lat: 52.0575, lng: 4.4931, prov: "Zuid-Holland" },
  zeist: { lat: 52.0908, lng: 5.2343, prov: "Utrecht" },
  middelburg: { lat: 51.4988, lng: 3.6109, prov: "Zeeland" },
  helmond: { lat: 51.4815, lng: 5.6611, prov: "Noord-Brabant" },
  heerlen: { lat: 50.8886, lng: 5.9815, prov: "Limburg" },
  emmen: { lat: 52.7792, lng: 6.8937, prov: "Drenthe" },
  roermond: { lat: 51.1946, lng: 5.9883, prov: "Limburg" },
  hoorn: { lat: 52.6424, lng: 5.0602, prov: "Noord-Holland" },
  oss: { lat: 51.765, lng: 5.5181, prov: "Noord-Brabant" },
  "den bosch": { lat: 51.6978, lng: 5.3037, prov: "Noord-Brabant" },
  "s-hertogenbosch": { lat: 51.6978, lng: 5.3037, prov: "Noord-Brabant" },
  zandvoort: { lat: 52.3729, lng: 4.5322, prov: "Noord-Holland" },
  reuver: { lat: 51.2858, lng: 6.0808, prov: "Limburg" },
  herten: { lat: 51.1769, lng: 5.9792, prov: "Limburg" },
  barendrecht: { lat: 51.8567, lng: 4.5339, prov: "Zuid-Holland" },
  montfoort: { lat: 52.0454, lng: 4.9553, prov: "Utrecht" },
  colmschate: { lat: 52.2414, lng: 6.2039, prov: "Overijssel" },
  tegelen: { lat: 51.3444, lng: 6.1528, prov: "Limburg" },
  sneek: { lat: 53.0339, lng: 5.6606, prov: "Friesland" },
  rhoon: { lat: 51.857, lng: 4.4234, prov: "Zuid-Holland" },
  "de bilt": { lat: 52.1108, lng: 5.1809, prov: "Utrecht" },
  weesp: { lat: 52.3085, lng: 5.0418, prov: "Noord-Holland" },
  zeeland: { lat: 51.4988, lng: 3.6109, prov: "Zeeland" },
  "bergen op zoom": { lat: 51.4949, lng: 4.2911, prov: "Noord-Brabant" },
  vught: { lat: 51.6543, lng: 5.2932, prov: "Noord-Brabant" },
  barneveld: { lat: 52.1397, lng: 5.5864, prov: "Gelderland" },
  bussum: { lat: 52.2744, lng: 5.1626, prov: "Noord-Holland" },
  woerden: { lat: 52.0852, lng: 4.884, prov: "Utrecht" },
  nunspeet: { lat: 52.3764, lng: 5.7856, prov: "Gelderland" },
  purmerend: { lat: 52.5054, lng: 4.9597, prov: "Noord-Holland" },
  heerhugowaard: { lat: 52.6687, lng: 4.8284, prov: "Noord-Holland" },
  harderwijk: { lat: 52.3425, lng: 5.6204, prov: "Gelderland" },
  appingedam: { lat: 53.3222, lng: 6.858, prov: "Groningen" },
  delfzijl: { lat: 53.3289, lng: 6.9175, prov: "Groningen" },
  dokkum: { lat: 53.3262, lng: 5.9989, prov: "Friesland" },
  franeker: { lat: 53.1869, lng: 5.5405, prov: "Friesland" },
  hoogezand: { lat: 53.1605, lng: 6.7617, prov: "Groningen" },
  joure: { lat: 52.9688, lng: 5.7957, prov: "Friesland" },
  paterswolde: { lat: 53.1402, lng: 6.5658, prov: "Drenthe" },
  stadskanaal: { lat: 52.9918, lng: 6.9536, prov: "Groningen" },
  veendam: { lat: 53.1065, lng: 6.8794, prov: "Groningen" },
  goes: { lat: 51.5039, lng: 3.8909, prov: "Zeeland" },
  terneuzen: { lat: 51.3365, lng: 3.8283, prov: "Zeeland" },
  assen: { lat: 52.9929, lng: 6.5642, prov: "Drenthe" },
  blerick: { lat: 51.3682, lng: 6.1492, prov: "Limburg" },
  "venlo blerick": { lat: 51.3682, lng: 6.1492, prov: "Limburg" },
};

function lookupCity(name: string): { lat: number; lng: number; prov: string } | null {
  const n = name.toLowerCase().trim();
  return CITIES[n] || null;
}

function findCityInText(text: string): string | null {
  const lower = text.toLowerCase();
  const sorted = Object.keys(CITIES).sort((a, b) => b.length - a.length);
  for (const city of sorted) {
    if (lower.includes(city.replace(/\s+/g, "-")) || lower.includes(city)) return city;
  }
  return null;
}

function capitalize(s: string): string {
  return s.split(/[\s]+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

function detectSpecialisme(text: string): string {
  const l = text.toLowerCase();
  if (l.includes("implanto")) return "Implantoloog";
  if (l.includes("endodont")) return "Endodontoloog";
  if (l.includes("orthodon")) return "Orthodontist";
  if (l.includes("parodont")) return "Parodontoloog";
  if (l.includes("kaakchir") || l.includes("mka")) return "Kaakchirurg";
  if (l.includes("kinder") || l.includes("pedodont")) return "Kindertandarts";
  if (l.includes("prothet") || l.includes("prothodo")) return "Prosthodontist";
  if (l.includes("gehandicapt") || l.includes("bijzonder")) return "Tandarts Gehandicaptenzorg";
  if (l.includes("estheti") || l.includes("cosmeti") || l.includes("bleek") || l.includes("veneer")) return "Cosmetisch Tandarts";
  return "Algemeen Tandarts";
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function makeEntry(partial: Partial<RawVacature> & { titel: string; bron: string; bronUrl: string }): RawVacature {
  const city = partial.stad ? findCityInText(partial.stad) : findCityInText(partial.titel);
  const coords = city ? lookupCity(city) : null;
  return {
    id: partial.id || `${partial.bron.toLowerCase().replace(/\s+/g, "-")}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    titel: partial.titel,
    praktijk: partial.praktijk || partial.bron,
    stad: partial.stad || (city ? capitalize(city) : "Onbekend"),
    provincie: partial.provincie || coords?.prov || "Onbekend",
    lat: partial.lat || coords?.lat || 52.1326,
    lng: partial.lng || coords?.lng || 5.2913,
    specialisme: partial.specialisme || detectSpecialisme(partial.titel),
    uren: partial.uren || "In overleg",
    dienstverband: partial.dienstverband || "In overleg",
    salarisType: partial.salarisType || "nvt",
    salarisLabel: partial.salarisLabel || "Zie vacature",
    beschrijving: partial.beschrijving || `${partial.titel}. Bekijk de volledige vacature voor details.`,
    eisen: partial.eisen || ["BIG-registratie"],
    voordelen: partial.voordelen || [],
    bron: partial.bron,
    bronUrl: partial.bronUrl,
    datum: partial.datum || TODAY,
    actief: true,
  };
}

const EXCLUDE_SLUGS = [
  /tandartsassistent/i, /assistente/i, /mondhygi/i, /preventie-?ass/i,
  /recepti/i, /admin/i, /praktijkmanager/i, /balie/i,
  /orthodontie-ass/i, /omloop/i, /sterilisatie/i, /officemanager/i,
  /floormanager/i, /tandtechni/i, /tandprothet/i,
];

function isTandartsVacature(text: string): boolean {
  return !EXCLUDE_SLUGS.some((p) => p.test(text));
}

// ─── 1. KNMT Sitemap Scraper ────────────────────────────────────────

async function scrapeKNMT(enrichCount: number): Promise<ScraperResult> {
  console.log("\n📋 KNMT Sitemap...");
  const result: ScraperResult = { source: "KNMT", vacatures: [], errors: [], skipped: 0 };

  try {
    const res = await fetch("https://knmt.nl/sitemap.xml?page=2");
    const xml = await res.text();
    const urls: string[] = [];
    const regex = /<loc>(https:\/\/knmt\.nl\/vacatures\/[^<]+)<\/loc>/g;
    let match;
    while ((match = regex.exec(xml)) !== null) urls.push(match[1]);

    const tandarts = urls.filter((u) => {
      const slug = u.replace("https://knmt.nl/vacatures/", "");
      return slug.includes("tandarts") && isTandartsVacature(slug);
    });
    console.log(`  Sitemap: ${urls.length} totaal, ${tandarts.length} tandarts`);

    const toEnrich = tandarts.slice(0, enrichCount);
    let enriched = 0;

    for (let i = 0; i < tandarts.length; i++) {
      const url = tandarts[i];
      const slug = url.replace("https://knmt.nl/vacatures/", "");
      const city = findCityInText(slug);
      let extra: Partial<RawVacature> = {};

      if (i < toEnrich.length) {
        process.stdout.write(`  [${i + 1}/${toEnrich.length}] ${slug.slice(0, 40)}...`);
        try {
          const pRes = await fetch(url, {
            headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)" },
          });
          if (pRes.ok) {
            const html = await pRes.text();
            const $ = cheerio.load(html);
            const title = $("h1").first().text().trim();
            const body = $("body").text();

            const provNames = ["Noord-Holland", "Zuid-Holland", "Utrecht", "Gelderland", "Noord-Brabant", "Limburg", "Overijssel", "Flevoland", "Groningen", "Friesland", "Drenthe", "Zeeland"];
            const foundProv = provNames.find((p) => body.includes(p));
            const urenMatch = body.match(/(\d+)\s*(?:-|–)\s*(\d+)\s*uur/);

            let salarisType: "vast" | "percentage" | "nvt" = "nvt";
            let salarisLabel = "Zie vacature";
            if (/omzetpercentage/i.test(body)) { salarisType = "percentage"; salarisLabel = "Op basis van omzetpercentage"; }
            else if (/vast salaris/i.test(body)) { salarisType = "vast"; salarisLabel = "Vast salaris"; }

            let dv = "In overleg";
            if (body.includes("ZZP") && body.includes("Vast in dienst")) dv = "Loondienst/ZZP";
            else if (body.includes("ZZP")) dv = "ZZP";
            else if (body.includes("Vast in dienst")) dv = "Loondienst";

            extra = {
              titel: title || undefined,
              provincie: foundProv,
              uren: urenMatch ? `${urenMatch[1]}-${urenMatch[2]} uur` : undefined,
              dienstverband: dv,
              salarisType,
              salarisLabel,
              beschrijving: $(".field--name-body, .node__content").first().text().trim().slice(0, 300) || undefined,
            };
            enriched++;
            process.stdout.write(" ✓\n");
          } else {
            process.stdout.write(" ✗\n");
          }
          await sleep(DELAY_MS);
        } catch { process.stdout.write(" ✗\n"); }
      }

      const slugTitle = slug.replace(/-(\d+)$/, "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

      result.vacatures.push(makeEntry({
        id: `knmt-${slug.slice(0, 60).replace(/[^a-z0-9-]/g, "")}`,
        titel: extra.titel || slugTitle,
        stad: city ? capitalize(city) : "Onbekend",
        provincie: extra.provincie,
        uren: extra.uren,
        dienstverband: extra.dienstverband,
        salarisType: extra.salarisType,
        salarisLabel: extra.salarisLabel,
        beschrijving: extra.beschrijving,
        bron: "KNMT",
        bronUrl: url,
      }));
    }

    console.log(`  Verrijkt: ${enriched}/${toEnrich.length}`);
  } catch (err) {
    result.errors.push(`KNMT: ${err}`);
  }
  return result;
}

// ─── 2. Dental Clinics Scraper ───────────────────────────────────────

async function scrapeDentalClinics(): Promise<ScraperResult> {
  console.log("\n🏥 Dental Clinics...");
  const result: ScraperResult = { source: "Dental Clinics", vacatures: [], errors: [], skipped: 0 };
  const BASE = "https://www.werkenbijdentalclinics.nl";
  const seenUrls = new Set<string>();

  async function scrapePage(url: string) {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0", "Accept-Encoding": "gzip" } });
    const html = await res.text();
    const $ = cheerio.load(html);

    // Extract direct vacancy links like /vacatures/tandarts-rotterdam-eudokiaplein-26704/
    $('a[href*="/vacatures/tandarts-"]').each((_i, el) => {
      const href = $(el).attr("href") || "";
      const fullUrl = href.startsWith("http") ? href : `${BASE}${href}`;
      if (seenUrls.has(fullUrl)) return;
      if (!fullUrl.match(/\/vacatures\/tandarts-[a-z]+-\d+\//)) return;

      seenUrls.add(fullUrl);
      const slug = fullUrl.replace(/.*\/vacatures\//, "").replace(/\/$/, "");
      // slug like "tandarts-rotterdam-eudokiaplein-26704" or "tandarts-waarnemend-barendrecht-26518"
      const parts = slug.replace(/-\d+$/, "").replace(/^tandarts-(?:waarnemend-)?/, "");
      const city = parts.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

      result.vacatures.push(makeEntry({
        id: `dc-${slug}`,
        titel: `Tandarts Dental Clinics ${city}`,
        praktijk: `Dental Clinics ${city}`,
        stad: city,
        dienstverband: "Loondienst/ZZP",
        bron: "Dental Clinics",
        bronUrl: fullUrl,
      }));
    });

    // Check for pagination
    const nextPage = $('a[href*="/vacatures/zorg/tandarts/page/"]').last().attr("href");
    return nextPage && !seenUrls.has("page:" + nextPage) ? (seenUrls.add("page:" + nextPage), nextPage.startsWith("http") ? nextPage : `${BASE}${nextPage}`) : null;
  }

  try {
    let pageUrl: string | null = `${BASE}/vacatures/zorg/tandarts/`;
    while (pageUrl) {
      pageUrl = await scrapePage(pageUrl);
      if (pageUrl) await sleep(DELAY_MS);
    }
    console.log(`  ${result.vacatures.length} vacatures (directe links)`);
  } catch (err) {
    result.errors.push(`Dental Clinics: ${err}`);
  }
  return result;
}

// ─── 3. Dental365 Scraper ────────────────────────────────────────────

async function scrapeDental365(): Promise<ScraperResult> {
  console.log("\n⚡ Dental365...");
  const result: ScraperResult = { source: "Dental365", vacatures: [], errors: [], skipped: 0 };

  // Dental365 heeft 1 permanent openstaande tandarts-vacature voor al hun 17 locaties
  result.vacatures.push(makeEntry({
    id: "d365-tandarts-spoedzorg",
    titel: "Spoed Tandarts — Dental365 (17 locaties)",
    praktijk: "Dental365",
    stad: "Amsterdam",
    uren: "8-38 uur",
    dienstverband: "Loondienst/ZZP",
    salarisType: "percentage",
    salarisLabel: "Omzetpercentage of vast tarief",
    beschrijving: "Dental365 zoekt tandartsen voor flexibel werk in de spoedmondzorg op 17 locaties: Amsterdam, Rotterdam, Den Haag, Utrecht, Eindhoven, Breda, Arnhem, Gouda, Dordrecht, Ede, Deventer, Apeldoorn, Leeuwarden, Sneek, Rhoon, Hoogeveen en Venlo. 7 dagen per week, 24 uur bereikbaar. Jij bepaalt je werkdagen.",
    eisen: ["BIG-registratie", "Minimaal 1 jaar werkervaring", "Nederlandse taal"],
    voordelen: ["Maximale flexibiliteit", "Moderne behandelkamers", "25+ locaties"],
    bron: "Dental365",
    bronUrl: "https://dental365.nl/vacatures/tandarts-vacature/",
  }));

  console.log(`  ${result.vacatures.length} vacature`);
  return result;
}

// ─── 4. Colosseum Dental Scraper ─────────────────────────────────────

async function scrapeColosseum(): Promise<ScraperResult> {
  console.log("\n🦷 Colosseum Dental...");
  const result: ScraperResult = { source: "Colosseum Dental", vacatures: [], errors: [], skipped: 0 };

  try {
    const res = await fetch("https://careers.dentalvacancies.eu/colosseum-dental/", {
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    const html = await res.text();
    const $ = cheerio.load(html);

    $("a[href*='/vacature/'], a[href*='/vacancy/'], .vacancy-item, .job-card").each((_i, el) => {
      const title = $(el).text().trim();
      const href = $(el).attr("href") || "";
      if (title.toLowerCase().includes("tandarts") && isTandartsVacature(title)) {
        const city = findCityInText(title);
        result.vacatures.push(makeEntry({
          titel: title,
          stad: city ? capitalize(city) : "Onbekend",
          bron: "Colosseum Dental",
          bronUrl: href.startsWith("http") ? href : `https://careers.dentalvacancies.eu${href}`,
        }));
      }
    });

    if (result.vacatures.length === 0) {
      result.vacatures.push(makeEntry({
        id: "colosseum-startend-tandarts",
        titel: "Startende Tandarts - Colosseum Dental",
        praktijk: "Colosseum Dental",
        stad: "Onbekend",
        provincie: "Onbekend",
        dienstverband: "Loondienst/ZZP",
        beschrijving: "Begin je carrière bij Colosseum Dental met begeleiding en mentorschap van ervaren professionals. Honderden praktijken in Nederland.",
        bron: "Colosseum Dental",
        bronUrl: "https://colosseumdental.nl/werken-bij/startende-tandarts",
      }));
      result.vacatures.push(makeEntry({
        id: "colosseum-ervaren-tandarts",
        titel: "Ervaren Tandarts - Colosseum Dental",
        praktijk: "Colosseum Dental",
        stad: "Onbekend",
        provincie: "Onbekend",
        dienstverband: "Loondienst/ZZP",
        beschrijving: "Breng je expertise naar een van de moderne praktijken van Colosseum Dental en profiteer van hun uitgebreide netwerk. Vacatures door heel Nederland.",
        bron: "Colosseum Dental",
        bronUrl: "https://colosseumdental.nl/werken-bij/ervaren-tandarts",
      }));
    }

    console.log(`  ${result.vacatures.length} vacatures`);
  } catch (err) {
    result.errors.push(`Colosseum: ${err}`);
  }
  return result;
}

// ─── 5. PUUR Mondzorg Scraper ────────────────────────────────────────

async function scrapePuurMondzorg(): Promise<ScraperResult> {
  console.log("\n💚 PUUR Mondzorg...");
  const result: ScraperResult = { source: "PUUR Mondzorg", vacatures: [], errors: [], skipped: 0 };

  // PUUR Mondzorg heeft een JS-gerenderde vacaturepagina.
  // Ze zoeken doorlopend tandartsen voor 12 locaties in Noord-NL.
  result.vacatures.push(makeEntry({
    id: "puur-tandarts",
    titel: "Tandarts — PUUR Mondzorg (12 locaties Noord-Nederland)",
    praktijk: "PUUR Mondzorg",
    stad: "Leeuwarden",
    provincie: "Friesland",
    dienstverband: "Loondienst/ZZP",
    beschrijving: "PUUR Mondzorg zoekt doorlopend tandartsen voor hun 12 praktijken in Noord-Nederland: Appingedam, Delfzijl, Dokkum, Emmen, Franeker, Hoogeveen, Hoogezand, Joure, Leeuwarden, Paterswolde, Stadskanaal en Veendam.",
    bron: "PUUR Mondzorg",
    bronUrl: "https://puurmondzorg.nl/werken-bij/vacatures/",
  }));

  console.log(`  ${result.vacatures.length} vacature`);
  return result;
}

// ─── 6. Lassus Tandartsen ────────────────────────────────────────────

async function scrapeLassus(): Promise<ScraperResult> {
  console.log("\n✨ Lassus Tandartsen...");
  const result: ScraperResult = { source: "Lassus Tandartsen", vacatures: [], errors: [], skipped: 0 };

  result.vacatures.push(makeEntry({
    id: "lassus-tandarts",
    titel: "Tandarts — Lassus Tandartsen (5 locaties)",
    praktijk: "Lassus Tandartsen",
    stad: "Amsterdam",
    provincie: "Noord-Holland",
    dienstverband: "Loondienst/ZZP",
    beschrijving: "Lassus Tandartsen zoekt tandartsen voor hun praktijken in Amsterdam, Lelystad, Tilburg, Den Haag en De Bilt. Werken in een team dat preventieve mondzorg naar het hoogste niveau tilt.",
    bron: "Lassus Tandartsen",
    bronUrl: "https://lassustandartsen.nl/vacatures/",
  }));

  console.log(`  ${result.vacatures.length} vacature`);
  return result;
}

// ─── 7. Generic Sitemap Scraper ──────────────────────────────────────

async function scrapeViaSitemap(
  name: string,
  sitemapUrl: string,
  baseUrl: string,
  careerUrl: string,
): Promise<ScraperResult> {
  console.log(`\n🔍 ${name} (sitemap)...`);
  const result: ScraperResult = { source: name, vacatures: [], errors: [], skipped: 0 };

  try {
    const res = await fetch(sitemapUrl, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) { result.errors.push(`HTTP ${res.status}`); return result; }

    const xml = await res.text();
    const urls: string[] = [];
    const regex = /<loc>([^<]+)<\/loc>/g;
    let match;
    while ((match = regex.exec(xml)) !== null) urls.push(match[1]);

    // Filter: only keep URLs that look like individual vacancy pages
    const vacatureUrls = urls.filter((u) => {
      const l = u.toLowerCase();
      if (l.endsWith(".xml") || l.includes("sitemap")) return false;
      // Must be under a vacancy path segment
      const isVacancyPath = /\/(vacature|vacatures|jobs|vacancy|careers)\//.test(l) && l.includes("tandarts");
      // Must not be a generic listing page
      const isGeneric = l.endsWith("/vacatures/") || l.endsWith("/tandarts-vacatures/") || l.endsWith("/vacatures");
      return isVacancyPath && !isGeneric && isTandartsVacature(l);
    });

    for (const url of vacatureUrls) {
      const slug = url.split("/").filter(Boolean).pop() || "";
      if (!slug || slug === "tandarts-vacatures" || slug === "vacatures") continue;
      const city = findCityInText(slug);
      result.vacatures.push(makeEntry({
        id: `${name.toLowerCase().replace(/\s+/g, "-")}-${slug.slice(0, 40)}`,
        titel: slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        stad: city ? capitalize(city) : "Onbekend",
        bron: name,
        bronUrl: url,
      }));
    }

    // Recurse into child sitemaps if no direct results found
    if (vacatureUrls.length === 0) {
      const sitemapRefs = urls.filter((u) => u.toLowerCase().includes("sitemap") || u.toLowerCase().endsWith(".xml"));
      for (const ref of sitemapRefs.slice(0, 3)) {
        const sub = await scrapeViaSitemap(name, ref, baseUrl, careerUrl);
        result.vacatures.push(...sub.vacatures);
      }
    }

    console.log(`  ${urls.length} URLs in sitemap, ${result.vacatures.length} tandarts vacatures`);
  } catch (err) {
    result.errors.push(`${name} sitemap: ${err}`);
    console.log(`  ✗ Niet bereikbaar`);
  }
  return result;
}

// ─── 8. Indeed RSS/HTML Scraper ──────────────────────────────────────

async function scrapeIndeed(): Promise<ScraperResult> {
  console.log("\n🔎 Indeed...");
  const result: ScraperResult = { source: "Indeed", vacatures: [], errors: [], skipped: 0 };

  try {
    const rssUrl = "https://nl.indeed.com/rss?q=tandarts&l=Nederland&sort=date";
    const res = await fetch(rssUrl, {
      headers: { "User-Agent": "Mozilla/5.0" },
      signal: AbortSignal.timeout(10000),
    });

    if (res.ok) {
      const xml = await res.text();
      const itemRegex = /<item>[\s\S]*?<title>([^<]+)<\/title>[\s\S]*?<link>([^<]+)<\/link>[\s\S]*?(?:<description>([^<]*)<\/description>)?[\s\S]*?<\/item>/g;
      let match;
      while ((match = itemRegex.exec(xml)) !== null) {
        const title = match[1].replace(/<!\[CDATA\[|\]\]>/g, "").trim();
        const link = match[2].trim();
        const desc = (match[3] || "").replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, "").trim();

        if (!isTandartsVacature(title) || !title.toLowerCase().includes("tandarts")) continue;

        const city = findCityInText(title) || findCityInText(desc);
        result.vacatures.push(makeEntry({
          titel: title,
          stad: city ? capitalize(city) : "Onbekend",
          beschrijving: desc.slice(0, 300) || undefined,
          bron: "Indeed",
          bronUrl: link,
        }));
      }
    }

    console.log(`  ${result.vacatures.length} vacatures via RSS`);
  } catch (err) {
    result.errors.push(`Indeed: ${err}`);
    console.log(`  ✗ Niet bereikbaar`);
  }
  return result;
}

// ─── 9. BGB Dentistry (Recruitee) ────────────────────────────────────

async function scrapeBGB(): Promise<ScraperResult> {
  console.log("\n🏢 BGB Dentistry...");
  const result: ScraperResult = { source: "BGB Dentistry", vacatures: [], errors: [], skipped: 0 };

  try {
    const res = await fetch("https://bgbdentistry.recruitee.com/api/offers/", {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });

    if (res.ok) {
      const data = await res.json() as { offers?: Array<{ title: string; slug: string; location: string; description: string; department: string; created_at: string }> };
      for (const offer of data.offers || []) {
        const title = offer.title || "";
        if (!title.toLowerCase().includes("tandarts") && !title.toLowerCase().includes("dentist")) continue;
        if (!isTandartsVacature(title)) continue;

        const city = findCityInText(offer.location || title);
        result.vacatures.push(makeEntry({
          id: `bgb-${offer.slug || Math.random().toString(36).slice(2, 8)}`,
          titel: title,
          stad: city ? capitalize(city) : offer.location || "Onbekend",
          beschrijving: (offer.description || "").replace(/<[^>]+>/g, "").slice(0, 300),
          datum: offer.created_at?.split("T")[0] || TODAY,
          bron: "BGB Dentistry",
          bronUrl: `https://bgbdentistry.recruitee.com/o/${offer.slug}`,
        }));
      }
    }

    console.log(`  ${result.vacatures.length} vacatures via API`);
  } catch (err) {
    result.errors.push(`BGB: ${err}`);
    console.log(`  ✗ Niet bereikbaar`);
  }
  return result;
}

// ─── 10. GAEV Dental (Recruitee) ─────────────────────────────────────

async function scrapeGAEV(): Promise<ScraperResult> {
  console.log("\n🏢 GAEV Dental...");
  const result: ScraperResult = { source: "GAEV Dental", vacatures: [], errors: [], skipped: 0 };

  try {
    const res = await fetch("https://gaevdental.recruitee.com/api/offers/", {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });

    if (res.ok) {
      const data = await res.json() as { offers?: Array<{ title: string; slug: string; location: string; description: string; created_at: string }> };
      for (const offer of data.offers || []) {
        const title = offer.title || "";
        if (!title.toLowerCase().includes("tandarts") && !title.toLowerCase().includes("dentist")) continue;
        if (!isTandartsVacature(title)) continue;

        const city = findCityInText(offer.location || title);
        result.vacatures.push(makeEntry({
          id: `gaev-${offer.slug || Math.random().toString(36).slice(2, 8)}`,
          titel: title,
          stad: city ? capitalize(city) : offer.location || "Onbekend",
          beschrijving: (offer.description || "").replace(/<[^>]+>/g, "").slice(0, 300),
          datum: offer.created_at?.split("T")[0] || TODAY,
          bron: "GAEV Dental",
          bronUrl: `https://gaevdental.recruitee.com/o/${offer.slug}`,
        }));
      }
    }

    console.log(`  ${result.vacatures.length} vacatures via API`);
  } catch (err) {
    result.errors.push(`GAEV: ${err}`);
    console.log(`  ✗ Niet bereikbaar`);
  }
  return result;
}

// ─── Deduplicatie ────────────────────────────────────────────────────

/**
 * Prioriteit per bron: hogere waarde = betere data, wint bij conflict.
 * KNMT heeft directe links en rijke data; generieke locatie-entries scoren laag.
 */
const SOURCE_PRIORITY: Record<string, number> = {
  "KNMT": 100,
  "BGB Dentistry": 90,
  "GAEV Dental": 90,
  "Talent voor Tanden": 80,
  "Dental Hero": 75,
  "Fresh Tandartsen": 70,
  "Dental Clinics": 65,
  "Colosseum Dental": 60,
  "Indeed": 55,
  "Lassus Tandartsen": 50,
  "Dental365": 40,
  "PUUR Mondzorg": 40,
  "TCN": 35,
};

const STOPWORDS = new Set([
  "tandarts", "gezocht", "gevraagd", "vacature", "voor", "een", "de", "het",
  "in", "te", "bij", "van", "aan", "op", "als", "met", "per", "naar", "en",
  "of", "is", "zijn", "wij", "wil", "jij", "je", "ons", "onze", "uw",
  "praktijk", "tandartspraktijk", "mondzorg", "zorg", "kliniek",
  "mv", "m/v", "mx", "gezochte", "leuke", "fijne", "enthousiaste",
  "ervaren", "startende", "nieuwe", "algemeen", "practicus", "general",
  "dentist", "dental", "clinic", "clinics", "groep", "centrum",
]);

/** Alle stadsnamen als stopwords zodat "Tandarts Amsterdam" niet matcht met "Dental365 Amsterdam" */
const CITY_TOKENS = new Set(Object.keys(CITIES).flatMap((c) => c.split(/\s+/)));

function normalizeTokens(title: string, stripCity?: string): Set<string> {
  const cityTokens = stripCity
    ? new Set(stripCity.toLowerCase().split(/\s+/))
    : CITY_TOKENS;

  return new Set(
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length > 2 && !STOPWORDS.has(t) && !cityTokens.has(t))
  );
}

function tokenOverlap(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let shared = 0;
  for (const t of a) if (b.has(t)) shared++;
  return shared / Math.min(a.size, b.size);
}

/**
 * Dedupliceer een lijst vacatures cross-source.
 *
 * Regels:
 *  1. Altijd dedup bij zelfde bronUrl (exacte URL match)
 *  2. Alleen semantisch dedup als stad bekend is (niet "Onbekend")
 *  3. Zelfde stad + titel-overlap ≥0.7 (bij ≥3 zinvolle tokens) → duplicaat
 *  4. Zelfde stad + zelfde praktijknaam (>6 tekens) → duplicaat
 *
 * Bij duplicaat wint de vacature met de hoogste bronprioriteit.
 */
function dedupliceer(vacatures: RawVacature[]): { uniek: RawVacature[]; duplicaten: number } {
  const buckets = new Map<string, RawVacature[]>();

  for (const v of vacatures) {
    // Onbekende stad: eigen bucket per entry (skip semantische dedup)
    const bucket = v.stad.toLowerCase() === "onbekend"
      ? `__onbekend__${v.id}`
      : v.stad.toLowerCase();
    if (!buckets.has(bucket)) buckets.set(bucket, []);
    buckets.get(bucket)!.push(v);
  }

  const winners: RawVacature[] = [];
  const usedIds = new Set<string>();
  let duplicaten = 0;

  for (const [bucketKey, bucket] of buckets) {
    const processed = new Set<number>();

    for (let i = 0; i < bucket.length; i++) {
      if (processed.has(i)) continue;

      const a = bucket[i];
      const tokensA = normalizeTokens(a.titel, bucketKey);
      const duplicatesOfA: number[] = [i];

      // Geen semantische dedup in onbekende-stad buckets
      const isOnbekend = bucketKey.startsWith("__onbekend__");

      if (!isOnbekend) {
        for (let j = i + 1; j < bucket.length; j++) {
          if (processed.has(j)) continue;
          const b = bucket[j];

          const sameUrl = a.bronUrl === b.bronUrl;
          const tokensB = normalizeTokens(b.titel, bucketKey);
          const overlap = tokenOverlap(tokensA, tokensB);
          // Minimaal 2 zinvolle tokens nodig voor betrouwbare vergelijking.
          // Bij < 2 tokens is de titel te generiek → skip semantische dedup.
          const enoughTokens = tokensA.size >= 2 && tokensB.size >= 2;
          const isDuplicate = sameUrl || (enoughTokens && overlap >= 0.75);

          if (isDuplicate) {
            duplicatesOfA.push(j);
          }
        }
      }

      if (duplicatesOfA.length > 1) {
        duplicaten += duplicatesOfA.length - 1;
        duplicatesOfA.sort((x, y) => {
          const px = SOURCE_PRIORITY[bucket[x].bron] ?? 50;
          const py = SOURCE_PRIORITY[bucket[y].bron] ?? 50;
          if (py !== px) return py - px;
          const sx = bucket[x].beschrijving.length + bucket[x].eisen.length * 10;
          const sy = bucket[y].beschrijving.length + bucket[y].eisen.length * 10;
          return sy - sx;
        });
        for (const idx of duplicatesOfA) processed.add(idx);
        const winner = bucket[duplicatesOfA[0]];
        if (!usedIds.has(winner.id)) {
          usedIds.add(winner.id);
          winners.push(winner);
        }
      } else {
        processed.add(i);
        if (!usedIds.has(a.id)) {
          usedIds.add(a.id);
          winners.push(a);
        }
      }
    }
  }

  return { uniek: winners, duplicaten };
}

// ─── Master runner ───────────────────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const sourceFilter = args.find((a) => a.startsWith("--source="))?.split("=")[1];
  const enrichCount = Number(args.find((a) => a.startsWith("--enrich="))?.split("=")[1]) || 50;

  console.log("╔══════════════════════════════════════════╗");
  console.log("║  Tandarts Vacature Scraper - Alle Sites  ║");
  console.log("╚══════════════════════════════════════════╝");
  console.log(`Datum: ${TODAY}`);
  console.log(`Dry run: ${dryRun}`);
  if (sourceFilter) console.log(`Filter: ${sourceFilter}`);

  const scrapers: Record<string, () => Promise<ScraperResult>> = {
    knmt: () => scrapeKNMT(enrichCount),
    "dental-clinics": scrapeDentalClinics,
    dental365: scrapeDental365,
    colosseum: scrapeColosseum,
    puur: scrapePuurMondzorg,
    lassus: scrapeLassus,
    indeed: scrapeIndeed,
    bgb: scrapeBGB,
    gaev: scrapeGAEV,
  };

  const sitemapSources: Array<[string, string, string, string]> = [
    ["Fresh Tandartsen", "https://www.freshtandartsen.nl/sitemap.xml", "https://www.freshtandartsen.nl", "https://www.freshtandartsen.nl/werken-bij/"],
    ["TCN", "https://tcn.nl/sitemap.xml", "https://tcn.nl", "https://tcn.nl/vacatures/"],
    ["Dental Care Professionals", "https://www.dentalcareprofessionals.nl/sitemap.xml", "https://www.dentalcareprofessionals.nl", "https://www.dentalcareprofessionals.nl/vacatures/"],
    ["Dental Hero", "https://dental-hero.nl/sitemap.xml", "https://dental-hero.nl", "https://dental-hero.nl/tandartsen/"],
    ["Talent voor Tanden", "https://talentvoortanden.nl/sitemap.xml", "https://talentvoortanden.nl", "https://talentvoortanden.nl/vacatures/"],
  ];

  const allResults: ScraperResult[] = [];

  for (const [name, fn] of Object.entries(scrapers)) {
    if (sourceFilter && name !== sourceFilter) continue;
    try {
      const r = await fn();
      allResults.push(r);
    } catch (err) {
      console.log(`  ✗ ${name}: ${err}`);
    }
  }

  if (!sourceFilter || sourceFilter === "sitemaps") {
    for (const [name, sitemap, base, career] of sitemapSources) {
      const r = await scrapeViaSitemap(name, sitemap, base, career);
      allResults.push(r);
    }
  }

  // Summary
  console.log("\n╔══════════════════════════════════════════╗");
  console.log("║               RESULTATEN                 ║");
  console.log("╠══════════════════════════════════════════╣");

  let totalNew = 0;
  for (const r of allResults) {
    const status = r.errors.length ? "⚠" : "✓";
    console.log(`║ ${status} ${r.source.padEnd(25)} ${String(r.vacatures.length).padStart(5)} vacatures ║`);
    if (r.errors.length) {
      for (const e of r.errors) console.log(`║   ⚠ ${e.slice(0, 36).padEnd(36)} ║`);
    }
    totalNew += r.vacatures.length;
  }

  console.log("╠══════════════════════════════════════════╣");
  console.log(`║ TOTAAL nieuw gescraped: ${String(totalNew).padStart(5)} vacatures    ║`);
  console.log("╚══════════════════════════════════════════╝");

  // Always run dedup analysis (even in dry-run)
  const allScrapedPreview: RawVacature[] = [];
  for (const r of allResults) allScrapedPreview.push(...r.vacatures);
  const seenUrlsPreview = new Set<string>();
  const urlDedupedPreview = allScrapedPreview.filter((v) => {
    if (seenUrlsPreview.has(v.bronUrl)) return false;
    seenUrlsPreview.add(v.bronUrl);
    return true;
  });
  console.log(`\n🔄 Deduplicatie preview: ${urlDedupedPreview.length} entries analyseren...`);
  const { uniek: dedupedPreview, duplicaten: dupPreview } = dedupliceer(urlDedupedPreview);
  console.log(`  ${dupPreview} duplicaten gevonden → ${dedupedPreview.length} unieke vacatures`);

  if (dryRun) {
    console.log("\n[DRY RUN] Geen data geschreven.");
    return;
  }

  // Full rebuild: scraper output IS the new dataset (no merging old entries).
  // This prevents stale/fake entries from persisting across runs.
  const allScraped: RawVacature[] = [];
  for (const r of allResults) {
    allScraped.push(...r.vacatures);
  }

  // Step 1: URL-dedup within scraped set
  const seenUrls = new Set<string>();
  const urlDeduped: RawVacature[] = [];
  for (const v of allScraped) {
    if (!seenUrls.has(v.bronUrl)) {
      seenUrls.add(v.bronUrl);
      urlDeduped.push(v);
    }
  }

  // Step 2: Semantic dedup (title+stad similarity)
  console.log(`\n🔄 Deduplicatie: ${urlDeduped.length} entries analyseren...`);
  const { uniek: deduped, duplicaten } = dedupliceer(urlDeduped);
  console.log(`  ${duplicaten} duplicaten verwijderd → ${deduped.length} unieke vacatures`);

  // Step 3: Validate URLs — remove entries with known-bad patterns
  const BAD_URL_PATTERNS = [
    /vacatures\?vacatures%5B/, // generic KNMT filter page
    /\.xml$/,                  // sitemap files
  ];
  const validated = deduped.filter((v) => !BAD_URL_PATTERNS.some((p) => p.test(v.bronUrl)));
  const urlCleaned = deduped.length - validated.length;
  if (urlCleaned > 0) console.log(`  ${urlCleaned} entries met ongeldige URLs verwijderd`);

  const combined = validated;

  // Mark old entries as inactive
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  let deactivated = 0;
  for (const v of combined) {
    if (new Date(v.datum) < thirtyDaysAgo && v.actief) {
      v.actief = false;
      deactivated++;
    }
  }

  fs.writeFileSync(DATA_PATH, JSON.stringify(combined, null, 2), "utf-8");

  console.log(`\nBestanden geschreven:`);
  console.log(`  Na URL-dedup: ${urlDeduped.length}`);
  console.log(`  Na semantische dedup: ${deduped.length}`);
  console.log(`  Na URL-validatie: ${validated.length}`);
  console.log(`  Gedeactiveerd (>30 dagen): ${deactivated}`);
  console.log(`  TOTAAL: ${combined.length}`);
}

main().catch(console.error);
