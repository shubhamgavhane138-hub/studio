'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MoreHorizontal, PlusCircle, Loader2 } from 'lucide-react';
import { collection, doc, serverTimestamp } from 'firebase/firestore';

import type { OtherExpense } from '@/lib/types';
import { expenseSchema, type ExpenseFormValues } from './form-schema';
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
import { Skeleton } from '@/components/ui/skeleton';

export function ExpensesClient() {
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const expensesQuery = useMemoFirebase(
    () => user ? collection(firestore, 'users', user.uid, 'otherExpenses') : null,
    [firestore, user]
  );
  const { data: expenses, isLoading } = useCollection<OtherExpense>(expensesQuery);

  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<OtherExpense | null>(null);
  const [deleteExpense, setDeleteExpense] = useState<OtherExpense | null>(null);

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      expenseName: '',
      date: new Date().toISOString().split('T')[0],
      amount: '' as any,
    },
  });

  const filteredExpenses = useMemo(() => {
    if (!expenses) return [];
    return expenses.filter(expense =>
      expense.expenseName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [expenses, searchTerm]);
  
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

  const handleEdit = (expense: OtherExpense) => {
    setEditingExpense(expense);
    form.reset({
      expenseName: expense.expenseName,
      date: new Date(expense.date).toISOString().split('T')[0],
      amount: expense.amount,
    });
    setIsFormOpen(true);
  };

  const handleDelete = () => {
    if (!deleteExpense || !user) return;
    const docRef = doc(firestore, 'users', user.uid, 'otherExpenses', deleteExpense.id);
    deleteDocumentNonBlocking(docRef);
    addActivityLog(`Deleted expense: "${deleteExpense.expenseName}".`);
    toast({ title: 'Expense deleted', description: `Expense "${deleteExpense.expenseName}" has been deleted.` });
    setDeleteExpense(null);
  };

  const onSubmit = (values: ExpenseFormValues) => {
    if (!user) return;

    const id = editingExpense ? editingExpense.id : doc(collection(firestore, 'users', user.uid, 'otherExpenses')).id;
    const expenseData: OtherExpense = {
      id,
      expenseName: values.expenseName,
      date: values.date,
      amount: values.amount
    };

    const docRef = doc(firestore, 'users', user.uid, 'otherExpenses', id);
    setDocumentNonBlocking(docRef, expenseData, { merge: true });

    const action = editingExpense ? `Updated expense: "${values.expenseName}".` : `Added a new expense: "${values.expenseName}".`;
    addActivityLog(action);
    
    toast({
      title: editingExpense ? 'Expense updated' : 'Expense added',
      description: `Expense "${values.expenseName}" has been saved.`
    });

    form.reset();
    setIsFormOpen(false);
    setEditingExpense(null);
  };

  const openForm = () => {
    setEditingExpense(null);
    form.reset({
      expenseName: '',
      date: new Date().toISOString().split('T')[0],
      amount: '' as any,
    });
    setIsFormOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Other Expenses"
        description="Track other expenses related to farming operations."
      >
        <Button onClick={openForm}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Expense
        </Button>
      </PageHeader>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingExpense ? 'Edit Expense' : 'Add New Expense'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="expenseName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expense Name</FormLabel>
                    <FormControl><Input placeholder="e.g., Diesel Fuel" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl><Input type="date" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount (₹)</FormLabel>
                    <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                <Button type="submit">{editingExpense ? 'Save Changes' : 'Add Expense'}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteExpense} onOpenChange={() => setDeleteExpense(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the expense record for "{deleteExpense?.expenseName}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card>
        <CardContent>
          <div className="py-4">
            <Input
              placeholder="Search by expense name..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Expense Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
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
                      <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredExpenses.length > 0 ? (
                  filteredExpenses.map(expense => (
                    <TableRow key={expense.id}>
                      <TableCell className="font-medium">{expense.expenseName}</TableCell>
                      <TableCell>{new Date(expense.date).toLocaleDateString('en-IN')}</TableCell>
                      <TableCell className="text-right">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(expense.amount)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleEdit(expense)}>Edit</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setDeleteExpense(expense)} className="text-destructive">Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={4} className="h-24 text-center">No expenses found.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
