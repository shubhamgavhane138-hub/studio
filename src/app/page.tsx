'use client';

import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sprout, Wheat, Tractor, ArrowUp, User, Clock } from 'lucide-react';
import type { ChartConfig } from '@/components/ui/chart';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { SilageSale, OtherExpense, MaizePurchase, ActivityLog, SoyabinSale, SoyabinPurchase, Purchase } from '@/lib/types';
import { subMonths, format, startOfMonth, endOfMonth, getMonth, formatDistanceToNow } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/page-header';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';


const silageChartConfig = {
  weight: {
    label: 'Weight (Tons)',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

const productChartConfig = {
  revenue: {
    label: 'Total Revenue',
    color: 'hsl(var(--primary))',
  },
  cost: {
    label: 'Total Cost',
    color: 'hsl(var(--secondary))',
  }
} satisfies ChartConfig;

export default function DashboardPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const silageSalesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'silageSales') : null), [firestore, user]);
  const { data: silageSales, isLoading: silageSalesLoading } = useCollection<SilageSale>(silageSalesQuery);
  
  const maizePurchasesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'maizePurchases') : null), [firestore, user]);
  const { data: maizePurchases, isLoading: maizePurchasesLoading } = useCollection<MaizePurchase>(maizePurchasesQuery);

  const expensesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'otherExpenses') : null), [firestore, user]);
  const { data: expenses, isLoading: expensesLoading } = useCollection<OtherExpense>(expensesQuery);

  const activityLogQuery = useMemoFirebase(() => (user ? query(collection(firestore, 'users', user.uid, 'activityLog'), orderBy('timestamp', 'desc'), limit(20)) : null), [firestore, user]);
  const { data: activityLog, isLoading: activityLogLoading } = useCollection<ActivityLog>(activityLogQuery);
  
  const soyabinSalesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'soyabinSeedSales') : null), [firestore, user]);
  const { data: soyabinSales, isLoading: soyabinSalesLoading } = useCollection<SoyabinSale>(soyabinSalesQuery);

  const soyabinPurchasesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'soyabinSeedPurchases') : null), [firestore, user]);
  const { data: soyabinPurchases, isLoading: soyabinPurchasesLoading } = useCollection<SoyabinPurchase>(soyabinPurchasesQuery);

  const generalPurchasesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'purchases') : null), [firestore, user]);
  const { data: generalPurchases, isLoading: generalPurchasesLoading } = useCollection<Purchase>(generalPurchasesQuery);


  const { totalRevenue, totalWeightSold, salesChange } = useMemo(() => {
    if (!silageSales && !soyabinSales) return { totalRevenue: 0, totalWeightSold: 0, salesChange: 0 };
    const now = new Date();
    const lastMonth = subMonths(now, 1);
    const startOfThisMonth = startOfMonth(now);
    const startOfLastMonth = startOfMonth(lastMonth);
    const endOfLastMonth = endOfMonth(lastMonth);

    let currentMonthSales = 0;
    let lastMonthSales = 0;
    let totalWeight = 0;
    
    (silageSales || []).forEach(sale => {
        const saleDate = new Date(sale.date);
        if (saleDate >= startOfThisMonth) {
            currentMonthSales += sale.totalAmount;
        }
        if (saleDate >= startOfLastMonth && saleDate <= endOfLastMonth) {
            lastMonthSales += sale.totalAmount;
        }
        totalWeight += sale.weight;
    });

    (soyabinSales || []).forEach(sale => {
        const saleDate = new Date(sale.date);
        if (saleDate >= startOfThisMonth) {
            currentMonthSales += sale.totalAmount;
        }
        if (saleDate >= startOfLastMonth && saleDate <= endOfLastMonth) {
            lastMonthSales += sale.totalAmount;
        }
    });

    const change = lastMonthSales > 0 ? ((currentMonthSales - lastMonthSales) / lastMonthSales) * 100 : currentMonthSales > 0 ? 100 : 0;
    
    const totalSilageSales = (silageSales || []).reduce((acc, sale) => acc + sale.totalAmount, 0);
    const totalSoyabinSales = (soyabinSales || []).reduce((acc, sale) => acc + sale.totalAmount, 0);

    return { 
      totalRevenue: totalSilageSales + totalSoyabinSales, 
      totalWeightSold: totalWeight, // Note: This only represents silage weight
      salesChange: change 
    };
  }, [silageSales, soyabinSales]);

  const { totalMaizePurchase, totalMaizeWeight, maizeChange } = useMemo(() => {
    if (!maizePurchases) return { totalMaizePurchase: 0, totalMaizeWeight: 0, maizeChange: 0 };
    const now = new Date();
    const lastMonth = subMonths(now, 1);
    const startOfThisMonth = startOfMonth(now);
    const startOfLastMonth = startOfMonth(lastMonth);
    const endOfLastMonth = endOfMonth(lastMonth);

    let currentMonthPurchases = 0;
    let lastMonthPurchases = 0;

    maizePurchases.forEach(purchase => {
        const purchaseDate = new Date(purchase.date);
        if (purchaseDate >= startOfThisMonth) {
            currentMonthPurchases += purchase.totalAmount;
        }
        if (purchaseDate >= startOfLastMonth && purchaseDate <= endOfLastMonth) {
            lastMonthPurchases += purchase.totalAmount;
        }
    });
    
    const change = lastMonthPurchases > 0 ? ((currentMonthPurchases - lastMonthPurchases) / lastMonthPurchases) * 100 : currentMonthPurchases > 0 ? 100 : 0;

    return {
        totalMaizePurchase: maizePurchases.reduce((acc, p) => acc + p.totalAmount, 0),
        totalMaizeWeight: maizePurchases.reduce((acc, p) => acc + p.weight, 0),
        maizeChange: change,
    };
  }, [maizePurchases]);

  const { totalExpenses, expensesChange } = useMemo(() => {
    const allExpenses = [
        ...(expenses || []),
        ...(maizePurchases || []),
        ...(soyabinPurchases || []),
        ...(generalPurchases || [])
    ];

    if (allExpenses.length === 0) return { totalExpenses: 0, expensesChange: 0 };

    const now = new Date();
    const lastMonth = subMonths(now, 1);
    const startOfThisMonth = startOfMonth(now);
    const startOfLastMonth = startOfMonth(lastMonth);
    const endOfLastMonth = endOfMonth(lastMonth);

    let currentMonthExpenses = 0;
    let lastMonthExpenses = 0;

    allExpenses.forEach(expense => {
        const expenseDate = new Date(expense.date);
        const amount = 'totalAmount' in expense ? expense.totalAmount : expense.amount;
        if (expenseDate >= startOfThisMonth) {
            currentMonthExpenses += amount;
        }
        if (expenseDate >= startOfLastMonth && expenseDate <= endOfLastMonth) {
            lastMonthExpenses += amount;
        }
    });

    const change = lastMonthExpenses > 0 ? ((currentMonthExpenses - lastMonthExpenses) / lastMonthExpenses) * 100 : currentMonthExpenses > 0 ? 100 : 0;

    const totalCost = allExpenses.reduce((acc, e) => acc + ('totalAmount' in e ? e.totalAmount : e.amount), 0);

    return { totalExpenses: totalCost, expensesChange: change };
  }, [expenses, maizePurchases, soyabinPurchases, generalPurchases]);


  const silageChartData = useMemo(() => {
    const data = Array.from({ length: 12 }, (_, i) => ({
      month: format(new Date(0, i), 'MMM'),
      weight: 0,
    }));

    silageSales?.forEach(sale => {
      const month = getMonth(new Date(sale.date));
      data[month].weight += sale.weight / 1000; // Convert to tons
    });

    return data;
  }, [silageSales]);
  
  const productChartData = useMemo(() => {
    return [
      { name: 'Total Revenue', value: totalRevenue, fill: 'var(--color-revenue)' },
      { name: 'Total Cost', value: totalExpenses, fill: 'var(--color-cost)' },
    ].filter(d => d.value > 0);
  }, [totalRevenue, totalExpenses]);

  const isLoading = silageSalesLoading || expensesLoading || maizePurchasesLoading || activityLogLoading || soyabinSalesLoading || soyabinPurchasesLoading || generalPurchasesLoading;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Dashboard" />
      <Tabs defaultValue="overview">
        <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Recent Activity</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-6">
          <div className="flex flex-col gap-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <Sprout className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {isLoading ? <Skeleton className="h-8 w-3/4" /> : <div className="text-2xl font-bold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalRevenue)}</div>}
                  {isLoading ? <Skeleton className="mt-1 h-4 w-1/2" /> : <p className="text-xs text-muted-foreground">From Silage & Soyabin Sales</p>}
                  {isLoading ? <Skeleton className="mt-2 h-4 w-3/4" /> : (
                    <div className="mt-2 flex items-center gap-1 text-xs text-green-600">
                      <ArrowUp className="h-4 w-4" />
                      <span>{salesChange.toFixed(1)}% from last month</span>
                    </div>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Maize Purchase</CardTitle>
                  <Wheat className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {isLoading ? <Skeleton className="h-8 w-3/4" /> : <div className="text-2xl font-bold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalMaizePurchase)}</div>}
                  {isLoading ? <Skeleton className="mt-1 h-4 w-1/2" /> : <p className="text-xs text-muted-foreground">{totalMaizeWeight.toLocaleString('en-IN')} kg</p>}
                   {isLoading ? <Skeleton className="mt-2 h-4 w-3/4" /> : (
                    <div className="mt-2 flex items-center gap-1 text-xs text-green-600">
                      <ArrowUp className="h-4 w-4" />
                      <span>{maizeChange.toFixed(1)}% from last month</span>
                    </div>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                  <Tractor className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {isLoading ? <Skeleton className="h-8 w-3/4" /> : <div className="text-2xl font-bold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalExpenses)}</div>}
                  {isLoading ? <Skeleton className="mt-1 h-4 w-1/2" /> : <p className="text-xs text-muted-foreground">All purchases & expenses</p>}
                  {isLoading ? <Skeleton className="mt-2 h-4 w-3/4" /> : (
                    <div className="mt-2 flex items-center gap-1 text-red-600">
                      <ArrowUp className="h-4 w-4" />
                      <span>{expensesChange.toFixed(1)}% from last month</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              <Card className="lg:col-span-4">
                <CardHeader>
                  <CardTitle>Silage Sales Overview</CardTitle>
                  <CardDescription>Weight (Tons) sold per month</CardDescription>
                </CardHeader>
                <CardContent className="pl-2">
                  {isLoading ? (
                    <div className="h-[300px] w-full flex items-center justify-center">
                      <Skeleton className="h-full w-full" />
                    </div>
                  ) : (
                    <ChartContainer config={silageChartConfig} className="h-[300px] w-full">
                      <BarChart data={silageChartData} accessibilityLayer>
                        <CartesianGrid vertical={false} />
                        <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
                        <YAxis tickFormatter={(value) => `${value} T`} />
                        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                        <Bar dataKey="weight" fill="var(--color-weight)" radius={4} />
                      </BarChart>
                    </ChartContainer>
                  )}
                </CardContent>
              </Card>
              <Card className="lg:col-span-3">
                <CardHeader>
                  <CardTitle>Revenue vs Cost</CardTitle>
                  <CardDescription>Total amount distribution</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center">
                  {isLoading ? (
                    <div className="h-[300px] w-full flex items-center justify-center">
                      <Skeleton className="h-[250px] w-[250px] rounded-full" />
                    </div>
                  ) : productChartData.length > 0 ? (
                   <ChartContainer config={productChartConfig} className="mx-auto aspect-square h-[250px]">
                      <PieChart>
                        <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                        <Pie data={productChartData} dataKey="value" nameKey="name" innerRadius={60} strokeWidth={5}>
                          {productChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <ChartLegend content={<ChartLegendContent nameKey="name" />} className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center" />
                      </PieChart>
                    </ChartContainer>
                  ) : (
                    <div className="flex h-[250px] items-center justify-center text-muted-foreground">No data to display.</div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="activity" className="mt-6">
           <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>A log of the most recent changes made in the application.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-start gap-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[250px]" />
                        <Skeleton className="h-4 w-[200px]" />
                      </div>
                    </div>
                  ))
                ) : activityLog && activityLog.length > 0 ? (
                  activityLog.map(log => (
                    <div key={log.id} className="flex items-start gap-4">
                      <Avatar className="h-10 w-10 border">
                        <AvatarFallback>{log.userEmail[0]?.toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="grid gap-1">
                        <p className="text-sm font-medium leading-none">{log.action}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><User className="h-3 w-3" /> {log.userEmail}</span>
                            <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {formatDistanceToNow(new Date(log.timestamp.seconds * 1000), { addSuffix: true })}</span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground">No recent activity found.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
