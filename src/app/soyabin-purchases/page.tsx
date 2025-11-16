import { soyabinPurchases } from "@/lib/data";
import { SoyabinPurchasesClient } from "./_components/soyabin-purchases-client";

export default function SoyabinPurchasesPage() {
  const data = soyabinPurchases;

  return (
    <div className="w-full">
      <SoyabinPurchasesClient data={data} />
    </div>
  );
}
