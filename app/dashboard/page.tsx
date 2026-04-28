import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { getDashboardMockBundle } from "@/lib/dashboard/services";

export default function DashboardPage() {
  const bundle = getDashboardMockBundle();

  return <DashboardOverview data={bundle} />;
}
