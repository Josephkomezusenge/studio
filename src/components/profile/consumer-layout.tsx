
"use client"

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  Home,
  Settings,
  Zap,
  Menu,
  FileText,
  User,
  LogOut,
  Wallet,
  BarChart,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ThemeToggle } from '../theme-toggle';
import { getConsumerDashboardData } from '@/services/consumer-data';

type Notification = {
  id: string;
  type: 'Low Balance' | 'Theft Alert' | 'Outage';
  message: string;
  date: string;
};

export function ConsumerDashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [username, setUsername] = useState('Consumer');
  
  useEffect(() => {
    async function loadData() {
        const data = await getConsumerDashboardData();
        setNotifications(data.notifications);
    }
    const userString = localStorage.getItem('user');
    if (userString) {
        const user = JSON.parse(userString);
        setUsername(user.username);
    }
    loadData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
        <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
          <Link
            href="/profile"
            className="flex items-center gap-2 text-lg font-semibold md:text-base"
          >
            <Zap className="h-6 w-6 text-primary" />
            <span className="sr-only">Kweza Power</span>
          </Link>
          <Link
            href="/profile"
            className="text-foreground transition-colors hover:text-foreground"
          >
            Dashboard
          </Link>
           <Link
            href="#"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Billing
          </Link>
          <Link
            href="#"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Settings
          </Link>
        </nav>
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="shrink-0 md:hidden"
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <nav className="grid gap-6 text-lg font-medium">
              <Link
                href="/profile"
                className="flex items-center gap-2 text-lg font-semibold"
              >
                <Zap className="h-6 w-6 text-primary" />
                <span className="sr-only">Kweza Power</span>
              </Link>
              <Link href="/profile" className="hover:text-foreground">
                Dashboard
              </Link>
               <Link
                href="#"
                className="text-muted-foreground hover:text-foreground"
              >
                Billing
              </Link>
              <Link
                href="#"
                className="text-muted-foreground hover:text-foreground"
              >
                Settings
              </Link>
            </nav>
          </SheetContent>
        </Sheet>
        <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
           <div className="ml-auto flex-1 sm:flex-initial" />
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative h-8 w-8 rounded-full">
                    <Bell className="h-5 w-5" />
                    {notifications.length > 0 && (
                        <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                            {notifications.length}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {notifications.length > 0 ? (
                    notifications.map(n => (
                        <DropdownMenuItem key={n.id} className="flex flex-col items-start gap-1">
                            <p className="font-semibold">{n.type}</p>
                            <p className="text-sm text-muted-foreground">{n.message}</p>
                            <p className="text-xs text-muted-foreground">{new Date(n.date).toLocaleDateString()}</p>
                        </DropdownMenuItem>
                    ))
                ) : (
                     <DropdownMenuItem>No new notifications</DropdownMenuItem>
                )}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src="https://i.pravatar.cc/150?u=a042581f4e29026704d" data-ai-hint="profile person" />
                  <AvatarFallback>{username.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <span className="sr-only">Toggle user menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" />
                <span>Profile Settings</span>
              </DropdownMenuItem>
               <DropdownMenuItem>
                <Wallet className="mr-2 h-4 w-4" />
                <span>Billing History</span>
              </DropdownMenuItem>
               <DropdownMenuItem>
                <BarChart className="mr-2 h-4 w-4" />
                <span>Usage Reports</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        {children}
      </main>
    </div>
  );
}
