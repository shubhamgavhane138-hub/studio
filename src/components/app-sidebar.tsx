'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Sprout,
  Tractor,
  Package,
  ShoppingCart,
  DollarSign,
  BrainCircuit,
  Leaf,
} from 'lucide-react';

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/silage-sales', label: 'Silage Sales', icon: Sprout },
  { href: '/soyabin-sales', label: 'Soyabin Sales', icon: Leaf },
  { href: '/maize-purchases', label: 'Maize Purchases', icon: Tractor },
  { href: '/soyabin-purchases', label: 'Soyabin Purchases', icon: Package },
  { href: '/other-purchases', label: 'Other Purchases', icon: ShoppingCart },
  { href: '/expenses', label: 'Expenses', icon: DollarSign },
  { href: '/ai-analysis', label: 'AI Analysis', icon: BrainCircuit },
];

export function AppSidebar() {
  const pathname = usePathname();
  const userAvatar = PlaceHolderImages.find(img => img.id === 'user-avatar');

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-3 p-2">
          <svg
            className="h-8 w-8 text-accent"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12,2C17.52,2 22,6.48 22,12C22,17.52 17.52,22 12,22C6.48,22 2,17.52 2,12C2,6.48 6.48,2 12,2M12,4C7.58,4 4,7.58 4,12C4,16.42 7.58,20 12,20C16.42,20 20,16.42 20,12C20,7.58 16.42,4 12,4M12,6.5C14.2,6.5 16.12,7.74 17.2,9.5L15.71,10.29C14.93,9.05 13.54,8.5 12,8.5C10.46,8.5 9.07,9.05 8.29,10.29L6.8,9.5C7.88,7.74 9.8,6.5 12,6.5M12,11.5A2.5,2.5 0 0,1 14.5,14A2.5,2.5 0 0,1 12,16.5A2.5,2.5 0 0,1 9.5,14A2.5,2.5 0 0,1 12,11.5Z" />
          </svg>
          <h1 className="text-xl font-headline font-semibold text-sidebar-foreground">
            Suryasakshi
          </h1>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={{ children: item.label }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center gap-3 p-2">
          <Avatar className="h-9 w-9">
            <AvatarImage
              src={userAvatar?.imageUrl}
              alt="User"
              data-ai-hint={userAvatar?.imageHint}
            />
            <AvatarFallback>AD</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-sidebar-foreground">
              Admin
            </span>
            <span className="text-xs text-sidebar-foreground/70">
              admin@suryasakshi.com
            </span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
