import { z } from 'zod';

export const soyabinSaleSchema = z.object({
  id: z.string().optional(),
  buyerName: z.string().min(2, { message: 'Buyer name must be at least 2 characters.' }),
  date: z.string().min(1, { message: 'Date is required.' }),
  quantity: z.coerce.number().min(1, { message: 'Quantity must be a positive number.' }),
  rate: z.coerce.number().min(0.1, { message: 'Rate must be a positive number.' }),
  paymentStatus: z.enum(['Paid', 'Pending', 'Partial']),
});

export type SoyabinSaleFormValues = z.infer<typeof soyabinSaleSchema>;
