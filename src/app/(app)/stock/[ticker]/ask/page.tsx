import { AskPageClient } from "@/components/stock/AskPageClient";

export default async function AskAboutStockPage({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker } = await params;

  return <AskPageClient ticker={ticker.toUpperCase()} />;
}
