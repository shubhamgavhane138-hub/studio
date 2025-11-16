'use server';

/**
 * @fileOverview AI-powered sales trend analysis for silage and soyabin seeds.
 *
 * - analyzeSalesTrends - Analyzes sales data for trends and patterns.
 * - SalesTrendAnalysisInput - The input type for analyzeSalesTrends.
 * - SalesTrendAnalysisOutput - The return type for analyzeSalesTrends.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SalesDataSchema = z.object({
  date: z.string().describe('The date of the sale (YYYY-MM-DD).'),
  product: z.enum(['silage', 'soyabin seeds']).describe('The product sold.'),
  quantity: z.number().describe('The quantity sold.'),
  rate: z.number().describe('The rate per unit.'),
});

const SalesTrendAnalysisInputSchema = z.object({
  salesData: z.array(SalesDataSchema).describe('An array of sales data.'),
});
export type SalesTrendAnalysisInput = z.infer<typeof SalesTrendAnalysisInputSchema>;

const SalesTrendAnalysisOutputSchema = z.object({
  trendAnalysis: z.string().describe('A detailed analysis of sales trends and patterns.'),
  keyInsights: z.array(z.string()).describe('Key insights derived from the sales data.'),
  recommendations: z.array(z.string()).describe('Recommendations for pricing, inventory, and marketing strategies.'),
});
export type SalesTrendAnalysisOutput = z.infer<typeof SalesTrendAnalysisOutputSchema>;

export async function analyzeSalesTrends(input: SalesTrendAnalysisInput): Promise<SalesTrendAnalysisOutput> {
  return analyzeSalesTrendsFlow(input);
}

const analyzeSalesTrendsPrompt = ai.definePrompt({
  name: 'analyzeSalesTrendsPrompt',
  input: {schema: SalesTrendAnalysisInputSchema},
  output: {schema: SalesTrendAnalysisOutputSchema},
  prompt: `You are an AI assistant specializing in sales data analysis for agricultural products.

  Analyze the following sales data to identify trends, patterns, and key insights. Provide actionable recommendations for pricing, inventory, and marketing strategies.

  Sales Data:
  {{#each salesData}}
  - Date: {{date}}, Product: {{product}}, Quantity: {{quantity}}, Rate: {{rate}}
  {{/each}}

  Provide a detailed trend analysis, a list of key insights, and specific recommendations based on the data.
  Ensure the analysis is clear, concise, and actionable.

  Output should conform to the following schema:
  ${JSON.stringify(SalesTrendAnalysisOutputSchema.describe)}
  `,
});

const analyzeSalesTrendsFlow = ai.defineFlow(
  {
    name: 'analyzeSalesTrendsFlow',
    inputSchema: SalesTrendAnalysisInputSchema,
    outputSchema: SalesTrendAnalysisOutputSchema,
  },
  async input => {
    const {output} = await analyzeSalesTrendsPrompt(input);
    return output!;
  }
);
