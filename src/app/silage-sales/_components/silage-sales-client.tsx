'use client';

import { useState, useMemo, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MoreHorizontal, PlusCircle, Download, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { collection, doc, serverTimestamp } from 'firebase/firestore';

import type { SilageSale, PaymentStatus } from '@/lib/types';
import { silageSaleSchema, type SilageSaleFormValues } from './form-schema';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection, useMemoFirebase, setDocumentNonBlocking, deleteDocumentNonBlocking, addDocumentNonBlocking } from '@/firebase';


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
import { Skeleton } from '@/components/ui/skeleton';
import { DateFilter } from '@/components/date-filter';

export function SilageSalesClient() {
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const salesQuery = useMemoFirebase(
    () => user ? collection(firestore, 'users', user.uid, 'silageSales') : null,
    [firestore, user]
  );
  const { data: sales, isLoading } = useCollection<SilageSale>(salesQuery);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSale, setEditingSale] = useState<SilageSale | null>(null);
  const [deleteSale, setDeleteSale] = useState<SilageSale | null>(null);
  const [totalAmount, setTotalAmount] = useState(0);

  const form = useForm<SilageSaleFormValues>({
    resolver: zodResolver(silageSaleSchema),
    defaultValues: {
      buyerName: '',
      buyerContact: '',
      address: '',
      invoiceNo: '',
      date: new Date().toISOString().split('T')[0],
      weight: 0,
      rate: 0,
      paymentStatus: 'Pending',
      paidAmount: 0,
    },
  });

  const watchWeight = useWatch({ control: form.control, name: 'weight' });
  const watchRate = useWatch({ control: form.control, name: 'rate' });

  useEffect(() => {
    const weight = parseFloat(watchWeight as any) || 0;
    const rate = parseFloat(watchRate as any) || 0;
    setTotalAmount(weight * rate);
  }, [watchWeight, watchRate]);

  const filteredSales = useMemo(() => {
    if (!sales) return [];
    return sales.filter(sale =>
      sale.buyerName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [sales, searchTerm]);

  const handleEdit = (sale: SilageSale) => {
    setEditingSale(sale);
    form.reset({
      ...sale,
      date: format(new Date(sale.date), 'yyyy-MM-dd'),
    });
    setTotalAmount(sale.totalAmount);
    setIsFormOpen(true);
  };
  
  const addActivityLog = (action: string) => {
    if (!user) return;
    const logRef = collection(firestore, 'users', user.uid, 'activityLog');
    const logId = doc(logRef).id;
    addDocumentNonBlocking(logRef, {
        id: logId,
        userId: user.uid,
        userEmail: user.email,
        action,
        timestamp: serverTimestamp()
    });
  }

  const handleDelete = () => {
    if (!deleteSale || !user) return;
    const docRef = doc(firestore, 'users', user.uid, 'silageSales', deleteSale.id);
    deleteDocumentNonBlocking(docRef);
    addActivityLog(`Deleted silage sale to "${deleteSale.buyerName}".`);
    toast({ title: 'Sale deleted', description: `Sale to "${deleteSale.buyerName}" has been deleted.` });
    setDeleteSale(null);
  };

  const onSubmit = (values: SilageSaleFormValues) => {
    if (!user) return;
    
    const finalTotalAmount = values.weight * values.rate;
    const id = editingSale ? editingSale.id : doc(collection(firestore, 'users', user.uid, 'silageSales')).id;
    const saleData: SilageSale = {
      id,
      ...values,
      totalAmount: finalTotalAmount,
    };
    
    const docRef = doc(firestore, 'users', user.uid, 'silageSales', id);
    setDocumentNonBlocking(docRef, saleData, { merge: true });

    const action = editingSale ? `Updated silage sale for "${values.buyerName}".` : `Created a new silage sale for "${values.buyerName}".`;
    addActivityLog(action);
    
    toast({ 
      title: editingSale ? 'Sale updated' : 'Sale added', 
      description: `Sale to "${values.buyerName}" has been saved.` 
    });

    form.reset();
    setIsFormOpen(false);
    setEditingSale(null);
  };

  const openForm = () => {
    setEditingSale(null);
    form.reset({
      buyerName: '',
      buyerContact: '',
      address: '',
      invoiceNo: '',
      date: new Date().toISOString().split('T')[0],
      weight: 0,
      rate: 0,
      paymentStatus: 'Pending',
      paidAmount: 0,
    });
    setTotalAmount(0);
    setIsFormOpen(true);
  };
  
  const paymentStatusOptions: PaymentStatus[] = ['Pending', 'Paid', 'Partial'];

  return (
    <>
      <PageHeader
        title="Silage Sales"
        description="Track silage sales, including buyer information, date, weight, rate, and payment status."
      >
        <div className="flex items-center gap-2">
            <DateFilter />
            <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Download
            </Button>
            <Button onClick={openForm}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Sale
            </Button>
        </div>
      </PageHeader>
      
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingSale ? 'Edit Sale' : 'Add New Sale'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="buyerName" render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Buyer Name</FormLabel><FormControl><Input placeholder="e.g., Gopal Dairy" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="buyerContact" render={({ field }) => (
                <FormItem><FormLabel>Mobile No.</FormLabel><FormControl><Input placeholder="e.g., 9876543210" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="invoiceNo" render={({ field }) => (
                <FormItem><FormLabel>Invoice No.</FormLabel><FormControl><Input placeholder="e.g., INV-001" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="address" render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Address</FormLabel><FormControl><Input placeholder="e.g., 123 Main St, Pune" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="date" render={({ field }) => (
                <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
               <FormField control={form.control} name="weight" render={({ field }) => (
                <FormItem><FormLabel>Weight (kg)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="rate" render={({ field }) => (
                <FormItem><FormLabel>Rate (per kg)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
               <FormField control={form.control} name="paymentStatus" render={({ field }) => (
                <FormItem><FormLabel>Payment Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger></FormControl>
                    <SelectContent>{paymentStatusOptions.map(status => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )}/>
              <FormField control={form.control} name="paidAmount" render={({ field }) => (
                <FormItem><FormLabel>Paid Amount (₹)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <div className="col-span-1">
                <FormLabel>Total Amount (₹)</FormLabel>
                <Input
                  type="text"
                  readOnly
                  value={new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalAmount)}
                  className="mt-2 bg-muted"
                />
              </div>

              <DialogFooter className="col-span-2">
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
                  <TableHead>Invoice No.</TableHead>
                  <TableHead>Buyer Name</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Mobile No.</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Weight (kg)</TableHead>
                  <TableHead className="text-right">Rate</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead>Invoice PDF</TableHead>
                  <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                   Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-24 ml-auto" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-24 ml-auto" /></TableCell>
                      <TableCell className="text-center"><Skeleton className="h-6 w-16 mx-auto" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                    </TableRow>
                   ))
                ) : filteredSales.length > 0 ? (
                  filteredSales.map(sale => (
                    <TableRow key={sale.id}>
                      <TableCell>{sale.invoiceNo}</TableCell>
                      <TableCell className="font-medium">{sale.buyerName}</TableCell>
                      <TableCell>{sale.address}</TableCell>
                      <TableCell>{sale.buyerContact}</TableCell>
                      <TableCell>{new Date(sale.date).toLocaleDateString('en-IN')}</TableCell>
                      <TableCell className="text-right">{sale.weight.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(sale.rate)}</TableCell>
                      <TableCell className="text-right font-semibold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(sale.totalAmount)}</TableCell>
                      <TableCell className="text-right">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(sale.paidAmount || 0)}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={sale.paymentStatus === 'Paid' ? 'success' : sale.paymentStatus === 'Pending' ? 'destructive' : 'secondary'} className="capitalize">{sale.paymentStatus}</Badge>
                      </TableCell>
                      <TableCell>
                          <Button variant="ghost" size="icon">
                              <FileText className="h-4 w-4" />
                          </Button>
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
                  <TableRow><TableCell colSpan={12} className="h-24 text-center">No silage sales found.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

    