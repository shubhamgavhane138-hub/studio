export type PaymentStatus = 'Paid' | 'Pending' | 'Partial';

export interface SilageSale {
  id: string;
  buyerName: string;
  buyerContact?: string;
  address?: string;
  invoiceNo?: string;
  date: string;
  weight: number; // in kgs
  rate: number; // per kg
  paymentStatus: PaymentStatus;
  totalAmount: number;
  paidAmount?: number;
  invoicePdfUrl?: string; // URL to the uploaded invoice in Firebase Storage
}

export interface Purchase {
  id: string;
  sellerName: string;
  sellerContact?: string;
  date: string;
  product: string;
  quantity: number;
  rate: number;
  totalAmount: number;
}

export interface MaizePurchase {
  id: string;
  farmerName: string;
  address?: string;
  date: string;
  weight: number; // in kgs
  rate: number; // per kg
  paymentStatus: PaymentStatus;
  totalAmount: number;
}

export interface OtherExpense {
  id: string;
  expenseName: string;
  date: string;
  amount: number;
}

export interface SoyabinPurchase {
  id: string;
  sellerName: string;
  date: string;
  weight: number; // in quintals
  rate: number; // per quintal
  paymentStatus: PaymentStatus;
  totalAmount: number;
}

export interface SoyabinSale {
  id: string;
  buyerName: string;
  date: string;
  quantity: number; // in units/bags
  rate: number; // per unit/bag
  paymentStatus: PaymentStatus;
  totalAmount: number;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userEmail: string;
  action: string;
  timestamp: {
    seconds: number;
    nanoseconds: number;
  };
}
