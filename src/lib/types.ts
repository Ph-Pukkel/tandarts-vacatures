export interface Vacature {
  id: string;
  titel: string;
  praktijk: string;
  praktijkWebsite?: string;
  stad: string;
  provincie: string;
  postcode?: string;
  lat: number;
  lng: number;
  specialisme: Specialisme;
  uren: string;
  dienstverband: Dienstverband;
  salarisType: SalarisType;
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

export type SalarisType = "vast" | "percentage" | "nvt";

export type Specialisme =
  | "Algemeen Tandarts"
  | "Implantoloog"
  | "Endodontoloog"
  | "Orthodontist"
  | "Parodontoloog"
  | "Kaakchirurg"
  | "Kindertandarts"
  | "Prosthodontist"
  | "Tandarts Gehandicaptenzorg"
  | "Cosmetisch Tandarts";

export type Dienstverband = "Loondienst" | "ZZP" | "Loondienst/ZZP" | "Parttime" | "Fulltime" | "In overleg";

export type Provincie =
  | "Noord-Holland"
  | "Zuid-Holland"
  | "Utrecht"
  | "Gelderland"
  | "Noord-Brabant"
  | "Limburg"
  | "Overijssel"
  | "Flevoland"
  | "Groningen"
  | "Friesland"
  | "Drenthe"
  | "Zeeland";

export interface SwipeFilters {
  specialisme: Specialisme | "Alle";
  provincie: Provincie | "Alle";
  dienstverband: Dienstverband | "Alle";
  maxAfstand: number | null;
  vanuitLat: number | null;
  vanuitLng: number | null;
  vanuitPlaats: string;
}

export interface SwipeState {
  liked: string[];
  dismissed: string[];
  filters: SwipeFilters;
  onboardingDone: boolean;
}

export const SPECIALISMEN: Specialisme[] = [
  "Algemeen Tandarts",
  "Implantoloog",
  "Endodontoloog",
  "Orthodontist",
  "Parodontoloog",
  "Kaakchirurg",
  "Kindertandarts",
  "Prosthodontist",
  "Tandarts Gehandicaptenzorg",
  "Cosmetisch Tandarts",
];

export const PROVINCIES: Provincie[] = [
  "Drenthe",
  "Flevoland",
  "Friesland",
  "Gelderland",
  "Groningen",
  "Limburg",
  "Noord-Brabant",
  "Noord-Holland",
  "Overijssel",
  "Utrecht",
  "Zeeland",
  "Zuid-Holland",
];

export const DIENSTVERBANDEN: Dienstverband[] = [
  "Loondienst",
  "ZZP",
  "Loondienst/ZZP",
  "Parttime",
  "Fulltime",
  "In overleg",
];

export const DEFAULT_SWIPE_FILTERS: SwipeFilters = {
  specialisme: "Alle",
  provincie: "Alle",
  dienstverband: "Alle",
  maxAfstand: null,
  vanuitLat: null,
  vanuitLng: null,
  vanuitPlaats: "",
};

export const DEFAULT_SWIPE_STATE: SwipeState = {
  liked: [],
  dismissed: [],
  filters: DEFAULT_SWIPE_FILTERS,
  onboardingDone: false,
};
