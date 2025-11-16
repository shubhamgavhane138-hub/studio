'use client';

import { useState, useMemo, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MoreHorizontal, PlusCircle, Download, ArrowLeft, Loader2, FileText, UploadCloud } from 'lucide-react';
import { format } from 'date-fns';
import { collection, doc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import Link from 'next/link';
import jsPDF from 'jspdf';
import 'jspdf-autotable';


import type { MaizePurchase, PaymentStatus } from '@/lib/types';
import { maizePurchaseSchema, type MaizePurchaseFormValues } from './form-schema';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection, useMemoFirebase, setDocumentNonBlocking, deleteDocumentNonBlocking, addDocumentNonBlocking, useStorage, updateDocumentNonBlocking } from '@/firebase';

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
  FormDescription,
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

export function MaizePurchasesClient() {
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  const storage = useStorage();

  const purchasesQuery = useMemoFirebase(
    () => user ? collection(firestore, 'users', user.uid, 'maizePurchases') : null,
    [firestore, user]
  );
  const { data: purchases, isLoading } = useCollection<MaizePurchase>(purchasesQuery);

  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState<MaizePurchase | null>(null);
  const [deletePurchase, setDeletePurchase] = useState<MaizePurchase | null>(null);
  const [totalAmount, setTotalAmount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);


  const form = useForm<MaizePurchaseFormValues>({
    resolver: zodResolver(maizePurchaseSchema),
    defaultValues: {
      farmerName: '',
      address: '',
      date: new Date().toISOString().split('T')[0],
      weight: '' as any,
      rate: '' as any,
      paymentStatus: 'Pending',
    },
  });

  const watchWeight = useWatch({ control: form.control, name: 'weight' });
  const watchRate = useWatch({ control: form.control, name: 'rate' });
  const billPdfFile = useWatch({ control: form.control, name: 'billPdfFile' });


  useEffect(() => {
    const weight = parseFloat(watchWeight as any) || 0;
    const rate = parseFloat(watchRate as any) || 0;
    setTotalAmount(weight * rate);
  }, [watchWeight, watchRate]);

  const filteredPurchases = useMemo(() => {
    if (!purchases) return [];
    return purchases.filter(purchase =>
      purchase.farmerName.toLowerCase().includes(searchTerm.toLowerCase())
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

  const handleEdit = (purchase: MaizePurchase) => {
    setEditingPurchase(purchase);
    form.reset({
      ...purchase,
      date: format(new Date(purchase.date), 'yyyy-MM-dd'),
      billPdfFile: undefined,
    });
    setTotalAmount(purchase.totalAmount);
    setIsFormOpen(true);
  };
  
   const handleFileUpload = (file: File, docId: string) => {
      if (!user) return;
      const storageRef = ref(storage, `users/${user.uid}/maize-bills/${docId}_${file.name}`);
      const docRef = doc(firestore, 'users', user.uid, 'maizePurchases', docId);

      toast({ title: 'Uploading PDF...', description: 'Your bill is being uploaded in the background.' });

      uploadBytes(storageRef, file).then(snapshot => {
        getDownloadURL(snapshot.ref).then(downloadUrl => {
          updateDocumentNonBlocking(docRef, { billPdfUrl: downloadUrl });
          toast({ title: 'Upload successful!', description: 'Bill PDF has been linked.' });
        });
      }).catch(error => {
        console.error("File upload error:", error);
        toast({ variant: 'destructive', title: 'Upload failed', description: 'Could not upload the bill PDF.' });
      });
  };

  const handleDelete = () => {
    if (!deletePurchase || !user) return;
    const docRef = doc(firestore, 'users', user.uid, 'maizePurchases', deletePurchase.id);
    deleteDocumentNonBlocking(docRef);
    addActivityLog(`Deleted maize purchase from "${deletePurchase.farmerName}".`);
    toast({ title: 'Purchase deleted', description: `Purchase from "${deletePurchase.farmerName}" has been deleted.` });
    setDeletePurchase(null);
  };

  const onSubmit = async (values: MaizePurchaseFormValues) => {
    if (!user) return;
    setIsSubmitting(true);
    
    const finalTotalAmount = values.weight * values.rate;
    const id = editingPurchase ? editingPurchase.id : doc(collection(firestore, 'users', user.uid, 'maizePurchases')).id;
    
    const purchaseData: Omit<MaizePurchase, 'billPdfUrl' | 'id'> & { id?: string; billPdfUrl?: string } = {
        ...values,
        totalAmount: finalTotalAmount,
    };
    delete purchaseData.id;


    if (editingPurchase?.billPdfUrl && (!values.billPdfFile || values.billPdfFile.length === 0)) {
        purchaseData.billPdfUrl = editingPurchase.billPdfUrl;
    }
    
    const docRef = doc(firestore, 'users', user.uid, 'maizePurchases', id);
    // First, save the document without the URL.
    await setDocumentNonBlocking(docRef, { ...purchaseData, id }, { merge: true });

    if (values.billPdfFile && values.billPdfFile.length > 0) {
        const file = values.billPdfFile[0];
        const storageRef = ref(storage, `users/${user.uid}/maize-bills/${id}_${file.name}`);
        
        toast({ title: 'Uploading PDF...', description: 'Your bill is being uploaded.' });
        
        uploadBytes(storageRef, file).then(snapshot => {
            getDownloadURL(snapshot.ref).then(downloadUrl => {
                const docToUpdateRef = doc(firestore, 'users', user.uid, 'maizePurchases', id);
                updateDocumentNonBlocking(docToUpdateRef, { billPdfUrl: downloadUrl });
                toast({ title: 'Upload successful!', description: 'Bill PDF has been linked.' });
            });
        }).catch(error => {
            console.error("File upload error:", error);
            toast({ variant: 'destructive', title: 'Upload failed', description: 'Could not upload the bill PDF.' });
        });
    }

    const action = editingPurchase ? `Updated maize purchase from "${values.farmerName}".` : `Added a new maize purchase from "${values.farmerName}".`;
    addActivityLog(action);

    toast({
      title: editingPurchase ? 'Purchase updated' : 'Purchase added',
      description: `Purchase from "${values.farmerName}" has been saved.`
    });

    setIsSubmitting(false);
    form.reset();
    setIsFormOpen(false);
    setEditingPurchase(null);
  };

  const openForm = () => {
    setEditingPurchase(null);
    form.reset({
      farmerName: '',
      address: '',
      date: new Date().toISOString().split('T')[0],
      weight: '' as any,
      rate: '' as any,
      paymentStatus: 'Pending',
    });
    setTotalAmount(0);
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
    const tableColumns = ["ID", "Farmer Name", "Date", "Address", "Weight (kg)", "Rate", "Status", "Total Amount"];
    const tableRows: (string | number)[][] = [];

    filteredPurchases.forEach((purchase, index) => {
        const purchaseData = [
            index + 1,
            purchase.farmerName,
            new Date(purchase.date).toLocaleDateString('en-IN'),
            purchase.address || '-',
            purchase.weight,
            new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(purchase.rate),
            purchase.paymentStatus,
            new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(purchase.totalAmount),
        ];
        tableRows.push(purchaseData);
    });

    doc.autoTable({
      head: [tableColumns],
      body: tableRows,
      startY: 20,
    });
    doc.text("Maize Purchases Report", 14, 15);
    doc.save(`maize-purchases-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  }
  
  const paymentStatusOptions: PaymentStatus[] = ['Paid', 'Pending', 'Partial'];
  const fileRef = form.register('billPdfFile');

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
                <h1 className="text-2xl font-headline font-bold md:text-3xl">Maize Purchase</h1>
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
              <FormField control={form.control} name="farmerName" render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Farmer Name</FormLabel><FormControl><Input placeholder="e.g., Ramesh Patel" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField control={form.control} name="address" render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Address</FormLabel><FormControl><Input placeholder="e.g., Village, District" {...field} /></FormControl><FormMessage /></FormItem>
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
               <div className="col-span-2">
                <FormLabel>Total Amount (₹)</FormLabel>
                <Input
                  type="text"
                  readOnly
                  value={new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalAmount)}
                  className="mt-2 bg-muted"
                />
              </div>
              <FormField
                control={form.control}
                name="billPdfFile"
                render={({ field }) => (
                    <FormItem className="col-span-2">
                        <FormLabel>Bill PDF</FormLabel>
                        <FormControl>
                            <div className="relative">
                                <Input type="file" accept="application/pdf" {...fileRef} className="pr-12" />
                                <UploadCloud className="absolute right-3 top-2.5 h-5 w-5 text-muted-foreground" />
                            </div>
                        </FormControl>
                        <FormDescription>
                            {billPdfFile?.[0]?.name || (editingPurchase?.billPdfUrl && <a href={editingPurchase.billPdfUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-500 underline">View current bill</a>)}
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                )}
                />

              <DialogFooter className="col-span-2">
                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                <Button type="submit" disabled={isSubmitting}>{isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : editingPurchase ? 'Save Changes' : 'Add Purchase'}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={!!deletePurchase} onOpenChange={() => setDeletePurchase(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>This action will permanently delete the purchase record from "{deletePurchase?.farmerName}".</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card>
        <CardHeader>
            <CardTitle>All Maize Purchases</CardTitle>
            <CardDescription>Manage all maize purchases from farmers for the selected period.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="pb-4"><Input placeholder="Search by farmer name..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="max-w-sm" /></div>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Farmer Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead className="text-right">Weight (kg)</TableHead>
                  <TableHead className="text-right">Rate</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Total Amount</TableHead>
                  <TableHead>Bill PDF</TableHead>
                  <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-5 w-8" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                      <TableCell className="text-center"><Skeleton className="h-6 w-16 mx-auto" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-24 ml-auto" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredPurchases.length > 0 ? (
                  filteredPurchases.map((purchase, index) => (
                    <TableRow key={purchase.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell className="font-medium">{purchase.farmerName}</TableCell>
                      <TableCell>{new Date(purchase.date).toLocaleDateString('en-IN')}</TableCell>
                      <TableCell>{purchase.address}</TableCell>
                      <TableCell className="text-right">{purchase.weight.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(purchase.rate)}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={purchase.paymentStatus === 'Paid' ? 'success' : purchase.paymentStatus === 'Pending' ? 'destructive' : 'secondary'} className="capitalize">{purchase.paymentStatus}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(purchase.totalAmount)}</TableCell>
                      <TableCell>
                          <Button variant="ghost" size="icon" asChild disabled={!purchase.billPdfUrl}>
                              <a href={purchase.billPdfUrl} target="_blank" rel="noopener noreferrer">
                                <FileText className="h-4 w-4" />
                              </a>
                          </Button>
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
                  <TableRow><TableCell colSpan={10} className="h-24 text-center">No maize purchases found.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
