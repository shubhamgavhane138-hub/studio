'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MoreHorizontal, PlusCircle, Download, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { collection, doc, serverTimestamp } from 'firebase/firestore';
import Link from 'next/link';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

import type { Purchase } from '@/lib/types';
import { purchaseSchema, type PurchaseFormValues } from './form-schema';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection, useMemoFirebase, setDocumentNonBlocking, deleteDocumentNonBlocking, addDocumentNonBlocking } from '@/firebase';

import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Skeleton } from '@/components/ui/skeleton';
import { DateFilter } from '@/components/date-filter';

export function OtherPurchasesClient() {
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const purchasesQuery = useMemoFirebase(
    () => user ? collection(firestore, 'users', user.uid, 'purchases') : null,
    [firestore, user]
  );
  const { data: purchases, isLoading } = useCollection<Purchase>(purchasesQuery);

  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState<Purchase | null>(null);
  const [deletePurchase, setDeletePurchase] = useState<Purchase | null>(null);

  const form = useForm<PurchaseFormValues>({
    resolver: zodResolver(purchaseSchema),
    defaultValues: {
      sellerName: '',
      sellerContact: '',
      date: new Date().toISOString().split('T')[0],
      product: '',
      amount: '' as any,
    },
  });

  const filteredPurchases = useMemo(() => {
    if (!purchases) return [];
    return purchases.filter(purchase =>
      purchase.sellerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      purchase.product.toLowerCase().includes(searchTerm.toLowerCase())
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

  const handleEdit = (purchase: Purchase) => {
    setEditingPurchase(purchase);
    form.reset({
      ...purchase,
      date: format(new Date(purchase.date), 'yyyy-MM-dd'),
    });
    setIsFormOpen(true);
  };

  const handleDelete = () => {
    if (!deletePurchase || !user) return;
    const docRef = doc(firestore, 'users', user.uid, 'purchases', deletePurchase.id);
    deleteDocumentNonBlocking(docRef);
    addActivityLog(`Deleted purchase of "${deletePurchase.product}".`);
    toast({ title: 'Purchase deleted', description: `Purchase of "${deletePurchase.product}" has been deleted.` });
    setDeletePurchase(null);
  };

  const onSubmit = (values: PurchaseFormValues) => {
    if (!user) return;
    
    const id = editingPurchase ? editingPurchase.id : doc(collection(firestore, 'users', user.uid, 'purchases')).id;
    const purchaseData: Purchase = {
      id,
      sellerName: values.sellerName,
      sellerContact: values.sellerContact,
      date: values.date,
      product: values.product,
      amount: values.amount
    };
    
    const docRef = doc(firestore, 'users', user.uid, 'purchases', id);
    setDocumentNonBlocking(docRef, purchaseData, { merge: true });
    
    const action = editingPurchase ? `Updated purchase of "${values.product}".` : `Added a new purchase of "${values.product}".`;
    addActivityLog(action);

    toast({
      title: editingPurchase ? 'Purchase updated' : 'Purchase added',
      description: `Purchase of "${values.product}" has been saved.`
    });

    form.reset();
    setIsFormOpen(false);
    setEditingPurchase(null);
  };

  const openForm = () => {
    setEditingPurchase(null);
    form.reset({
      sellerName: '',
      sellerContact: '',
      date: new Date().toISOString().split('T')[0],
      product: '',
      amount: '' as any,
    });
    setIsFormOpen(true);
  };
  
  const handleDownload = () => {
    if (!filteredPurchases || filteredPurchases.length === 0) {
        toast({
            variant: 'destructive',
            title: 'No data available',
            description: 'There is no data to download.',
        });
        return;
    }

    const doc = new jsPDF();
    const tableColumns = ["ID", "Seller Name", "Mobile No.", "Product", "Date", "Amount"];
    const tableRows: (string | number)[][] = [];

    filteredPurchases.forEach(purchase => {
        const purchaseData = [
            purchase.id.substring(0, 8),
            purchase.sellerName,
            purchase.sellerContact || '-',
            purchase.product,
            new Date(purchase.date).toLocaleDateString('en-IN'),
            new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(purchase.amount),
        ];
        tableRows.push(purchaseData);
    });

    doc.autoTable({
      head: [tableColumns],
      body: tableRows,
      startY: 20,
    });
    doc.text("General Purchases Report", 14, 15);
    doc.save(`general-purchases-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  }

  return (
    <>
      <PageHeader>
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
                <Link href="/">
                    <ArrowLeft />
                </Link>
            </Button>
            <div className="grid gap-1">
                <h1 className="text-2xl font-headline font-bold md:text-3xl">General Purchases</h1>
            </div>
        </div>
        <div className="flex items-center gap-2">
            <DateFilter />
            <Button variant="outline" onClick={handleDownload}>
                <Download className="mr-2 h-4 w-4" />
                Download
            </Button>
            <Button onClick={openForm}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Purchase
            </Button>
        </div>
      </PageHeader>
      
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingPurchase ? 'Edit Purchase' : 'Add New Purchase'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="sellerName" render={({ field }) => (
                <FormItem><FormLabel>Seller Name</FormLabel><FormControl><Input placeholder="e.g., Tractor World" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
               <FormField control={form.control} name="sellerContact" render={({ field }) => (
                <FormItem><FormLabel>Mobile No.</FormLabel><FormControl><Input placeholder="e.g., 9876543210" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="product" render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Product/Material</FormLabel><FormControl><Input placeholder="e.g., Tractor Parts" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="date" render={({ field }) => (
                <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="amount" render={({ field }) => (
                <FormItem><FormLabel>Amount (₹)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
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
            <AlertDialogDescription>This action will permanently delete the purchase record for "{deletePurchase?.product}".</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card>
        <CardHeader>
            <CardTitle>All General Purchases</CardTitle>
            <CardDescription>Track all general product and supply purchases for the selected period.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="pb-4"><Input placeholder="Search by seller or product..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="max-w-sm" /></div>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Seller Name</TableHead>
                  <TableHead>Mobile No.</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-24 ml-auto" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredPurchases.length > 0 ? (
                  filteredPurchases.map(purchase => (
                    <TableRow key={purchase.id}>
                      <TableCell className="font-mono text-xs">{purchase.id.substring(0,8)}</TableCell>
                      <TableCell className="font-medium">{purchase.sellerName}</TableCell>
                      <TableCell>{purchase.sellerContact}</TableCell>
                      <TableCell>{purchase.product}</TableCell>
                      <TableCell>{new Date(purchase.date).toLocaleDateString('en-IN')}</TableCell>
                      <TableCell className="text-right font-semibold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(purchase.amount)}</TableCell>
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
                  <TableRow><TableCell colSpan={7} className="h-24 text-center">No purchases found.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
