import { subDays, format } from 'date-fns';
import type { SilageSale, Purchase, MaizePurchase, Expense, SoyabinPurchase, SoyabinSale, PaymentStatus } from './types';

const today = new Date();

export const generateId = () => Math.random().toString(36).substring(2, 10);

const paymentStatuses: PaymentStatus[] = ['Paid', 'Pending', 'Partial'];

export const silageSales: SilageSale[] = [
  { id: generateId(), buyerName: 'Gopal Dairy', date: format(subDays(today, 2), 'yyyy-MM-dd'), weight: 5000, rate: 3.5, paymentStatus: 'Paid', totalAmount: 17500 },
  { id: generateId(), buyerName: 'Krishna Farms', date: format(subDays(today, 5), 'yyyy-MM-dd'), weight: 7200, rate: 3.4, paymentStatus: 'Pending', totalAmount: 24480 },
  { id: generateId(), buyerName: 'Radha Cattle Feed', date: format(subDays(today, 10), 'yyyy-MM-dd'), weight: 4500, rate: 3.5, paymentStatus: 'Paid', totalAmount: 15750 },
  { id: generateId(), buyerName: 'Nandini Milk Co.', date: format(subDays(today, 15), 'yyyy-MM-dd'), weight: 10000, rate: 3.3, paymentStatus: 'Partial', totalAmount: 33000 },
  { id: generateId(), buyerName: 'Gopal Dairy', date: format(subDays(today, 20), 'yyyy-MM-dd'), weight: 5200, rate: 3.5, paymentStatus: 'Paid', totalAmount: 18200 },
];

export const soyabinSales: SoyabinSale[] = [
  { id: generateId(), buyerName: 'Farmer Rajesh', date: format(subDays(today, 7), 'yyyy-MM-dd'), quantity: 50, rate: 1200, paymentStatus: 'Paid', totalAmount: 60000 },
  { id: generateId(), buyerName: 'Suresh Agri Store', date: format(subDays(today, 14), 'yyyy-MM-dd'), quantity: 120, rate: 1180, paymentStatus: 'Paid', totalAmount: 141600 },
  { id: generateId(), buyerName: 'Kisan Seva Kendra', date: format(subDays(today, 21), 'yyyy-MM-dd'), quantity: 75, rate: 1200, paymentStatus: 'Pending', totalAmount: 90000 },
  { id: generateId(), buyerName: 'Farmer Anita', date: format(subDays(today, 28), 'yyyy-MM-dd'), quantity: 30, rate: 1250, paymentStatus: 'Paid', totalAmount: 37500 },
];

export const maizePurchases: MaizePurchase[] = [
  { id: generateId(), farmerName: 'Ramesh Patel', date: format(subDays(today, 3), 'yyyy-MM-dd'), weight: 15000, rate: 2.1, paymentStatus: 'Paid', totalAmount: 31500 },
  { id: generateId(), farmerName: 'Sita Devi', date: format(subDays(today, 8), 'yyyy-MM-dd'), weight: 22000, rate: 2.0, paymentStatus: 'Pending', totalAmount: 44000 },
  { id: generateId(), farmerName: 'Mohan Kumar', date: format(subDays(today, 12), 'yyyy-MM-dd'), weight: 18000, rate: 2.1, paymentStatus: 'Paid', totalAmount: 37800 },
  { id: generateId(), farmerName: 'Geeta Singh', date: format(subDays(today, 18), 'yyyy-MM-dd'), weight: 25000, rate: 1.9, paymentStatus: 'Partial', totalAmount: 47500 },
];

export const soyabinPurchases: SoyabinPurchase[] = [
  { id: generateId(), sellerName: 'National Seeds Corp', date: format(subDays(today, 30), 'yyyy-MM-dd'), weight: 2000, rate: 1050, paymentStatus: 'Paid', totalAmount: 2100000 },
  { id: generateId(), sellerName: 'AgriGold Seeds', date: format(subDays(today, 45), 'yyyy-MM-dd'), weight: 3000, rate: 1040, paymentStatus: 'Paid', totalAmount: 3120000 },
];

export const otherPurchases: Purchase[] = [
  { id: generateId(), sellerName: 'Tractor World', date: format(subDays(today, 40), 'yyyy-MM-dd'), product: 'Tractor Parts', amount: 25000 },
  { id: generateId(), sellerName: 'Fertilizer & Co.', date: format(subDays(today, 25), 'yyyy-MM-dd'), product: 'Urea Bags (50)', amount: 15000 },
  { id: generateId(), sellerName: 'Local Hardware', date: format(subDays(today, 10), 'yyyy-MM-dd'), product: 'Tarpaulin Sheets', amount: 8000 },
];

export const expenses: Expense[] = [
  { id: generateId(), name: 'Diesel Fuel', date: format(subDays(today, 2), 'yyyy-MM-dd'), amount: 5000 },
  { id: generateId(), name: 'Labor Wages', date: format(subDays(today, 7), 'yyyy-MM-dd'), amount: 12000 },
  { id: generateId(), name: 'Electricity Bill', date: format(subDays(today, 15), 'yyyy-MM-dd'), amount: 7500 },
  { id: generateId(), name: 'Machinery Repair', date: format(subDays(today, 20), 'yyyy-MM-dd'), amount: 18000 },
];
