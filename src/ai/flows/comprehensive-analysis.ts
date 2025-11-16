'use server';

/**
 * @fileOverview AI-powered comprehensive financial analysis for the entire farming operation.
 *
 * - analyzeFinancials - Analyzes sales, purchases, and expenses data.
 * - ComprehensiveAnalysisInput - The input type for analyzeFinancials.
 * - ComprehensiveAnalysisOutput - The return type for analyzeFinancials.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import type { SilageSale, MaizePurchase, SoyabinSeedPurchase, SoyabinSeedSale, Purchase, OtherExpense } from '@/lib/types';


const SilageSaleSchema = z.object({
  id: z.string(),
  buyerName: z.string(),
  date: z.string(),
  weight: z.number(),
  rate: z.number(),
  paymentStatus: z.string(),
  totalAmount: z.number(),
  paidAmount: z.number().optional(),
});

const MaizePurchaseSchema = z.object({
    id: z.string(),
    farmerName: z.string(),
    date: z.string(),
    weight: z.number(),
    rate: z.number(),
    paymentStatus: z.string(),
    totalAmount: z.number(),
});

const SoyabinSeedPurchaseSchema = z.object({
    id: z.string(),
    sellerName: z.string(),
    date: z.string(),
    weight: z.number(),
    rate: z.number(),
    paymentStatus: z.string(),
    totalAmount: z.number(),
});

const SoyabinSeedSaleSchema = z.object({
    id: z.string(),
    buyerName: z.string(),
    date: z.string(),
    quantity: z.number(),
    rate: z.number(),
    paymentStatus: z.string(),
    totalAmount: z.number(),
});

const GeneralPurchaseSchema = z.object({
    id: z.string(),
    sellerName: z.string(),
    date: z.string(),
    product: z.string(),
    amount: z.number(),
});

const OtherExpenseSchema = z.object({
    id: z.string(),
    expenseName: z.string(),
    date: z.string(),
    amount: z.number(),
});


const ComprehensiveAnalysisInputSchema = z.object({
  silageSales: z.array(SilageSaleSchema).describe('Silage sales data.'),
  maizePurchases: z.array(MaizePurchaseSchema).describe('Maize purchases data.'),
  soyabinPurchases: z.array(SoyabinSeedPurchaseSchema).describe('Soyabin seed purchases data.'),
  soyabinSales: z.array(SoyabinSeedSaleSchema).describe('Soyabin seed sales data.'),
  generalPurchases: z.array(GeneralPurchaseSchema).describe('General purchases data for materials and other items.'),
  otherExpenses: z.array(OtherExpenseSchema).describe('Other operational expenses.'),
});
export type ComprehensiveAnalysisInput = z.infer<typeof ComprehensiveAnalysisInputSchema>;

const ComprehensiveAnalysisOutputSchema = z.object({
  profitAndLoss: z.object({
      totalRevenue: z.number().describe('Total revenue from all sales (silage and soyabin).'),
      totalCost: z.number().describe('Total cost from all purchases (maize, soyabin, general) and expenses.'),
      netProfit: z.number().describe('Net profit or loss (Total Revenue - Total Cost).'),
      summary: z.string().describe('A brief summary of the profit and loss statement.'),
  }).describe('Overall profit and loss analysis.'),
  revenueAnalysis: z.string().describe('A detailed analysis of revenue streams (silage vs. soyabin sales).'),
  costAnalysis: z.string().describe('A detailed analysis of all cost centers (maize, soyabin, general purchases, and other expenses).'),
  keyInsights: z.array(z.string()).describe('A list of key insights, observations, or anomalies found in the data.'),
  recommendations: z.array(z.string()).describe('Actionable recommendations for improving profitability, cutting costs, or optimizing operations.'),
});
export type ComprehensiveAnalysisOutput = z.infer<typeof ComprehensiveAnalysisOutputSchema>;


export async function analyzeFinancials(input: ComprehensiveAnalysisInput): Promise<ComprehensiveAnalysisOutput> {
  return comprehensiveAnalysisFlow(input);
}

const analyzeFinancialsPrompt = ai.definePrompt({
  name: 'analyzeFinancialsPrompt',
  input: {schema: ComprehensiveAnalysisInputSchema},
  output: {schema: ComprehensiveAnalysisOutputSchema},
  prompt: `You are an expert financial analyst for an agricultural business. Your task is to perform a comprehensive analysis of the provided financial data, which includes sales, purchases, and expenses.

  Your analysis must be thorough, insightful, and provide actionable recommendations.

  **Data Provided:**
  - Silage Sales
  - Soyabin Seed Sales
  - Maize Purchases
  - Soyabin Seed Purchases
  - General Purchases (materials, etc.)
  - Other Expenses

  **Analysis Steps:**
  1.  **Calculate Profit and Loss:**
      - Calculate Total Revenue by summing up all silage sales and soyabin seed sales.
      - Calculate Total Cost by summing up all maize purchases, soyabin seed purchases, general purchases, and other expenses.
      - Calculate Net Profit/Loss (Revenue - Cost).
      - Provide a summary of the P&L statement.

  2.  **Analyze Revenue Streams:**
      - Compare the performance of Silage Sales vs. Soyabin Seed Sales.
      - Identify which product is the main revenue driver.
      - Mention any trends in sales over time if noticeable.

  3.  **Analyze Cost Centers:**
      - Break down the costs into major categories: Maize Purchases, Soyabin Purchases, General Purchases, and Other Expenses.
      - Identify the largest cost drivers for the business.
      - Highlight any significant or unexpected expenses.

  4.  **Derive Key Insights:**
      - Identify any interesting patterns, correlations, or anomalies. For example, does a spike in maize purchases correspond to a spike in silage sales later? Are there any periods with unusually high expenses?
      - Comment on the overall profitability and financial health.

  5.  **Provide Actionable Recommendations:**
      - Based on your analysis, suggest concrete actions. For example, "Consider negotiating bulk discounts for maize as it's the highest cost." or "Explore opportunities to increase soyabin sales as it has a higher profit margin."
      - Recommendations should be practical and directly related to the data.

  **Input Data:**
  - Silage Sales: {{json silageSales stringify=true}}
  - Soyabin Sales: {{json soyabinSales stringify=true}}
  - Maize Purchases: {{json maizePurchases stringify=true}}
  - Soyabin Purchases: {{json soyabinPurchases stringify=true}}
  - General Purchases: {{json generalPurchases stringify=true}}
  - Other Expenses: {{json otherExpenses stringify=true}}
  
  Produce the output strictly in the specified JSON schema.
  `,
});

const comprehensiveAnalysisFlow = ai.defineFlow(
  {
    name: 'comprehensiveAnalysisFlow',
    inputSchema: ComprehensiveAnalysisInputSchema,
    outputSchema: ComprehensiveAnalysisOutputSchema,
  },
  async input => {
    const {output} = await analyzeFinancialsPrompt(input);
    return output!;
  }
);
