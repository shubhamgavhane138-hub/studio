import { subDays, format } from 'date-fns';
import type { SilageSale, Purchase, MaizePurchase, Expense, SoyabinPurchase, SoyabinSale, PaymentStatus } from './types';

const today = new Date();

export const generateId = () => Math.random().toString(36).substring(2, 10);

const paymentStatuses: PaymentStatus[] = ['Paid', 'Pending', 'Partial'];

// Note: This file now only contains mock data for initial structure.
// The application has been updated to use Firebase Firestore for data persistence.
// This data will not be displayed in the app unless Firebase connection fails.

export const silageSales: SilageSale[] = [];

export const soyabinSales: SoyabinSale[] = [];

export const maizePurchases: MaizePurchase[] = [];

export const soyabinPurchases: SoyabinPurchase[] = [];

export const otherPurchases: Purchase[] = [];

export const expenses: Expense[] = [];
