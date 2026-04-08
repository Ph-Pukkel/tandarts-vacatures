/**
 * KNMT Sitemap Importer
 *
 * Haalt alle tandarts vacature-URLs uit de KNMT sitemap,
 * enricht een steekproef met details van individuele pagina's,
 * en schrijft alles naar data/vacatures.json.
 *
 * Gebruik:
 *   npx tsx scripts/import-knmt-sitemap.ts
 *   npx tsx scripts/import-knmt-sitemap.ts --enrich=50   (50 pagina's ophalen voor details)
 *   npx tsx scripts/import-knmt-sitemap.ts --dry-run
 */

import * as cheerio from "cheerio";
import * as fs from "fs";
import * as path from "path";

const SITEMAP_URL = "https://knmt.nl/sitemap.xml?page=2";
const DATA_PATH = path.join(__dirname, "..", "data", "vacatures.json");
const DELAY_MS = 600;

const EXCLUDE_PATTERNS = [
  /tandartsassistent/i,
  /assistente/i,
  /mondhygi/i,
  /preventie-?ass/i,
  /recepti/i,
  /admin/i,
  /praktijkmanager/i,
  /balie/i,
  /orthodontie-ass/i,
  /omloop/i,
  /sterilisatie/i,
  /officemanager/i,
];

const CITY_COORDS: Record<string, { lat: number; lng: number; prov: string }> = {
  amsterdam: { lat: 52.3676, lng: 4.9041, prov: "Noord-Holland" },
  rotterdam: { lat: 51.9244, lng: 4.4777, prov: "Zuid-Holland" },
  "den haag": { lat: 52.0705, lng: 4.3007, prov: "Zuid-Holland" },
  "s-gravenhage": { lat: 52.0705, lng: 4.3007, prov: "Zuid-Holland" },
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
  sittard: { lat: 51.0021, lng: 5.8709, prov: "Limburg" },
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
  barneveld: { lat: 52.1397, lng: 5.5864, prov: "Gelderland" },
  hoorn: { lat: 52.6424, lng: 5.0602, prov: "Noord-Holland" },
  "bergen op zoom": { lat: 51.4949, lng: 4.2911, prov: "Noord-Brabant" },
  oss: { lat: 51.765, lng: 5.5181, prov: "Noord-Brabant" },
  "s-hertogenbosch": { lat: 51.6978, lng: 5.3037, prov: "Noord-Brabant" },
  "den bosch": { lat: 51.6978, lng: 5.3037, prov: "Noord-Brabant" },
  vught: { lat: 51.6543, lng: 5.2932, prov: "Noord-Brabant" },
  driebergen: { lat: 52.0547, lng: 5.2825, prov: "Utrecht" },
  zaandam: { lat: 52.4385, lng: 4.8262, prov: "Noord-Holland" },
  bergeijk: { lat: 51.3202, lng: 5.3591, prov: "Noord-Brabant" },
  wageningen: { lat: 51.9692, lng: 5.6654, prov: "Gelderland" },
  veenendaal: { lat: 52.0258, lng: 5.5533, prov: "Utrecht" },
  doetinchem: { lat: 51.9652, lng: 6.2887, prov: "Gelderland" },
  weesp: { lat: 52.3085, lng: 5.0418, prov: "Noord-Holland" },
  purmerend: { lat: 52.5054, lng: 4.9597, prov: "Noord-Holland" },
  heerhugowaard: { lat: 52.6687, lng: 4.8284, prov: "Noord-Holland" },
  gorinchem: { lat: 51.8346, lng: 4.9728, prov: "Zuid-Holland" },
  tiel: { lat: 51.8872, lng: 5.4314, prov: "Gelderland" },
  hardenberg: { lat: 52.5758, lng: 6.6194, prov: "Overijssel" },
  hengelo: { lat: 52.2661, lng: 6.7936, prov: "Overijssel" },
  almelo: { lat: 52.357, lng: 6.6628, prov: "Overijssel" },
  kampen: { lat: 52.5547, lng: 5.9115, prov: "Overijssel" },
  meppel: { lat: 52.6962, lng: 6.1936, prov: "Drenthe" },
  schiedam: { lat: 51.9225, lng: 4.3995, prov: "Zuid-Holland" },
  vlaardingen: { lat: 51.9113, lng: 4.342, prov: "Zuid-Holland" },
  capelle: { lat: 51.9291, lng: 4.5783, prov: "Zuid-Holland" },
  ridderkerk: { lat: 51.8727, lng: 4.6032, prov: "Zuid-Holland" },
  spijkenisse: { lat: 51.8456, lng: 4.3293, prov: "Zuid-Holland" },
  drachten: { lat: 53.1046, lng: 6.1044, prov: "Friesland" },
  sneek: { lat: 53.0339, lng: 5.6606, prov: "Friesland" },
  heerenveen: { lat: 52.9608, lng: 5.9233, prov: "Friesland" },
  roosendaal: { lat: 51.5308, lng: 4.4584, prov: "Noord-Brabant" },
  waalwijk: { lat: 51.6857, lng: 5.0721, prov: "Noord-Brabant" },
  zwijndrecht: { lat: 51.8195, lng: 4.6429, prov: "Zuid-Holland" },
  papendrecht: { lat: 51.8324, lng: 4.6876, prov: "Zuid-Holland" },
  nieuwegein: { lat: 52.0286, lng: 5.0828, prov: "Utrecht" },
  stiens: { lat: 53.2595, lng: 5.7597, prov: "Friesland" },
  blaricum: { lat: 52.2715, lng: 5.2403, prov: "Noord-Holland" },
  mheer: { lat: 50.7846, lng: 5.7665, prov: "Limburg" },
};

interface VacatureEntry {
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

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function slugToTitle(slug: string): string {
  return slug
    .replace(/-(\d+)$/, "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\b(In|De|Het|Van|Voor|Bij|Te|En|Of|Op|Met|Per|Een|Onze|Ons)\b/g, (w) =>
      w.toLowerCase()
    )
    .replace(/^./, (c) => c.toUpperCase());
}

function extractCityFromSlug(slug: string): string | null {
  const parts = slug.toLowerCase();
  const sortedCities = Object.keys(CITY_COORDS).sort((a, b) => b.length - a.length);
  for (const city of sortedCities) {
    const citySlug = city.replace(/\s+/g, "-");
    if (parts.includes(citySlug)) return city;
  }
  return null;
}

function detectSpecialisme(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes("implanto")) return "Implantoloog";
  if (lower.includes("endodont")) return "Endodontoloog";
  if (lower.includes("orthodon")) return "Orthodontist";
  if (lower.includes("parodont")) return "Parodontoloog";
  if (lower.includes("kaakchir") || lower.includes("mka")) return "Kaakchirurg";
  if (lower.includes("kinder") || lower.includes("pedodont")) return "Kindertandarts";
  if (lower.includes("prothodo") || lower.includes("prothet")) return "Prosthodontist";
  if (lower.includes("gehandicapt") || lower.includes("bijzondere")) return "Tandarts Gehandicaptenzorg";
  if (lower.includes("cosmetis") || lower.includes("estheti")) return "Cosmetisch Tandarts";
  if (lower.includes("spoedpraktijk") || lower.includes("spoed")) return "Algemeen Tandarts";
  return "Algemeen Tandarts";
}

async function fetchSitemapUrls(): Promise<string[]> {
  console.log("Sitemap ophalen...");
  const res = await fetch(SITEMAP_URL);
  const xml = await res.text();
  const urls: string[] = [];
  const regex = /<loc>(https:\/\/knmt\.nl\/vacatures\/[^<]+)<\/loc>/g;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    urls.push(match[1]);
  }
  return urls;
}

function filterTandartsUrls(urls: string[]): string[] {
  return urls.filter((url) => {
    const slug = url.replace("https://knmt.nl/vacatures/", "");
    if (!slug.includes("tandarts") && !slug.includes("dentist")) return false;
    return !EXCLUDE_PATTERNS.some((p) => p.test(slug));
  });
}

async function enrichFromPage(url: string): Promise<Partial<VacatureEntry> | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)" },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const $ = cheerio.load(html);

    const title = $("h1").first().text().trim();
    if (!title) return null;

    const bodyText = $("body").text();

    const provincies: string[] = [];
    const provNames = [
      "Noord-Holland", "Zuid-Holland", "Utrecht", "Gelderland", "Noord-Brabant",
      "Limburg", "Overijssel", "Flevoland", "Groningen", "Friesland", "Drenthe", "Zeeland",
    ];
    for (const p of provNames) {
      if (bodyText.includes(p)) provincies.push(p);
    }

    const urenMatch = bodyText.match(/(\d+)\s*(?:-|–)\s*(\d+)\s*uur/);
    const uren = urenMatch ? `${urenMatch[1]}-${urenMatch[2]} uur` : "In overleg";

    let salarisType: "vast" | "percentage" | "nvt" = "nvt";
    let salarisLabel = "Zie vacature";
    if (bodyText.includes("Omzetpercentage") || bodyText.includes("omzetpercentage")) {
      salarisType = "percentage";
      salarisLabel = "Op basis van omzetpercentage";
    } else if (bodyText.includes("Vast salaris") || bodyText.includes("vast salaris")) {
      salarisType = "vast";
      salarisLabel = "Vast salaris";
    }

    let dienstverband = "In overleg";
    if (bodyText.includes("ZZP")) dienstverband = "ZZP";
    if (bodyText.includes("Vast in dienst")) {
      dienstverband = dienstverband === "ZZP" ? "Loondienst/ZZP" : "Loondienst";
    }

    const beschrijving = $(".field--name-body, .node__content")
      .first()
      .text()
      .trim()
      .slice(0, 300);

    return {
      titel: title,
      provincie: provincies[0] || "",
      uren,
      dienstverband,
      salarisType,
      salarisLabel,
      beschrijving: beschrijving || undefined,
    };
  } catch {
    return null;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const enrichCount = Number(args.find((a) => a.startsWith("--enrich="))?.split("=")[1]) || 100;
  const dryRun = args.includes("--dry-run");

  console.log("=== KNMT Sitemap Tandarts Importer ===");
  console.log(`Enrich count: ${enrichCount}`);
  console.log(`Dry run: ${dryRun}\n`);

  const allUrls = await fetchSitemapUrls();
  console.log(`Totaal URLs in sitemap: ${allUrls.length}`);

  const tandartsUrls = filterTandartsUrls(allUrls);
  console.log(`Tandarts URLs na filtering: ${tandartsUrls.length}`);

  let existing: VacatureEntry[] = [];
  try {
    existing = JSON.parse(fs.readFileSync(DATA_PATH, "utf-8"));
  } catch {
    /* empty */
  }

  const existingUrls = new Set(existing.map((v) => v.bronUrl));
  const newUrls = tandartsUrls.filter((url) => !existingUrls.has(url));
  console.log(`Nieuwe URLs (niet in bestaande data): ${newUrls.length}`);

  const toEnrich = newUrls.slice(0, enrichCount);
  console.log(`\nDetails ophalen voor ${toEnrich.length} vacatures...`);

  const enrichedData = new Map<string, Partial<VacatureEntry>>();
  for (let i = 0; i < toEnrich.length; i++) {
    const url = toEnrich[i];
    process.stdout.write(`  [${i + 1}/${toEnrich.length}] ${url.split("/").pop()?.slice(0, 50)}...`);
    const data = await enrichFromPage(url);
    if (data) {
      enrichedData.set(url, data);
      process.stdout.write(" ✓\n");
    } else {
      process.stdout.write(" ✗\n");
    }
    await sleep(DELAY_MS);
  }

  console.log(`\nVerrijkt: ${enrichedData.size}/${toEnrich.length}`);

  const newEntries: VacatureEntry[] = [];
  for (const url of newUrls) {
    const slug = url.replace("https://knmt.nl/vacatures/", "");
    const enriched = enrichedData.get(url);
    const city = extractCityFromSlug(slug);
    const coords = city ? CITY_COORDS[city] : null;

    const titel = enriched?.titel || slugToTitle(slug);

    newEntries.push({
      id: `knmt-${slug.slice(0, 60).replace(/[^a-z0-9-]/g, "")}`,
      titel,
      praktijk: extractPraktijk(titel, slug),
      stad: city ? capitalize(city) : "Onbekend",
      provincie: enriched?.provincie || coords?.prov || detectProvincieFromSlug(slug),
      lat: coords?.lat || 52.1326,
      lng: coords?.lng || 5.2913,
      specialisme: detectSpecialisme(titel),
      uren: enriched?.uren || "In overleg",
      dienstverband: enriched?.dienstverband || "In overleg",
      salarisType: enriched?.salarisType || "nvt",
      salarisLabel: enriched?.salarisLabel || "Zie vacature",
      beschrijving:
        enriched?.beschrijving ||
        `${titel}. Bekijk de volledige vacature op KNMT voor details over functie-eisen en arbeidsvoorwaarden.`,
      eisen: ["BIG-registratie"],
      voordelen: [],
      bron: "KNMT",
      bronUrl: url,
      datum: new Date().toISOString().split("T")[0],
      actief: true,
    });
  }

  if (dryRun) {
    console.log(`\n[DRY RUN] ${newEntries.length} nieuwe entries zouden worden toegevoegd.`);
    for (const e of newEntries.slice(0, 10)) {
      console.log(`  - ${e.titel} | ${e.stad} | ${e.provincie}`);
    }
    return;
  }

  const combined = [...existing.filter((v) => v.bron !== "KNMT" || tandartsUrls.includes(v.bronUrl)), ...newEntries];
  fs.writeFileSync(DATA_PATH, JSON.stringify(combined, null, 2), "utf-8");
  console.log(`\n${newEntries.length} nieuwe vacatures toegevoegd.`);
  console.log(`Totaal in data: ${combined.length}`);
}

function capitalize(s: string): string {
  return s
    .split(/[\s-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function extractPraktijk(title: string, slug: string): string {
  const dcMatch = title.match(/Dental\s+Clinics\s+\w+/i);
  if (dcMatch) return dcMatch[0];
  if (/dental365/i.test(title)) return "Dental365";
  if (/lassus/i.test(slug)) return "Lassus Tandartsen";
  if (/dentpoint/i.test(slug)) return "Dentpoint";
  if (/samenwerkende/i.test(slug)) return "Samenwerkende Tandartsen";
  const bijMatch = title.match(/(?:bij|voor|te)\s+(.+?)(?:\s+in\s|\s+te\s|$)/i);
  if (bijMatch) return bijMatch[1].trim().slice(0, 50);
  return title.split(/[-–|]/).map((s) => s.trim()).filter(Boolean)[0]?.slice(0, 50) || "Onbekend";
}

function detectProvincieFromSlug(slug: string): string {
  for (const [city, data] of Object.entries(CITY_COORDS)) {
    const citySlug = city.replace(/\s+/g, "-");
    if (slug.includes(citySlug)) return data.prov;
  }
  return "Onbekend";
}

main().catch(console.error);
