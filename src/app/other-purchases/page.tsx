import { otherPurchases } from "@/lib/data";
import { OtherPurchasesClient } from "./_components/other-purchases-client";

export default function OtherPurchasesPage() {
  const data = otherPurchases;

  return (
    <div className="w-full">
      <OtherPurchasesClient data={data} />
    </div>
  );
}
