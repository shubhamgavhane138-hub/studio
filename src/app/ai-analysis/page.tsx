'use client';

import { useState } from 'react';
import { BrainCircuit, Loader2, Lightbulb, TrendingUp, ThumbsUp, DollarSign, PiggyBank, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/page-header';
import { analyzeFinancials, ComprehensiveAnalysisInput, ComprehensiveAnalysisOutput } from '@/ai/flows/comprehensive-analysis';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { SilageSale, MaizePurchase, SoyabinPurchase, SoyabinSale, Purchase, OtherExpense } from '@/lib/types';

export default function AIAnalysisPage() {
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<ComprehensiveAnalysisOutput | null>(null);
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const silageSalesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'silageSales') : null), [firestore, user]);
  const { data: silageSales, isLoading: silageSalesLoading } = useCollection<SilageSale>(silageSalesQuery);

  const maizePurchasesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'maizePurchases') : null), [firestore, user]);
  const { data: maizePurchases, isLoading: maizePurchasesLoading } = useCollection<MaizePurchase>(maizePurchasesQuery);

  const soyabinPurchasesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'soyabinSeedPurchases') : null), [firestore, user]);
  const { data: soyabinPurchases, isLoading: soyabinPurchasesLoading } = useCollection<SoyabinPurchase>(soyabinPurchasesQuery);

  const soyabinSalesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'soyabinSeedSales') : null), [firestore, user]);
  const { data: soyabinSales, isLoading: soyabinSalesLoading } = useCollection<SoyabinSale>(soyabinSalesQuery);

  const generalPurchasesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'purchases') : null), [firestore, user]);
  const { data: generalPurchases, isLoading: generalPurchasesLoading } = useCollection<Purchase>(generalPurchasesQuery);

  const otherExpensesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'otherExpenses') : null), [firestore, user]);
  const { data: otherExpenses, isLoading: otherExpensesLoading } = useCollection<OtherExpense>(otherExpensesQuery);
  
  const isDataLoading = silageSalesLoading || maizePurchasesLoading || soyabinPurchasesLoading || soyabinSalesLoading || generalPurchasesLoading || otherExpensesLoading;

  const handleAnalysis = async () => {
    setLoading(true);
    setAnalysisResult(null);

    const input: ComprehensiveAnalysisInput = {
        silageSales: silageSales || [],
        maizePurchases: maizePurchases || [],
        soyabinPurchases: soyabinPurchases || [],
        soyabinSales: soyabinSales || [],
        generalPurchases: generalPurchases || [],
        otherExpenses: otherExpenses || [],
    };
    
    if (input.silageSales.length === 0 && input.maizePurchases.length === 0 && input.soyabinPurchases.length === 0 && input.soyabinSales.length === 0 && input.generalPurchases.length === 0 && input.otherExpenses.length === 0) {
        toast({
            variant: "destructive",
            title: "No Data Available",
            description: "There is no data in any of the tables to analyze. Please add some records first.",
        });
        setLoading(false);
        return;
    }

    try {
      const result = await analyzeFinancials(input);
      setAnalysisResult(result);
    } catch (error) {
      console.error("AI Analysis failed:", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "There was an error while analyzing the data. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };
  
  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

  return (
    <div className="w-full">
      <PageHeader
        title="Comprehensive AI Analysis"
        description="Leverage AI to get a holistic view of your farm's financial health."
      />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BrainCircuit className="h-6 w-6 text-primary" />
            Generate Comprehensive Analysis
          </CardTitle>
          <CardDescription>
            Click the button to process all your sales, purchases, and expenses to generate a detailed financial analysis, identify key insights, and receive actionable recommendations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleAnalysis} disabled={loading || isDataLoading}>
            {loading || isDataLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {loading ? 'Analyzing...' : 'Loading Data...'}
              </>
            ) : (
              'Analyze Full Business'
            )}
          </Button>
        </CardContent>
      </Card>

      {loading && (
        <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed p-12 text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <h3 className="text-xl font-semibold">Generating Insights...</h3>
            <p className="text-muted-foreground">The AI is processing your financial data. Please wait.</p>
        </div>
      )}

      {analysisResult && (
        <div className="grid gap-6">
            {/* Profit & Loss Summary */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5" />
                        Profit & Loss Summary
                    </CardTitle>
                    <CardDescription>{analysisResult.profitAndLoss.summary}</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                    <div className="rounded-lg bg-green-100/50 dark:bg-green-900/20 p-4">
                        <p className="text-sm text-muted-foreground">Total Revenue</p>
                        <p className="text-2xl font-bold text-green-600 dark:text-green-400">{formatCurrency(analysisResult.profitAndLoss.totalRevenue)}</p>
                    </div>
                    <div className="rounded-lg bg-red-100/50 dark:bg-red-900/20 p-4">
                        <p className="text-sm text-muted-foreground">Total Costs</p>
                        <p className="text-2xl font-bold text-red-600 dark:text-red-400">{formatCurrency(analysisResult.profitAndLoss.totalCost)}</p>
                    </div>
                     <div className={`rounded-lg p-4 ${analysisResult.profitAndLoss.netProfit >= 0 ? 'bg-blue-100/50 dark:bg-blue-900/20' : 'bg-orange-100/50 dark:bg-orange-900/20'}`}>
                        <p className="text-sm text-muted-foreground">Net Profit / Loss</p>
                        <p className={`text-2xl font-bold ${analysisResult.profitAndLoss.netProfit >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-orange-600 dark:text-orange-400'}`}>{formatCurrency(analysisResult.profitAndLoss.netProfit)}</p>
                    </div>
                </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* Revenue Analysis */}
                <Card>
                    <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Revenue Analysis
                    </CardTitle>
                    </CardHeader>
                    <CardContent>
                    <p className="text-sm text-muted-foreground">{analysisResult.revenueAnalysis}</p>
                    </CardContent>
                </Card>

                {/* Cost Analysis */}
                <Card>
                    <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <PiggyBank className="h-5 w-5" />
                        Cost Analysis
                    </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">{analysisResult.costAnalysis}</p>
                    </CardContent>
                </Card>
            </div>

            {/* Key Insights & Recommendations */}
            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Lightbulb className="h-5 w-5" />
                        Key Insights
                    </CardTitle>
                    </CardHeader>
                    <CardContent>
                    <ul className="space-y-3">
                        {analysisResult.keyInsights.map((insight, index) => (
                        <li key={index} className="flex items-start gap-3">
                            <ArrowRight className="h-4 w-4 mt-1 shrink-0 text-primary" />
                            <span className="text-sm text-muted-foreground">{insight}</span>
                        </li>
                        ))}
                    </ul>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ThumbsUp className="h-5 w-5" />
                        Recommendations
                    </CardTitle>
                    </CardHeader>
                    <CardContent>
                     <ul className="space-y-3">
                        {analysisResult.recommendations.map((rec, index) => (
                        <li key={index} className="flex items-start gap-3">
                           <ArrowRight className="h-4 w-4 mt-1 shrink-0 text-primary" />
                           <span className="text-sm text-muted-foreground">{rec}</span>
                        </li>
                        ))}
                    </ul>
                    </CardContent>
                </Card>
            </div>
        </div>
      )}
    </div>
  );
}
