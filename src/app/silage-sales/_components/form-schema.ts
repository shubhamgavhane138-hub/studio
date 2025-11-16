import { z } from 'zod';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_FILE_TYPES = ['application/pdf'];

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
  invoicePdfUrl: z.string().url().optional(),
  invoicePdfFile: z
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
}).superRefine((data, ctx) => {
    if (data.paymentStatus === 'Partial' || data.paymentStatus === 'Paid') {
        if (data.paidAmount === undefined || data.paidAmount === null || isNaN(data.paidAmount)) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Paid amount is required for Partial or Paid status.',
                path: ['paidAmount'],
            });
        } else if(data.paidAmount <= 0) {
             ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Paid amount must be greater than zero.',
                path: ['paidAmount'],
            });
        }
    }
});


export type SilageSaleFormValues = z.infer<typeof silageSaleSchema>;
