/**
 * Vacature Update Script
 *
 * Dit script wordt aangeroepen door Claude CLI om vacatures te updaten.
 * Het haalt vacatures op van meerdere bronnen en schrijft ze naar data/vacatures.json.
 *
 * Gebruik: npx tsx scripts/update-vacatures.ts
 *
 * Het script kan ook handmatig worden aangeroepen of via de Claude CLI cron.
 * Zie CLAUDE.md voor instructies.
 */

import * as fs from "fs";
import * as path from "path";

interface RawVacature {
  titel: string;
  praktijk: string;
  stad: string;
  provincie: string;
  lat: number;
  lng: number;
  specialisme: string;
  uren: string;
  dienstverband: string;
  salaris?: string;
  beschrijving: string;
  eisen: string[];
  voordelen: string[];
  bron: string;
  bronUrl: string;
  datum: string;
}

const DATA_PATH = path.join(__dirname, "..", "data", "vacatures.json");

function readExisting(): Record<string, unknown>[] {
  try {
    const raw = fs.readFileSync(DATA_PATH, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function generateId(vacature: RawVacature): string {
  const slug = `${vacature.praktijk}-${vacature.stad}-${vacature.titel}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60);
  return `v-${slug}-${Date.now().toString(36)}`;
}

function mergeVacatures(
  existing: Record<string, unknown>[],
  nieuw: RawVacature[]
): Record<string, unknown>[] {
  const existingMap = new Map(
    existing.map((v) => [
      `${(v.praktijk as string)?.toLowerCase()}-${(v.stad as string)?.toLowerCase()}`,
      v,
    ])
  );

  const result = [...existing];

  for (const vacature of nieuw) {
    const key = `${vacature.praktijk.toLowerCase()}-${vacature.stad.toLowerCase()}`;
    if (!existingMap.has(key)) {
      result.push({
        id: generateId(vacature),
        ...vacature,
        actief: true,
      });
      console.log(`[+] Nieuwe vacature: ${vacature.titel} - ${vacature.praktijk}`);
    } else {
      console.log(`[=] Bestaand: ${vacature.titel} - ${vacature.praktijk}`);
    }
  }

  return result;
}

function markeerVerlopen(vacatures: Record<string, unknown>[]): Record<string, unknown>[] {
  const dertigDagenGeleden = new Date();
  dertigDagenGeleden.setDate(dertigDagenGeleden.getDate() - 30);

  return vacatures.map((v) => {
    const datum = new Date(v.datum as string);
    if (datum < dertigDagenGeleden && v.actief) {
      console.log(`[-] Verlopen: ${v.titel} (${v.datum})`);
      return { ...v, actief: false };
    }
    return v;
  });
}

async function main() {
  console.log("=== Tandarts Vacatures Updater ===");
  console.log(`Tijd: ${new Date().toISOString()}`);
  console.log(`Data bestand: ${DATA_PATH}`);
  console.log();

  const existing = readExisting();
  console.log(`Bestaande vacatures: ${existing.length}`);

  // Hier worden nieuwe vacatures toegevoegd.
  // Claude CLI vult deze array via het CLAUDE.md prompt.
  const nieuweVacatures: RawVacature[] = [];

  if (nieuweVacatures.length > 0) {
    const merged = mergeVacatures(existing, nieuweVacatures);
    const final = markeerVerlopen(merged);

    fs.writeFileSync(DATA_PATH, JSON.stringify(final, null, 2), "utf-8");
    console.log(`\nTotaal na update: ${final.length} vacatures`);
    console.log(`Actief: ${final.filter((v) => v.actief).length}`);
  } else {
    console.log("\nGeen nieuwe vacatures aangeleverd.");
    console.log("Gebruik Claude CLI met het CLAUDE.md prompt om vacatures toe te voegen.");

    const final = markeerVerlopen(existing);
    if (JSON.stringify(final) !== JSON.stringify(existing)) {
      fs.writeFileSync(DATA_PATH, JSON.stringify(final, null, 2), "utf-8");
      console.log("Verlopen vacatures gemarkeerd.");
    }
  }

  console.log("\nKlaar!");
}

main().catch(console.error);
