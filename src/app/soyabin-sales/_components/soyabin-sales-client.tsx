'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { format } from 'date-fns';

import type { SoyabinSale, PaymentStatus } from '@/lib/types';
import { soyabinSaleSchema, type SoyabinSaleFormValues } from './form-schema';
import { useToast } from '@/hooks/use-toast';
import { generateId } from '@/lib/data';

import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface SoyabinSalesClientProps {
  data: SoyabinSale[];
}

export function SoyabinSalesClient({ data }: SoyabinSalesClientProps) {
  const { toast } = useToast();
  const [sales, setSales] = useState<SoyabinSale[]>(data);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSale, setEditingSale] = useState<SoyabinSale | null>(null);
  const [deleteSale, setDeleteSale] = useState<SoyabinSale | null>(null);

  const form = useForm<SoyabinSaleFormValues>({
    resolver: zodResolver(soyabinSaleSchema),
    defaultValues: {
      buyerName: '',
      date: new Date().toISOString().split('T')[0],
      quantity: 0,
      rate: 0,
      paymentStatus: 'Pending',
    },
  });

  const filteredSales = useMemo(() => {
    return sales.filter(sale =>
      sale.buyerName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [sales, searchTerm]);

  const handleEdit = (sale: SoyabinSale) => {
    setEditingSale(sale);
    form.reset({
      ...sale,
      date: format(new Date(sale.date), 'yyyy-MM-dd'),
    });
    setIsFormOpen(true);
  };

  const handleDelete = () => {
    if (!deleteSale) return;
    setSales(sales.filter(s => s.id !== deleteSale.id));
    toast({ title: 'Sale deleted', description: `Sale to "${deleteSale.buyerName}" has been deleted.` });
    setDeleteSale(null);
  };

  const onSubmit = (values: SoyabinSaleFormValues) => {
    const totalAmount = values.quantity * values.rate;
    if (editingSale) {
      const updatedSale: SoyabinSale = { ...editingSale, ...values, totalAmount };
      setSales(sales.map(s => (s.id === editingSale.id ? updatedSale : s)));
      toast({ title: 'Sale updated', description: `Sale to "${values.buyerName}" has been updated.` });
    } else {
      const newSale: SoyabinSale = {
        id: generateId(),
        ...values,
        totalAmount,
      };
      setSales([newSale, ...sales]);
      toast({ title: 'Sale added', description: `Sale to "${values.buyerName}" has been added.` });
    }
    form.reset();
    setIsFormOpen(false);
    setEditingSale(null);
  };

  const openForm = () => {
    setEditingSale(null);
    form.reset({
      buyerName: '',
      date: new Date().toISOString().split('T')[0],
      quantity: 0,
      rate: 0,
      paymentStatus: 'Pending',
    });
    setIsFormOpen(true);
  };
  
  const paymentStatusOptions: PaymentStatus[] = ['Paid', 'Pending', 'Partial'];

  return (
    <>
      <PageHeader
        title="Soyabin Seed Sales"
        description="Track sales of soyabin seeds with details on the buyer, sales date, quantity, rate, and payment status."
      >
        <Button onClick={openForm}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Sale
        </Button>
      </PageHeader>
      
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingSale ? 'Edit Sale' : 'Add New Sale'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="buyerName" render={({ field }) => (
                <FormItem><FormLabel>Buyer Name</FormLabel><FormControl><Input placeholder="e.g., Farmer Rajesh" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="date" render={({ field }) => (
                <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="quantity" render={({ field }) => (
                <FormItem><FormLabel>Quantity (bags)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="rate" render={({ field }) => (
                <FormItem><FormLabel>Rate (per bag)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="paymentStatus" render={({ field }) => (
                <FormItem><FormLabel>Payment Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger></FormControl>
                    <SelectContent>{paymentStatusOptions.map(status => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )}/>
              <DialogFooter>
                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                <Button type="submit">{editingSale ? 'Save Changes' : 'Add Sale'}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={!!deleteSale} onOpenChange={() => setDeleteSale(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>This action will permanently delete the sale record for "{deleteSale?.buyerName}".</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card>
        <CardContent>
          <div className="py-4"><Input placeholder="Search by buyer name..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="max-w-sm" /></div>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Buyer Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="text-right">Rate (₹)</TableHead>
                  <TableHead className="text-right">Total Amount (₹)</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSales.length > 0 ? (
                  filteredSales.map(sale => (
                    <TableRow key={sale.id}>
                      <TableCell className="font-medium">{sale.buyerName}</TableCell>
                      <TableCell>{sale.date}</TableCell>
                      <TableCell className="text-right">{sale.quantity.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right">{sale.rate.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-semibold">{sale.totalAmount.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={sale.paymentStatus === 'Paid' ? 'default' : sale.paymentStatus === 'Pending' ? 'destructive' : 'secondary'} className="capitalize">{sale.paymentStatus}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleEdit(sale)}>Edit</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setDeleteSale(sale)} className="text-destructive">Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={7} className="h-24 text-center">No results found.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
