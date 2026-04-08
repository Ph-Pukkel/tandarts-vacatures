import { Vacature } from "./types";
import vacaturesData from "../../data/vacatures.json";

export function getVacatures(): Vacature[] {
  return (vacaturesData as Vacature[]).filter((v) => v.actief);
}
