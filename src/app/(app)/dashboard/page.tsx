import { auth } from "@/lib/auth";
import { DashboardClient } from "@/components/briefing/DashboardClient";

export default async function DashboardPage() {
  const session = await auth();
  const name = session?.user?.name?.split(" ")[0] || "there";

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return <DashboardClient greeting={greeting} name={name} />;
}
