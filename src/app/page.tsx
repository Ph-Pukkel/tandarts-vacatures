import { AppShell } from "@/components/AppShell";
import { getVacatures } from "@/lib/vacatures";

export default function Home() {
  const vacatures = getVacatures();

  return <AppShell vacatures={vacatures} />;
}
