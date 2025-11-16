import { silageSales } from "@/lib/data";
import { SilageSalesClient } from "./_components/silage-sales-client";

export default function SilageSalesPage() {
  const data = silageSales;

  return (
    <div className="w-full">
      <SilageSalesClient data={data} />
    </div>
  );
}
