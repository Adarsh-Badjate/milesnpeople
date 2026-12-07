export const dynamic = "force-dynamic";
import PlanView from "@/components/PlanView";
import { loadStats } from "@/lib/stats";
import { dow, todayIST } from "@/lib/program";

export default async function Plan() {
  const s = await loadStats();
  return <PlanView weightKg={s.currentWeight} todayDow={dow(todayIST())} />;
}
