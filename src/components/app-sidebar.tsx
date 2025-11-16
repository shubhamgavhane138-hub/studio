
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Sprout,
  Wheat,
  DollarSign,
  ShoppingCart,
  Package,
  Leaf,
  LogOut,
  Loader2,
  ChevronDown,
  BrainCircuit,
  MessageCircle,
} from 'lucide-react';

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenuSub,
  SidebarMenuSubButton,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useAuth, useUser } from '@/firebase';
import { Button } from './ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const fpcItems = [
  { href: '/silage-sales', label: 'Silage Sales', icon: Sprout },
  { href: '/maize-purchases', label: 'Maize Purchase', icon: Wheat },
  { href: '/expenses', label: 'Other Expenses', icon: DollarSign },
  { href: '/other-purchases', label: 'General Purchases', icon: ShoppingCart },
];

const soyabinItems = [
  { href: '/soyabin-purchases', label: 'Soybean Purchase', icon: Package },
  { href: '/soyabin-sales', label: 'Soybean Sales', icon: Sprout },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const userAvatar = PlaceHolderImages.find(img => img.id === 'user-avatar');
  const [fpcOpen, setFpcOpen] = useState(true);
  const [soyabinOpen, setSoyabinOpen] = useState(true);

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/login');
  };

  const isSubItemActive = (items: { href: string }[]) => {
    return items.some(item => pathname.startsWith(item.href));
  };

  if (isUserLoading) {
    return (
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-3 p-2">
            <Leaf className="h-8 w-8 text-primary" />
            <h1 className="text-xl font-semibold text-sidebar-foreground">
              SURYASAKSHI
            </h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </SidebarContent>
      </Sidebar>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-3 p-2">
          <Leaf className="h-8 w-8 text-primary" />
          <h1 className="text-xl font-semibold text-sidebar-foreground">
            SURYASAKSHI
          </h1>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === '/'}>
              <Link href="/">
                <LayoutDashboard />
                <span>Dashboard</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <Collapsible open={fpcOpen} onOpenChange={setFpcOpen} className="w-full">
            <CollapsibleTrigger className="w-full">
              <div
                className={cn(
                  'flex w-full items-center justify-between rounded-md p-2 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  isSubItemActive(fpcItems) && 'text-sidebar-accent-foreground'
                )}
              >
                <span>SURYASAKSHI FPC</span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform',
                    fpcOpen && 'rotate-180'
                  )}
                />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                {fpcItems.map(item => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuSubButton
                      asChild
                      isActive={pathname.startsWith(item.href)}
                    >
                      <Link href={item.href}>
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenuSub>
            </CollapsibleContent>
          </Collapsible>

          <Collapsible open={soyabinOpen} onOpenChange={setSoyabinOpen} className="w-full">
            <CollapsibleTrigger className="w-full">
              <div
                className={cn(
                  'flex w-full items-center justify-between rounded-md p-2 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  isSubItemActive(soyabinItems) && 'text-sidebar-accent-foreground'
                )}
              >
                <span>SOYABIN SEED</span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform',
                    soyabinOpen && 'rotate-180'
                  )}
                />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                {soyabinItems.map(item => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuSubButton
                      asChild
                      isActive={pathname.startsWith(item.href)}
                    >
                      <Link href={item.href}>
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenuSub>
            </CollapsibleContent>
          </Collapsible>
          
           <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === '/ai-analysis'}>
                <Link href="/ai-analysis">
                    <BrainCircuit />
                    <span>AI Analysis</span>
                </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === '/ai-chat'}>
              <Link href="/ai-chat">
                  <MessageCircle />
                  <span>Chat with AI</span>
              </Link>
              </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center justify-between p-2">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarImage
                src={user?.photoURL || userAvatar?.imageUrl}
                alt="User"
                data-ai-hint={userAvatar?.imageHint}
              />
              <AvatarFallback>
                {user?.email?.[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="truncate text-sm font-medium text-sidebar-foreground">
                {user?.displayName || user?.email}
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            className="text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
            aria-label="Log out"
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
