import { z } from 'zod';

export const silageSaleSchema = z.object({
  id: z.string().optional(),
  buyerName: z.string().min(2, { message: 'Buyer name must be at least 2 characters.' }),
  buyerContact: z.string().optional(),
  address: z.string().optional(),
  invoiceNo: z.string().optional(),
  date: z.string().min(1, { message: 'Date is required.' }),
  weight: z.coerce.number().min(1, { message: 'Weight must be a positive number.' }),
  rate: z.coerce.number().min(0.1, { message: 'Rate must be a positive number.' }),
  paymentStatus: z.enum(['Paid', 'Pending', 'Partial']),
  paidAmount: z.coerce.number().optional(),
});

export type SilageSaleFormValues = z.infer<typeof silageSaleSchema>;
