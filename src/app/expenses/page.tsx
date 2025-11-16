import { expenses } from "@/lib/data";
import { ExpensesClient } from "./_components/expenses-client";

export default function ExpensesPage() {
  const data = expenses;

  return (
    <div className="w-full">
      <ExpensesClient data={data} />
    </div>
  );
}
