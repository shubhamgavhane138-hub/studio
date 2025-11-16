import { soyabinSales } from "@/lib/data";
import { SoyabinSalesClient } from "./_components/soyabin-sales-client";

export default function SoyabinSalesPage() {
  const data = soyabinSales;

  return (
    <div className="w-full">
      <SoyabinSalesClient data={data} />
    </div>
  );
}
