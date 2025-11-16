'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { format } from 'date-fns';

import type { SoyabinPurchase, PaymentStatus } from '@/lib/types';
import { soyabinPurchaseSchema, type SoyabinPurchaseFormValues } from './form-schema';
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

interface SoyabinPurchasesClientProps {
  data: SoyabinPurchase[];
}

export function SoyabinPurchasesClient({ data }: SoyabinPurchasesClientProps) {
  const { toast } = useToast();
  const [purchases, setPurchases] = useState<SoyabinPurchase[]>(data);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState<SoyabinPurchase | null>(null);
  const [deletePurchase, setDeletePurchase] = useState<SoyabinPurchase | null>(null);

  const form = useForm<SoyabinPurchaseFormValues>({
    resolver: zodResolver(soyabinPurchaseSchema),
    defaultValues: {
      sellerName: '',
      date: new Date().toISOString().split('T')[0],
      weight: 0,
      rate: 0,
      paymentStatus: 'Pending',
    },
  });

  const filteredPurchases = useMemo(() => {
    return purchases.filter(purchase =>
      purchase.sellerName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [purchases, searchTerm]);

  const handleEdit = (purchase: SoyabinPurchase) => {
    setEditingPurchase(purchase);
    form.reset({
      ...purchase,
      date: format(new Date(purchase.date), 'yyyy-MM-dd'),
    });
    setIsFormOpen(true);
  };

  const handleDelete = () => {
    if (!deletePurchase) return;
    setPurchases(purchases.filter(p => p.id !== deletePurchase.id));
    toast({ title: 'Purchase deleted', description: `Purchase from "${deletePurchase.sellerName}" has been deleted.` });
    setDeletePurchase(null);
  };

  const onSubmit = (values: SoyabinPurchaseFormValues) => {
    const totalAmount = values.weight * values.rate;
    if (editingPurchase) {
      const updatedPurchase: SoyabinPurchase = { ...editingPurchase, ...values, totalAmount };
      setPurchases(purchases.map(p => (p.id === editingPurchase.id ? updatedPurchase : p)));
      toast({ title: 'Purchase updated', description: `Purchase from "${values.sellerName}" has been updated.` });
    } else {
      const newPurchase: SoyabinPurchase = {
        id: generateId(),
        ...values,
        totalAmount,
      };
      setPurchases([newPurchase, ...purchases]);
      toast({ title: 'Purchase added', description: `Purchase from "${values.sellerName}" has been added.` });
    }
    form.reset();
    setIsFormOpen(false);
    setEditingPurchase(null);
  };

  const openForm = () => {
    setEditingPurchase(null);
    form.reset({
      sellerName: '',
      date: new Date().toISOString().split('T')[0],
      weight: 0,
      rate: 0,
      paymentStatus: 'Pending',
    });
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
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingPurchase ? 'Edit Purchase' : 'Add New Purchase'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="sellerName" render={({ field }) => (
                <FormItem><FormLabel>Seller Name</FormLabel><FormControl><Input placeholder="e.g., National Seeds Corp" {...field} /></FormControl><FormMessage /></FormItem>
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
              <DialogFooter>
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
                  <TableHead className="text-right">Weight (kg)</TableHead>
                  <TableHead className="text-right">Rate (₹)</TableHead>
                  <TableHead className="text-right">Total Amount (₹)</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPurchases.length > 0 ? (
                  filteredPurchases.map(purchase => (
                    <TableRow key={purchase.id}>
                      <TableCell className="font-medium">{purchase.sellerName}</TableCell>
                      <TableCell>{purchase.date}</TableCell>
                      <TableCell className="text-right">{purchase.weight.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right">{purchase.rate.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-semibold">{purchase.totalAmount.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={purchase.paymentStatus === 'Paid' ? 'default' : purchase.paymentStatus === 'Pending' ? 'destructive' : 'secondary'} className="capitalize">{purchase.paymentStatus}</Badge>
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
