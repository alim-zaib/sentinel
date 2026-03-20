import { auth } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  const user = session?.user
    ? { name: session.user.name, email: session.user.email }
    : null;

  return <AppShell user={user}>{children}</AppShell>;
}
