'use server';

/**
 * @fileOverview A conversational AI agent to answer questions about farm financials.
 *
 * - chatWithAgent - Handles a user's query against all available data.
 * - AgentInput - The input type for the agent.
 * - AgentOutput - The return type for the agent.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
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


const AgentInputSchema = z.object({
  query: z.string().describe('The user\'s question about their farming data.'),
  silageSales: z.array(SilageSaleSchema).describe('All silage sales data.'),
  maizePurchases: z.array(MaizePurchaseSchema).describe('All maize purchases data.'),
  soyabinPurchases: z.array(SoyabinSeedPurchaseSchema).describe('All soyabin seed purchases data.'),
  soyabinSales: z.array(SoyabinSeedSaleSchema).describe('All soyabin seed sales data.'),
  generalPurchases: z.array(GeneralPurchaseSchema).describe('All general purchases data.'),
  otherExpenses: z.array(OtherExpenseSchema).describe('All other operational expenses.'),
});
export type AgentInput = z.infer<typeof AgentInputSchema>;

const AgentOutputSchema = z.string().describe('The AI agent\'s answer to the user\'s query.');
export type AgentOutput = z.infer<typeof AgentOutputSchema>;


export async function chatWithAgent(input: AgentInput): Promise<AgentOutput> {
  return agentFlow(input);
}

const agentPrompt = ai.definePrompt({
  name: 'agentPrompt',
  input: {schema: AgentInputSchema},
  output: {format: 'text'},
  prompt: `You are a helpful AI assistant for an agricultural business. Your role is to answer questions based on the financial data provided. The user will ask a question, and you must analyze the provided JSON data to give a clear and concise answer.

  Today's date is ${new Date().toDateString()}.

  **CRITICAL INSTRUCTIONS:**
  1.  **Analyze the Data:** Base your answers strictly on the data provided in the input JSON.
  2.  **Be Specific:** When asked for records (e.g., "pending payments"), list them out clearly. If numbers are involved, show the calculations.
  3.  **Handle Ambiguity:** If a question is vague, provide a summary or ask for clarification. For example, if asked for "analysis of this month's sales," summarize total sales, top buyers, etc., for the current calendar month.
  4.  **Be Conversational:** Answer in a friendly and helpful tone.

  **Data Provided (in JSON format):**
  - Silage Sales: {{json silageSales stringify=true}}
  - Soyabin Sales: {{json soyabinSales stringify=true}}
  - Maize Purchases: {{json maizePurchases stringify=true}}
  - Soyabin Purchases: {{json soyabinPurchases stringify=true}}
  - General Purchases: {{json generalPurchases stringify=true}}
  - Other Expenses: {{json otherExpenses stringify=true}}

  **User's Question:**
  "{{{query}}}"

  Now, please provide the answer based on the data.
  `,
});

const agentFlow = ai.defineFlow(
  {
    name: 'agentFlow',
    inputSchema: AgentInputSchema,
    outputSchema: AgentOutputSchema,
  },
  async input => {
    const {text} = await agentPrompt(input);
    return text;
  }
);
