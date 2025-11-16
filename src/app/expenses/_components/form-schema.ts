import { z } from 'zod';

export const expenseSchema = z.object({
  id: z.string().optional(),
  expenseName: z.string().min(2, { message: 'Expense name must be at least 2 characters.' }),
  date: z.string().min(1, { message: 'Date is required.' }),
  amount: z.coerce.number().min(0, { message: 'Amount must be a positive number.' }),
});

export type ExpenseFormValues = z.infer<typeof expenseSchema>;
