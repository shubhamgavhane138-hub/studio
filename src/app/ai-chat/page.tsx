'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, User, Bot, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { PageHeader } from '@/components/page-header';
import { chatWithAgent, AgentInput } from '@/ai/flows/agent-flow';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { SilageSale, MaizePurchase, SoyabinPurchase, SoyabinSale, Purchase, OtherExpense } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface Message {
  role: 'user' | 'agent';
  content: string;
}

export default function AIChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Data fetching from all tables
  const silageSalesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'silageSales') : null), [firestore, user]);
  const { data: silageSales, isLoading: silageSalesLoading } = useCollection<SilageSale>(silageSalesQuery);
  const maizePurchasesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'maizePurchases') : null), [firestore, user]);
  const { data: maizePurchases, isLoading: maizePurchasesLoading } = useCollection<MaizePurchase>(maizePurchasesQuery);
  const soyabinPurchasesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'soyabinSeedPurchases') : null), [firestore, user]);
  const { data: soyabinPurchases, isLoading: soyabinPurchasesLoading } = useCollection<SoyabinPurchase>(soyabinPurchasesQuery);
  const soyabinSalesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'soyabinSeedSales') : null), [firestore, user]);
  const { data: soyabinSales, isLoading: soyabinSalesLoading } = useCollection<SoyabinSale>(soyabinSalesQuery);
  const generalPurchasesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'purchases') : null), [firestore, user]);
  const { data: generalPurchases, isLoading: generalPurchasesLoading } = useCollection<Purchase>(generalPurchasesQuery);
  const otherExpensesQuery = useMemoFirebase(() => (user ? collection(firestore, 'users', user.uid, 'otherExpenses') : null), [firestore, user]);
  const { data: otherExpenses, isLoading: otherExpensesLoading } = useCollection<OtherExpense>(otherExpensesQuery);
  
  const isDataLoading = silageSalesLoading || maizePurchasesLoading || soyabinPurchasesLoading || soyabinSalesLoading || generalPurchasesLoading || otherExpensesLoading;

  useEffect(() => {
    if (scrollAreaRef.current) {
        // Use `scrollHeight` to get the total height of the content
        scrollAreaRef.current.scrollTo(0, scrollAreaRef.current.scrollHeight);
    }
}, [messages]);


  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isDataLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    const agentInput: AgentInput = {
        query: input,
        silageSales: silageSales || [],
        maizePurchases: maizePurchases || [],
        soyabinPurchases: soyabinPurchases || [],
        soyabinSales: soyabinSales || [],
        generalPurchases: generalPurchases || [],
        otherExpenses: otherExpenses || [],
    };

    try {
      const result = await chatWithAgent(agentInput);
      const agentMessage: Message = { role: 'agent', content: result };
      setMessages(prev => [...prev, agentMessage]);
    } catch (error) {
      console.error("AI Agent failed:", error);
      toast({
        variant: "destructive",
        title: "Agent Error",
        description: "There was an error communicating with the AI. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };
  
  const initialMessage: Message = {
    role: 'agent',
    content: "Hello! I'm your agricultural finance assistant. Ask me anything about your sales, purchases, or expenses. For example: 'Show me all pending payments for silage sales' or 'What were the total expenses this month?'"
  };

  return (
    <div className="w-full h-full flex flex-col">
      <PageHeader
        title="Chat with AI Agent"
        description="Ask questions about your financial data in plain English."
      />

      <Card className="flex-1 flex flex-col">
        <CardContent className="flex-1 flex flex-col p-0">
          <ScrollArea className="flex-1 p-6" ref={scrollAreaRef}>
            <div className="space-y-6">
                {messages.length === 0 && (
                    <div className={cn('flex items-start gap-3')}>
                        <Avatar className="h-9 w-9 border border-primary">
                          <AvatarFallback><Bot className="h-5 w-5"/></AvatarFallback>
                        </Avatar>
                        <div className="rounded-lg bg-muted p-3 max-w-xl">
                          <p className="text-sm">{initialMessage.content}</p>
                        </div>
                    </div>
                )}
              {messages.map((message, index) => (
                <div key={index} className={cn('flex items-start gap-3', message.role === 'user' && 'justify-end')}>
                  {message.role === 'agent' && (
                     <Avatar className="h-9 w-9 border border-primary">
                        <AvatarFallback><Bot className="h-5 w-5"/></AvatarFallback>
                     </Avatar>
                  )}
                  <div className={cn(
                    'rounded-lg p-3 max-w-xl',
                    message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'
                  )}>
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                   {message.role === 'user' && (
                    <Avatar className="h-9 w-9">
                        <AvatarFallback>{user?.email?.[0].toUpperCase()}</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              {loading && (
                 <div className={cn('flex items-start gap-3')}>
                    <Avatar className="h-9 w-9 border border-primary">
                        <AvatarFallback><Loader2 className="h-5 w-5 animate-spin"/></AvatarFallback>
                    </Avatar>
                    <div className="rounded-lg bg-muted p-3 max-w-xl">
                        <p className="text-sm text-muted-foreground">Thinking...</p>
                    </div>
                </div>
              )}
            </div>
          </ScrollArea>
          <div className="border-t p-4 bg-background">
             <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={isDataLoading ? "Loading data..." : "Ask the AI a question..."}
                  className="flex-1"
                  disabled={loading || isDataLoading}
                />
                <Button type="submit" disabled={loading || isDataLoading || !input.trim()}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  <span className="sr-only">Send</span>
                </Button>
              </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
