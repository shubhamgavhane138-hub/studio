import { maizePurchases } from "@/lib/data";
import { MaizePurchasesClient } from "./_components/maize-purchases-client";

export default function MaizePurchasesPage() {
  const data = maizePurchases;

  return (
    <div className="w-full">
      <MaizePurchasesClient data={data} />
    </div>
  );
}
