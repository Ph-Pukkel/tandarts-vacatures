/**
 * KNMT Vacature Scraper
 *
 * Haalt alle tandarts vacatures op van knmt.nl en schrijft ze naar data/vacatures.json.
 * Filtert automatisch op "Soort vacature: Tandarts" en genereert directe links.
 *
 * Gebruik:
 *   npx tsx scripts/scrape-knmt.ts
 *   npx tsx scripts/scrape-knmt.ts --max-pages=20   (limiet aantal pagina's)
 *   npx tsx scripts/scrape-knmt.ts --dry-run          (alleen tellen, niet schrijven)
 */

import * as cheerio from "cheerio";
import * as fs from "fs";
import * as path from "path";

const KNMT_BASE = "https://knmt.nl/vacatures";
const DATA_PATH = path.join(__dirname, "..", "data", "vacatures.json");
const DELAY_MS = 800;

const PROVINCIE_MAP: Record<string, string> = {
  "Noord-Holland": "Noord-Holland",
  "Zuid-Holland": "Zuid-Holland",
  Utrecht: "Utrecht",
  Gelderland: "Gelderland",
  "Noord-Brabant": "Noord-Brabant",
  Limburg: "Limburg",
  Overijssel: "Overijssel",
  Flevoland: "Flevoland",
  Groningen: "Groningen",
  Friesland: "Friesland",
  Drenthe: "Drenthe",
  Zeeland: "Zeeland",
};

const CITY_COORDS: Record<string, { lat: number; lng: number; prov: string }> = {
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
  assen: { lat: 52.9929, lng: 6.5642, prov: "Drenthe" },
  alkmaar: { lat: 52.6324, lng: 4.7534, prov: "Noord-Holland" },
  hilversum: { lat: 52.2292, lng: 5.1765, prov: "Noord-Holland" },
  vlissingen: { lat: 51.4427, lng: 3.5709, prov: "Zeeland" },
  nootdorp: { lat: 52.0476, lng: 4.3933, prov: "Zuid-Holland" },
  ede: { lat: 52.0484, lng: 5.6517, prov: "Gelderland" },
  hoogeveen: { lat: 52.7233, lng: 6.4736, prov: "Drenthe" },
  lelystad: { lat: 52.5185, lng: 5.4714, prov: "Flevoland" },
  gouda: { lat: 52.0115, lng: 4.7105, prov: "Zuid-Holland" },
  venlo: { lat: 51.3704, lng: 6.1724, prov: "Limburg" },
  amstelveen: { lat: 52.3114, lng: 4.8631, prov: "Noord-Holland" },
  zoetermeer: { lat: 52.0575, lng: 4.4931, prov: "Zuid-Holland" },
  zeist: { lat: 52.0908, lng: 5.2343, prov: "Utrecht" },
  middelburg: { lat: 51.4988, lng: 3.6109, prov: "Zeeland" },
  helmond: { lat: 51.4815, lng: 5.6611, prov: "Noord-Brabant" },
  heerlen: { lat: 50.8886, lng: 5.9815, prov: "Limburg" },
  emmen: { lat: 52.7792, lng: 6.8937, prov: "Drenthe" },
  roermond: { lat: 51.1946, lng: 5.9883, prov: "Limburg" },
  harderwijk: { lat: 52.3425, lng: 5.6204, prov: "Gelderland" },
  bussum: { lat: 52.2744, lng: 5.1626, prov: "Noord-Holland" },
  woerden: { lat: 52.0852, lng: 4.884, prov: "Utrecht" },
  nunspeet: { lat: 52.3764, lng: 5.7856, prov: "Gelderland" },
  colmschate: { lat: 52.2414, lng: 6.2039, prov: "Overijssel" },
  tegelen: { lat: 51.3444, lng: 6.1528, prov: "Limburg" },
  reuver: { lat: 51.2858, lng: 6.0808, prov: "Limburg" },
  herten: { lat: 51.1769, lng: 5.9792, prov: "Limburg" },
  zandvoort: { lat: 52.3729, lng: 4.5322, prov: "Noord-Holland" },
  assendelft: { lat: 52.4614, lng: 4.7498, prov: "Noord-Holland" },
  monnickendam: { lat: 52.4596, lng: 5.0347, prov: "Noord-Holland" },
  bunschoten: { lat: 52.2425, lng: 5.3787, prov: "Utrecht" },
  enkhuizen: { lat: 52.7031, lng: 5.2917, prov: "Noord-Holland" },
  leersum: { lat: 52.0133, lng: 5.4307, prov: "Utrecht" },
  ulvenhout: { lat: 51.5603, lng: 4.8164, prov: "Noord-Brabant" },
  achterveld: { lat: 52.1368, lng: 5.4904, prov: "Utrecht" },
  terborg: { lat: 51.922, lng: 6.3537, prov: "Gelderland" },
  dinxperlo: { lat: 51.8633, lng: 6.4906, prov: "Gelderland" },
  rhoon: { lat: 51.857, lng: 4.4234, prov: "Zuid-Holland" },
};

interface ScrapedVacature {
  titel: string;
  slug: string;
  url: string;
  datum: string;
  provincie: string;
  soort: string;
  uren?: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[àáâãäå]/g, "a")
    .replace(/[èéêë]/g, "e")
    .replace(/[ìíîï]/g, "i")
    .replace(/[òóôõö]/g, "o")
    .replace(/[ùúûü]/g, "u")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
}

function extractCityFromTitle(title: string): string | null {
  const lower = title.toLowerCase();
  for (const city of Object.keys(CITY_COORDS)) {
    if (lower.includes(city)) return city;
  }
  const patterns = [
    /in\s+([A-Z][a-z]+(?:\s+[a-z]+)?)/,
    /(?:te|bij)\s+([A-Z][a-z]+)/,
    /[-–]\s*([A-Z][a-z]+(?:\s+[a-z]+)?)\s*$/,
    /([A-Z][a-z]+(?:\s+[a-z]+)?)\s*$/,
  ];
  for (const p of patterns) {
    const match = title.match(p);
    if (match) {
      const candidate = match[1].toLowerCase().trim();
      if (CITY_COORDS[candidate]) return candidate;
    }
  }
  return null;
}

function parseDateNL(dateStr: string): string {
  const months: Record<string, string> = {
    januari: "01", februari: "02", maart: "03", april: "04",
    mei: "05", juni: "06", juli: "07", augustus: "08",
    september: "09", oktober: "10", november: "11", december: "12",
  };
  const match = dateStr.match(/(\d{1,2})\s+(\w+)\s+(\d{4})/);
  if (match) {
    const [, day, month, year] = match;
    const m = months[month.toLowerCase()];
    if (m) return `${year}-${m}-${day.padStart(2, "0")}`;
  }
  return new Date().toISOString().split("T")[0];
}

async function fetchPage(page: number): Promise<ScrapedVacature[]> {
  const url = page === 0 ? KNMT_BASE : `${KNMT_BASE}?page=${page}`;
  console.log(`  Fetching page ${page}...`);

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
    });

    if (!res.ok) {
      console.log(`  Page ${page}: HTTP ${res.status}`);
      return [];
    }

    const html = await res.text();
    const $ = cheerio.load(html);
    const vacatures: ScrapedVacature[] = [];

    $("article, .views-row, .node--type-vacancy").each((_i, el) => {
      const $el = $(el);
      const titleEl = $el.find("h2 a, h3 a, .field--name-title a").first();
      const title = titleEl.text().trim() || $el.find("h2, h3").first().text().trim();
      if (!title) return;

      const href = titleEl.attr("href") || "";
      const soortText = $el.text();
      const isTandarts =
        soortText.includes("Soort vacature") &&
        (soortText.includes("Tandarts") || soortText.includes("tandarts"));
      const isAssistent =
        soortText.includes("Tandartsassistent") ||
        soortText.includes("Preventie-assistent") ||
        soortText.includes("Mondhygiënist") ||
        soortText.includes("Receptionist") ||
        soortText.includes("Administratief") ||
        soortText.includes("Praktijkmanager") ||
        soortText.includes("Orthodontie-assistent");

      if (!isTandarts || isAssistent) return;

      const slug = href
        ? href.replace(/^\/vacatures\//, "")
        : slugify(title);

      const dateText = $el.find("time, .date").text().trim();
      const datum = dateText ? parseDateNL(dateText) : new Date().toISOString().split("T")[0];

      const provincies: string[] = [];
      $el.find(".field--name-field-work-area .field__item, .taxonomy-term").each((_j, pEl) => {
        const pText = $(pEl).text().trim();
        if (PROVINCIE_MAP[pText]) provincies.push(PROVINCIE_MAP[pText]);
      });

      const urenMatch = soortText.match(/(\d+)\s*-\s*(\d+)\s*uur/);
      const uren = urenMatch ? `${urenMatch[1]}-${urenMatch[2]} uur` : undefined;

      vacatures.push({
        titel: title,
        slug,
        url: `${KNMT_BASE}/${slug}`,
        datum,
        provincie: provincies[0] || "",
        soort: "Tandarts",
        uren,
      });
    });

    return vacatures;
  } catch (err) {
    console.log(`  Page ${page}: Error - ${err}`);
    return [];
  }
}

async function fetchPageFallback(page: number): Promise<ScrapedVacature[]> {
  const url = page === 0 ? KNMT_BASE : `${KNMT_BASE}?page=${page}`;

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        Accept: "text/html",
      },
    });

    if (!res.ok) return [];

    const html = await res.text();
    const titleRegex = /<h[23][^>]*>.*?<a[^>]*href="\/vacatures\/([^"]+)"[^>]*>([^<]+)<\/a>/gi;
    const vacatures: ScrapedVacature[] = [];
    let match;

    while ((match = titleRegex.exec(html)) !== null) {
      const slug = match[1];
      const title = match[2].trim().replace(/&amp;/g, "&").replace(/&#039;/g, "'");

      const isAssistentTitle =
        /assistent|mondhygi|preventie|receptie|balie|admin|manager|orthodontie-ass/i.test(title);

      if (isAssistentTitle) continue;

      const contextStart = Math.max(0, match.index - 500);
      const context = html.slice(contextStart, match.index + match[0].length + 500);

      if (/Tandartsassistent|Preventie-assistent|Mondhygiënist|Receptionist|Administratief|Praktijkmanager/i.test(context) &&
          !/Soort vacature[^<]*Tandarts/i.test(context)) {
        continue;
      }

      const provincies: string[] = [];
      for (const prov of Object.keys(PROVINCIE_MAP)) {
        if (context.includes(prov)) provincies.push(prov);
      }

      const urenMatch = context.match(/(\d+)\s*(?:-|–)\s*(\d+)\s*uur/);

      vacatures.push({
        titel: title,
        slug,
        url: `${KNMT_BASE}/${slug}`,
        datum: new Date().toISOString().split("T")[0],
        provincie: provincies[0] || "",
        soort: "Tandarts",
        uren: urenMatch ? `${urenMatch[1]}-${urenMatch[2]} uur` : undefined,
      });
    }

    return vacatures;
  } catch {
    return [];
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  const args = process.argv.slice(2);
  const maxPages = Number(args.find((a) => a.startsWith("--max-pages="))?.split("=")[1]) || 30;
  const dryRun = args.includes("--dry-run");

  console.log("=== KNMT Tandarts Vacature Scraper ===");
  console.log(`Max pagina's: ${maxPages}`);
  console.log(`Dry run: ${dryRun}`);
  console.log();

  const allVacatures: ScrapedVacature[] = [];
  const seenSlugs = new Set<string>();
  let emptyPages = 0;

  for (let page = 0; page < maxPages; page++) {
    let results = await fetchPage(page);

    if (results.length === 0) {
      results = await fetchPageFallback(page);
    }

    if (results.length === 0) {
      emptyPages++;
      if (emptyPages >= 3) {
        console.log(`  3 lege pagina's op rij, stoppen.`);
        break;
      }
    } else {
      emptyPages = 0;
    }

    for (const v of results) {
      if (!seenSlugs.has(v.slug)) {
        seenSlugs.add(v.slug);
        allVacatures.push(v);
      }
    }

    console.log(`  Pagina ${page}: ${results.length} tandarts vacatures (totaal: ${allVacatures.length})`);
    await sleep(DELAY_MS);
  }

  console.log(`\nTotaal unieke tandarts vacatures gevonden: ${allVacatures.length}`);

  if (dryRun) {
    console.log("\n[DRY RUN] Geen data geschreven.");
    for (const v of allVacatures.slice(0, 20)) {
      console.log(`  - ${v.titel} | ${v.provincie} | ${v.url}`);
    }
    return;
  }

  let existing: Record<string, unknown>[] = [];
  try {
    existing = JSON.parse(fs.readFileSync(DATA_PATH, "utf-8"));
  } catch {
    /* empty */
  }

  const existingSlugs = new Set(
    existing.map((v) => {
      const url = (v.bronUrl as string) || "";
      const m = url.match(/knmt\.nl\/vacatures\/(.+)/);
      return m ? m[1] : null;
    }).filter(Boolean)
  );

  let added = 0;
  for (const v of allVacatures) {
    if (existingSlugs.has(v.slug)) continue;

    const city = extractCityFromTitle(v.titel);
    const coords = city ? CITY_COORDS[city] : null;

    const newEntry = {
      id: `knmt-${v.slug.slice(0, 50)}-${Date.now().toString(36).slice(-4)}`,
      titel: v.titel,
      praktijk: extractPraktijkFromTitle(v.titel),
      stad: city ? city.charAt(0).toUpperCase() + city.slice(1) : "Onbekend",
      provincie: v.provincie || coords?.prov || "Onbekend",
      lat: coords?.lat || 52.1326,
      lng: coords?.lng || 5.2913,
      specialisme: detectSpecialisme(v.titel),
      uren: v.uren || "In overleg",
      dienstverband: "Loondienst/ZZP",
      salarisType: "nvt",
      salarisLabel: "Zie vacature",
      beschrijving: `${v.titel}. Bekijk de volledige vacature op KNMT voor alle details over functie-eisen, arbeidsvoorwaarden en sollicitatieprocedure.`,
      eisen: ["BIG-registratie"],
      voordelen: [],
      bron: "KNMT",
      bronUrl: v.url,
      datum: v.datum,
      actief: true,
    };

    existing.push(newEntry);
    added++;
  }

  fs.writeFileSync(DATA_PATH, JSON.stringify(existing, null, 2), "utf-8");
  console.log(`\n${added} nieuwe vacatures toegevoegd.`);
  console.log(`Totaal in data: ${existing.length}`);
}

function extractPraktijkFromTitle(title: string): string {
  const patterns = [
    /(?:bij|voor)\s+(.+?)(?:\s+(?:in|te|gezocht|voor))/i,
    /^(.+?)\s+(?:zoekt|gezocht|vacature)/i,
    /Dental\s+Clinics\s+\w+/i,
    /Dental365\s+\w+/i,
  ];
  for (const p of patterns) {
    const match = title.match(p);
    if (match) return match[0].trim();
  }
  return title.split(/[-–|]/).map((s) => s.trim()).filter(Boolean)[0] || title;
}

function detectSpecialisme(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes("implanto")) return "Implantoloog";
  if (lower.includes("endodont")) return "Endodontoloog";
  if (lower.includes("orthodon")) return "Orthodontist";
  if (lower.includes("parodont")) return "Parodontoloog";
  if (lower.includes("kaakchir") || lower.includes("mka")) return "Kaakchirurg";
  if (lower.includes("kinder") || lower.includes("pedodont")) return "Kindertandarts";
  if (lower.includes("prothodo") || lower.includes("prothet")) return "Prosthodontist";
  if (lower.includes("gehandicapt") || lower.includes("bijzondere")) return "Tandarts Gehandicaptenzorg";
  if (lower.includes("cosmetis") || lower.includes("estheti")) return "Cosmetisch Tandarts";
  return "Algemeen Tandarts";
}

main().catch(console.error);
