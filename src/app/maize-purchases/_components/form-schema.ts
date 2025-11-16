import { z } from 'zod';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_FILE_TYPES = ['application/pdf'];


export const maizePurchaseSchema = z.object({
  id: z.string().optional(),
  farmerName: z.string().min(2, { message: 'Farmer name must be at least 2 characters.' }),
  address: z.string().optional(),
  date: z.string().min(1, { message: 'Date is required.' }),
  weight: z.coerce.number().min(1, { message: 'Weight must be a positive number.' }),
  rate: z.coerce.number().min(0.1, { message: 'Rate must be a positive number.' }),
  paymentStatus: z.enum(['Paid', 'Pending', 'Partial']),
  billPdfUrl: z.string().url().optional(),
  billPdfFile: z
    .any()
    .optional()
    .refine(
      (files) => !files || files.length === 0 || files[0].size <= MAX_FILE_SIZE,
      `Max file size is 5MB.`
    )
    .refine(
      (files) => !files || files.length === 0 || ACCEPTED_FILE_TYPES.includes(files[0].type),
      'Only .pdf files are accepted.'
    ),
});

export type MaizePurchaseFormValues = z.infer<typeof maizePurchaseSchema>;
