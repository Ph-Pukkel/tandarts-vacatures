interface CityCoords {
  lat: number;
  lng: number;
  provincie: string;
}

const DUTCH_CITIES: Record<string, CityCoords> = {
  Amsterdam: { lat: 52.3676, lng: 4.9041, provincie: "Noord-Holland" },
  Rotterdam: { lat: 51.9244, lng: 4.4777, provincie: "Zuid-Holland" },
  "Den Haag": { lat: 52.0705, lng: 4.3007, provincie: "Zuid-Holland" },
  Utrecht: { lat: 52.0907, lng: 5.1214, provincie: "Utrecht" },
  Eindhoven: { lat: 51.4416, lng: 5.4697, provincie: "Noord-Brabant" },
  Groningen: { lat: 53.2194, lng: 6.5665, provincie: "Groningen" },
  Tilburg: { lat: 51.5555, lng: 5.0913, provincie: "Noord-Brabant" },
  Almere: { lat: 52.3508, lng: 5.2647, provincie: "Flevoland" },
  Breda: { lat: 51.5719, lng: 4.7683, provincie: "Noord-Brabant" },
  Nijmegen: { lat: 51.8126, lng: 5.8372, provincie: "Gelderland" },
  Arnhem: { lat: 51.9851, lng: 5.8987, provincie: "Gelderland" },
  Enschede: { lat: 52.2215, lng: 6.8937, provincie: "Overijssel" },
  Haarlem: { lat: 52.3874, lng: 4.6462, provincie: "Noord-Holland" },
  Amersfoort: { lat: 52.1561, lng: 5.3878, provincie: "Utrecht" },
  Apeldoorn: { lat: 52.2112, lng: 5.9699, provincie: "Gelderland" },
  Zaanstad: { lat: 52.4396, lng: 4.8052, provincie: "Noord-Holland" },
  "'s-Hertogenbosch": { lat: 51.6978, lng: 5.3037, provincie: "Noord-Brabant" },
  Zwolle: { lat: 52.5168, lng: 6.083, provincie: "Overijssel" },
  Leiden: { lat: 52.1601, lng: 4.497, provincie: "Zuid-Holland" },
  Maastricht: { lat: 50.8514, lng: 5.6909, provincie: "Limburg" },
  Dordrecht: { lat: 51.8133, lng: 4.6901, provincie: "Zuid-Holland" },
  Ede: { lat: 52.0484, lng: 5.6517, provincie: "Gelderland" },
  Leeuwarden: { lat: 53.2012, lng: 5.7999, provincie: "Friesland" },
  Emmen: { lat: 52.7792, lng: 6.8937, provincie: "Drenthe" },
  Deventer: { lat: 52.266, lng: 6.1552, provincie: "Overijssel" },
  Delft: { lat: 52.0116, lng: 4.3571, provincie: "Zuid-Holland" },
  Assen: { lat: 52.9929, lng: 6.5642, provincie: "Drenthe" },
  Alkmaar: { lat: 52.6324, lng: 4.7534, provincie: "Noord-Holland" },
  Hilversum: { lat: 52.2292, lng: 5.1765, provincie: "Noord-Holland" },
  Vlissingen: { lat: 51.4427, lng: 3.5709, provincie: "Zeeland" },
  Nootdorp: { lat: 52.0476, lng: 4.3933, provincie: "Zuid-Holland" },
  "Capelle aan den IJssel": { lat: 51.9292, lng: 4.578, provincie: "Zuid-Holland" },
  Alblasserdam: { lat: 51.8655, lng: 4.6579, provincie: "Zuid-Holland" },
  "Aarle-Rixtel": { lat: 51.5096, lng: 5.6333, provincie: "Noord-Brabant" },
  Terneuzen: { lat: 51.3376, lng: 3.8276, provincie: "Zeeland" },
  Zeist: { lat: 52.0908, lng: 5.2343, provincie: "Utrecht" },
  Gouda: { lat: 52.0115, lng: 4.7105, provincie: "Zuid-Holland" },
  Venlo: { lat: 51.3704, lng: 6.1724, provincie: "Limburg" },
  Roermond: { lat: 51.1946, lng: 5.9883, provincie: "Limburg" },
  Hoogeveen: { lat: 52.7233, lng: 6.4736, provincie: "Drenthe" },
  "Bergen op Zoom": { lat: 51.4944, lng: 4.2893, provincie: "Noord-Brabant" },
  Veenendaal: { lat: 52.0284, lng: 5.5586, provincie: "Utrecht" },
  Purmerend: { lat: 52.5054, lng: 4.9597, provincie: "Noord-Holland" },
  Zoetermeer: { lat: 52.0575, lng: 4.4931, provincie: "Zuid-Holland" },
  Amstelveen: { lat: 52.3114, lng: 4.8631, provincie: "Noord-Holland" },
  Hoofddorp: { lat: 52.3025, lng: 4.6889, provincie: "Noord-Holland" },
  Alphen: { lat: 52.1286, lng: 4.6554, provincie: "Zuid-Holland" },
  Houten: { lat: 52.0285, lng: 5.1681, provincie: "Utrecht" },
  Doetinchem: { lat: 51.9652, lng: 6.2886, provincie: "Gelderland" },
  Heerlen: { lat: 50.8886, lng: 5.9815, provincie: "Limburg" },
  Sittard: { lat: 51.0025, lng: 5.8694, provincie: "Limburg" },
  Middelburg: { lat: 51.4988, lng: 3.6109, provincie: "Zeeland" },
  Goes: { lat: 51.5041, lng: 3.8899, provincie: "Zeeland" },
  Harderwijk: { lat: 52.3425, lng: 5.6204, provincie: "Gelderland" },
  Wageningen: { lat: 51.9692, lng: 5.6654, provincie: "Gelderland" },
  Bussum: { lat: 52.2744, lng: 5.1626, provincie: "Noord-Holland" },
  Heerhugowaard: { lat: 52.6636, lng: 4.8279, provincie: "Noord-Holland" },
  Oss: { lat: 51.7681, lng: 5.5342, provincie: "Noord-Brabant" },
  Helmond: { lat: 51.4815, lng: 5.6611, provincie: "Noord-Brabant" },
  Uden: { lat: 51.6607, lng: 5.6183, provincie: "Noord-Brabant" },
  Weert: { lat: 51.2516, lng: 5.7073, provincie: "Limburg" },
  Meppel: { lat: 52.6963, lng: 6.1944, provincie: "Drenthe" },
  Kampen: { lat: 52.5554, lng: 5.9114, provincie: "Overijssel" },
  Hengelo: { lat: 52.2659, lng: 6.7932, provincie: "Overijssel" },
  Almelo: { lat: 52.3567, lng: 6.6625, provincie: "Overijssel" },
  Nieuwegein: { lat: 52.0286, lng: 5.0854, provincie: "Utrecht" },
  Woerden: { lat: 52.0852, lng: 4.884, provincie: "Utrecht" },
  Schiedam: { lat: 51.9196, lng: 4.3964, provincie: "Zuid-Holland" },
  Rijswijk: { lat: 52.0359, lng: 4.3278, provincie: "Zuid-Holland" },
  Spijkenisse: { lat: 51.845, lng: 4.3292, provincie: "Zuid-Holland" },
  Beverwijk: { lat: 52.488, lng: 4.6568, provincie: "Noord-Holland" },
  Baarn: { lat: 52.2132, lng: 5.2876, provincie: "Utrecht" },
  Waalwijk: { lat: 51.6833, lng: 5.0667, provincie: "Noord-Brabant" },
  Culemborg: { lat: 51.9557, lng: 5.2281, provincie: "Gelderland" },
  Tiel: { lat: 51.8865, lng: 5.4318, provincie: "Gelderland" },
};

export function getCityCoords(city: string): CityCoords | null {
  const normalized = city.trim();
  if (DUTCH_CITIES[normalized]) return DUTCH_CITIES[normalized];

  const lower = normalized.toLowerCase();
  for (const [name, coords] of Object.entries(DUTCH_CITIES)) {
    if (name.toLowerCase() === lower) return coords;
  }
  return null;
}

export function getAllCities(): string[] {
  return Object.keys(DUTCH_CITIES).sort();
}

export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}
