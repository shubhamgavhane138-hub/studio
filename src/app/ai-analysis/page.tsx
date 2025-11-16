'use client';

import { useState } from 'react';
import { BrainCircuit, Loader2, Lightbulb, TrendingUp, ThumbsUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/page-header';
import { analyzeSalesTrends, SalesTrendAnalysisInput, SalesTrendAnalysisOutput } from '@/ai/flows/sales-trend-analysis';
import { silageSales, soyabinSales } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';

export default function AIAnalysisPage() {
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<SalesTrendAnalysisOutput | null>(null);
  const { toast } = useToast();

  const handleAnalysis = async () => {
    setLoading(true);
    setAnalysisResult(null);

    const salesData: SalesTrendAnalysisInput['salesData'] = [
      ...silageSales.map(sale => ({
        date: sale.date,
        product: 'silage' as const,
        quantity: sale.weight,
        rate: sale.rate,
      })),
      ...soyabinSales.map(sale => ({
        date: sale.date,
        product: 'soyabin seeds' as const,
        quantity: sale.quantity,
        rate: sale.rate,
      })),
    ];

    try {
      const result = await analyzeSalesTrends({ salesData });
      setAnalysisResult(result);
    } catch (error) {
      console.error("AI Analysis failed:", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "There was an error while analyzing the sales data. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <PageHeader
        title="AI Sales Trend Analysis"
        description="Leverage AI to get insights from your silage and soyabin seed sales data."
      />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BrainCircuit className="h-6 w-6 text-primary" />
            Generate Analysis
          </CardTitle>
          <CardDescription>
            Click the button to process your sales data and generate a detailed trend analysis, key insights, and actionable recommendations. This may take a few moments.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleAnalysis} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              'Analyze Sales Trends'
            )}
          </Button>
        </CardContent>
      </Card>

      {loading && (
        <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed p-12 text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <h3 className="text-xl font-semibold">Generating Insights...</h3>
            <p className="text-muted-foreground">The AI is processing your sales data. Please wait.</p>
        </div>
      )}

      {analysisResult && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Trend Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>{analysisResult.trendAnalysis}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                Key Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc space-y-2 pl-5">
                {analysisResult.keyInsights.map((insight, index) => (
                  <li key={index}>{insight}</li>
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
              <ul className="list-disc space-y-2 pl-5">
                {analysisResult.recommendations.map((rec, index) => (
                  <li key={index}>{rec}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
