import { z } from 'zod';

export const soyabinPurchaseSchema = z.object({
  id: z.string().optional(),
  sellerName: z.string().min(2, { message: 'Seller name must be at least 2 characters.' }),
  date: z.string().min(1, { message: 'Date is required.' }),
  weight: z.coerce.number().min(0.1, { message: 'Weight must be a positive number.' }),
  rate: z.coerce.number().min(0.1, { message: 'Rate must be a positive number.' }),
  paymentStatus: z.enum(['Paid', 'Pending', 'Partial']),
});

export type SoyabinPurchaseFormValues = z.infer<typeof soyabinPurchaseSchema>;
