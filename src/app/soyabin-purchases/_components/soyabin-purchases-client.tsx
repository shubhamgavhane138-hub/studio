'use client';

import { useState, useMemo, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { format } from 'date-fns';
import { collection, doc, serverTimestamp } from 'firebase/firestore';

import type { SoyabinPurchase, PaymentStatus } from '@/lib/types';
import { soyabinPurchaseSchema, type SoyabinPurchaseFormValues } from './form-schema';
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

export function SoyabinPurchasesClient() {
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const purchasesQuery = useMemoFirebase(
    () => user ? collection(firestore, 'users', user.uid, 'soyabinSeedPurchases') : null,
    [firestore, user]
  );
  const { data: purchases, isLoading } = useCollection<SoyabinPurchase>(purchasesQuery);

  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState<SoyabinPurchase | null>(null);
  const [deletePurchase, setDeletePurchase] = useState<SoyabinPurchase | null>(null);
  const [totalAmount, setTotalAmount] = useState(0);

  const form = useForm<SoyabinPurchaseFormValues>({
    resolver: zodResolver(soyabinPurchaseSchema),
    defaultValues: {
      sellerName: '',
      date: new Date().toISOString().split('T')[0],
      weight: '' as any,
      rate: '' as any,
      paymentStatus: 'Pending',
    },
  });

  const watchWeight = useWatch({ control: form.control, name: 'weight' });
  const watchRate = useWatch({ control: form.control, name: 'rate' });

  useEffect(() => {
    const weight = parseFloat(watchWeight as any) || 0;
    const rate = parseFloat(watchRate as any) || 0;
    setTotalAmount(weight * rate);
  }, [watchWeight, watchRate]);

  const filteredPurchases = useMemo(() => {
    if (!purchases) return [];
    return purchases.filter(purchase =>
      purchase.sellerName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [purchases, searchTerm]);
  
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

  const handleEdit = (purchase: SoyabinPurchase) => {
    setEditingPurchase(purchase);
    form.reset({
      ...purchase,
      date: format(new Date(purchase.date), 'yyyy-MM-dd'),
    });
    setTotalAmount(purchase.totalAmount);
    setIsFormOpen(true);
  };

  const handleDelete = () => {
    if (!deletePurchase || !user) return;
    const docRef = doc(firestore, 'users', user.uid, 'soyabinSeedPurchases', deletePurchase.id);
    deleteDocumentNonBlocking(docRef);
    addActivityLog(`Deleted soyabin purchase from "${deletePurchase.sellerName}".`);
    toast({ title: 'Purchase deleted', description: `Purchase from "${deletePurchase.sellerName}" has been deleted.` });
    setDeletePurchase(null);
  };

  const onSubmit = (values: SoyabinPurchaseFormValues) => {
    if (!user) return;
    const finalTotalAmount = values.weight * values.rate;
    const id = editingPurchase ? editingPurchase.id : doc(collection(firestore, 'users', user.uid, 'soyabinSeedPurchases')).id;
    const purchaseData: SoyabinPurchase = {
      id,
      ...values,
      totalAmount: finalTotalAmount,
    };
    
    const docRef = doc(firestore, 'users', user.uid, 'soyabinSeedPurchases', id);
    setDocumentNonBlocking(docRef, purchaseData, { merge: true });
    
    const action = editingPurchase ? `Updated soyabin purchase from "${values.sellerName}".` : `Added new soyabin purchase from "${values.sellerName}".`;
    addActivityLog(action);
    
    toast({
      title: editingPurchase ? 'Purchase updated' : 'Purchase added',
      description: `Purchase from "${values.sellerName}" has been saved.`
    });
    
    form.reset();
    setIsFormOpen(false);
    setEditingPurchase(null);
  };

  const openForm = () => {
    setEditingPurchase(null);
    form.reset({
      sellerName: '',
      date: new Date().toISOString().split('T')[0],
      weight: '' as any,
      rate: '' as any,
      paymentStatus: 'Pending',
    });
    setTotalAmount(0);
    setIsFormOpen(true);
  };
  
  const paymentStatusOptions: PaymentStatus[] = ['Paid', 'Pending', 'Partial'];

  return (
    <>
      <PageHeader
        title="Soyabin Seed Purchases"
        description="Track purchases of soyabin seeds."
      >
        <Button onClick={openForm}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Purchase
        </Button>
      </PageHeader>
      
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingPurchase ? 'Edit Purchase' : 'Add New Purchase'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="sellerName" render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Seller Name</FormLabel><FormControl><Input placeholder="e.g., National Seeds Corp" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="date" render={({ field }) => (
                <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="weight" render={({ field }) => (
                <FormItem><FormLabel>Weight (Quintal)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="rate" render={({ field }) => (
                <FormItem><FormLabel>Rate (per Quintal)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="paymentStatus" render={({ field }) => (
                <FormItem><FormLabel>Payment Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger></FormControl>
                    <SelectContent>{paymentStatusOptions.map(status => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )}/>
              <div className="col-span-2">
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
                <Button type="submit">{editingPurchase ? 'Save Changes' : 'Add Purchase'}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={!!deletePurchase} onOpenChange={() => setDeletePurchase(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>This action will permanently delete the purchase record from "{deletePurchase?.sellerName}".</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card>
        <CardContent>
          <div className="py-4"><Input placeholder="Search by seller name..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="max-w-sm" /></div>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Seller Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Weight (Quintal)</TableHead>
                  <TableHead className="text-right">Rate</TableHead>
                  <TableHead className="text-right">Total Amount</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-24 ml-auto" /></TableCell>
                      <TableCell className="text-center"><Skeleton className="h-6 w-16 mx-auto" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredPurchases.length > 0 ? (
                  filteredPurchases.map(purchase => (
                    <TableRow key={purchase.id}>
                      <TableCell className="font-medium">{purchase.sellerName}</TableCell>
                      <TableCell>{new Date(purchase.date).toLocaleDateString('en-IN')}</TableCell>
                      <TableCell className="text-right">{purchase.weight.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(purchase.rate)}</TableCell>
                      <TableCell className="text-right font-semibold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(purchase.totalAmount)}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={purchase.paymentStatus === 'Paid' ? 'success' : purchase.paymentStatus === 'Pending' ? 'destructive' : 'secondary'} className="capitalize">{purchase.paymentStatus}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleEdit(purchase)}>Edit</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setDeletePurchase(purchase)} className="text-destructive">Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={7} className="h-24 text-center">No soyabin purchases found.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
