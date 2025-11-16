'use client';

import { useMemo } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DollarSign, Package, Tractor, Scale, Sprout } from 'lucide-react';
import type { ChartConfig } from '@/components/ui/chart';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { SilageSale, OtherExpense } from '@/lib/types';
import { subMonths, format, startOfMonth, endOfMonth } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

const chartConfig = {
  sales: {
    label: 'Sales',
    color: 'hsl(var(--primary))',
  },
  expenses: {
    label: 'Expenses',
    color: 'hsl(var(--destructive))',
  },
} satisfies ChartConfig;

export default function DashboardPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const silageSalesQuery = useMemoFirebase(
    () => (user ? collection(firestore, 'users', user.uid, 'silageSales') : null),
    [firestore, user]
  );
  const { data: silageSales, isLoading: silageSalesLoading } = useCollection<SilageSale>(silageSalesQuery);

  const expensesQuery = useMemoFirebase(
    () => (user ? collection(firestore, 'users', user.uid, 'otherExpenses') : null),
    [firestore, user]
  );
  const { data: expenses, isLoading: expensesLoading } = useCollection<OtherExpense>(expensesQuery);

  const totalSales = useMemo(() => silageSales?.reduce((acc, sale) => acc + sale.totalAmount, 0) || 0, [silageSales]);
  const totalExpenses = useMemo(() => expenses?.reduce((acc, expense) => acc + expense.amount, 0) || 0, [expenses]);
  const totalWeightSold = useMemo(() => silageSales?.reduce((acc, sale) => acc + sale.weight, 0) || 0, [silageSales]);

  const recentTransactions = useMemo(() => 
    [...(silageSales || [])]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5),
  [silageSales]);

  const chartData = useMemo(() => {
    const data: { month: string; sales: number; expenses: number }[] = [];
    const today = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = subMonths(today, i);
      const monthLabel = format(date, 'MMMM');
      const monthStart = startOfMonth(date);
      const monthEnd = endOfMonth(date);

      const monthlySales = silageSales
        ?.filter(sale => {
          const saleDate = new Date(sale.date);
          return saleDate >= monthStart && saleDate <= monthEnd;
        })
        .reduce((acc, sale) => acc + sale.totalAmount, 0) || 0;

      const monthlyExpenses = expenses
        ?.filter(expense => {
          const expenseDate = new Date(expense.date);
          return expenseDate >= monthStart && expenseDate <= monthEnd;
        })
        .reduce((acc, expense) => acc + expense.amount, 0) || 0;

      data.push({ month: monthLabel, sales: monthlySales, expenses: monthlyExpenses });
    }
    return data;
  }, [silageSales, expenses]);

  const isLoading = silageSalesLoading || expensesLoading;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
                <Skeleton className="h-8 w-3/4" />
            ) : (
                <div className="text-2xl font-bold">
                {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalSales)}
                </div>
            )}
            <p className="text-xs text-muted-foreground">
              Based on all silage sales
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Silage Sold</CardTitle>
            <Sprout className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {isLoading ? (
                <Skeleton className="h-8 w-1/2" />
             ) : (
                <div className="text-2xl font-bold">
                {(totalWeightSold / 1000).toLocaleString('en-IN')} Tonnes
                </div>
             )}
            <p className="text-xs text-muted-foreground">
              Total weight of silage sold
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <Tractor className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
                <Skeleton className="h-8 w-3/4" />
            ) : (
                <div className="text-2xl font-bold">
                {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalExpenses)}
                </div>
            )}
            <p className="text-xs text-muted-foreground">
              Sum of all recorded expenses
            </p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Overview</CardTitle>
            <CardDescription>Monthly Sales vs Expenses</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            {isLoading ? (
              <div className="h-[300px] w-full flex items-center justify-center">
                <Skeleton className="h-full w-full" />
              </div>
            ) : (
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <BarChart data={chartData} accessibilityLayer>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => value.slice(0, 3)}
                  />
                  <YAxis
                    tickFormatter={(value) => `${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', notation: 'compact' }).format(Number(value))}`}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" formatter={(value) => <span>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(Number(value))}</span>} />}
                  />
                  <Bar dataKey="sales" fill="var(--color-sales)" radius={4} />
                  <Bar dataKey="expenses" fill="var(--color-expenses)" radius={4} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent Silage Sales</CardTitle>
            <CardDescription>
              Top 5 most recent silage sales.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Buyer</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell>
                                <Skeleton className="h-5 w-24 mb-1" />
                                <Skeleton className="h-4 w-20" />
                            </TableCell>
                            <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-6 w-14 ml-auto" /></TableCell>
                        </TableRow>
                    ))
                ) : recentTransactions.length > 0 ? (
                    recentTransactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                        <TableCell>
                        <div className="font-medium">{transaction.buyerName}</div>
                        <div className="text-sm text-muted-foreground">
                            {new Date(transaction.date).toLocaleDateString('en-IN')}
                        </div>
                        </TableCell>
                        <TableCell className="text-right">
                        {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(transaction.totalAmount)}
                        </TableCell>
                        <TableCell className="text-right">
                        <Badge
                            variant={
                            transaction.paymentStatus === 'Paid'
                                ? 'default'
                                : transaction.paymentStatus === 'Pending'
                                ? 'destructive'
                                : 'secondary'
                            }
                            className="capitalize"
                        >
                            {transaction.paymentStatus}
                        </Badge>
                        </TableCell>
                    </TableRow>
                    ))
                ) : (
                    <TableRow>
                        <TableCell colSpan={3} className="h-24 text-center">No recent sales.</TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
