import { z } from 'zod';

export const purchaseSchema = z.object({
  id: z.string().optional(),
  sellerName: z.string().min(2, { message: 'Seller name must be at least 2 characters.' }),
  sellerContact: z.string().optional(),
  date: z.string().min(1, { message: 'Date is required.' }),
  product: z.string().min(2, { message: 'Product name must be at least 2 characters.' }),
  quantity: z.coerce.number().min(0, { message: 'Quantity must be a positive number.' }),
  rate: z.coerce.number().min(0, { message: 'Rate must be a positive number.' }),
});

export type PurchaseFormValues = z.infer<typeof purchaseSchema>;
