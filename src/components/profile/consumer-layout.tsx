

"use client"

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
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
  DollarSign,
  TrendingUp,
  Gauge,
  MapPin,
  BookOpen,
  Phone,
  ShieldCheck,
  MessageSquare,
  Languages,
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
import type { Consumer } from '@/services/consumer-data';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '../ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Badge } from '../ui/badge';
import { SupportDialog } from '../dashboard/support-dialog';

type Notification = {
  id: string;
  type: 'Low Balance' | 'Theft Alert' | 'Outage' | 'Top-up';
  message: string;
  date: string;
};

export function ConsumerDashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [username, setUsername] = useState('Consumer');
  const [meterId, setMeterId] = useState('');
  const [consumer, setConsumer] = useState<Consumer | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const { toast } = useToast();
  const [isSupportDialogOpen, setIsSupportDialogOpen] = useState(false);
  
  useEffect(() => {
    async function loadData() {
      const userString = localStorage.getItem('user');
      if (userString) {
        const user = JSON.parse(userString);
        setUsername(user.username);
        
        try {
          const response = await fetch(`/api/consumers?name=${encodeURIComponent(user.username)}`);
          if (response.ok) {
            const consumerData = await response.json();
            setConsumer(consumerData || null);
            setMeterId(consumerData?.id || user.meterId || 'N/A');
          }

          const notifResponse = await fetch('/api/notifications');
           if (notifResponse.ok) {
            const notifData = await notifResponse.json();
            setNotifications(notifData.notifications || []);
           }

        } catch (error) {
          console.error("Failed to load consumer data", error);
        }

        const signedUpUsers = JSON.parse(localStorage.getItem('signed_up_users') || '[]');
        const currentUserData = signedUpUsers.find((u: any) => u.username === user.username);
        
        if (currentUserData?.phoneNumber) {
          setPhoneNumber(currentUserData.phoneNumber);
        } else {
          setPhoneNumber('0788-XXX-XXX'); // Fallback
        }
      } else {
        router.replace('/login');
      }
    }
    loadData();
  }, [router, pathname]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login');
  };

  const handleMarkAsRead = async (notificationId: string) => {
    // This would be a DELETE request to an API endpoint in a real app
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    toast({
        title: "Notification Read",
        description: "The notification has been removed from your list.",
    })
  };

  const handleBuyTokenClick = () => {
    router.push('/profile');
  }

  const handleDropdownSelect = (event: Event) => {
    event.preventDefault();
  }

  const navLinks = [
    { href: "/profile", icon: Home, label: "Dashboard" },
    { href: "/usage", icon: BarChart, label: "Usage History" },
    { href: "/statistics", icon: TrendingUp, label: "Usage Statistics" },
    { href: "/settings", icon: Settings, label: "Profile Settings" },
  ];
  
  const getStatusBadgeVariant = (status: 'Active' | 'Inactive' | 'Alert' | undefined): 'default' | 'secondary' | 'destructive' => {
        if (!status) return 'secondary';
        switch (status) {
        case 'Active':
            return 'default';
        case 'Inactive':
            return 'secondary';
        case 'Alert':
            return 'destructive';
        default:
            return 'secondary';
        }
    }

  return (
    <>
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-card md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/profile" className="flex items-center gap-2 font-semibold text-foreground">
              <Zap className="h-6 w-6 text-primary" />
              <span>Kweza Power</span>
            </Link>
          </div>
          <div className="flex-1 overflow-y-auto">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
               {meterId && (
                <div className="px-3 py-2">
                    <div className="flex items-center gap-3 rounded-lg text-green-600 dark:text-green-400">
                        <Gauge className="h-4 w-4" />
                        <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground">Meter ID</span>
                            <span className="font-semibold">{meterId}</span>
                        </div>
                    </div>
                </div>
              )}
              <Separator className="my-2" />
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                    pathname === link.href && "text-primary bg-muted"
                  )}
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="mt-auto p-4 space-y-4">
            <Card>
              <CardHeader className="p-2 pt-0 md:p-4">
                <CardTitle>AI Support</CardTitle>
                <CardDescription>
                  Have questions? Ask our AI assistant for help.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-2 pt-0 md:p-4 md:pt-0">
                <Button size="sm" className="w-full" onClick={() => setIsSupportDialogOpen(true)}>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Ask AI
                </Button>
              </CardContent>
            </Card>
             <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="info" className="border-none">
                <AccordionTrigger className="p-0 hover:no-underline justify-center text-xs text-muted-foreground">
                    More Information
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground space-y-3 pt-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 mt-1 flex-shrink-0 text-primary" />
                    <div>
                        <h4 className="font-semibold text-foreground mb-1">REG Head Office</h4>
                        <p>KN 82 ST, Kigali, Rwanda</p>
                        <p>Phone: +250 788 385 171</p>
                    </div>
                  </div>
                   <div className="flex items-start gap-3">
                    <BookOpen className="h-4 w-4 mt-1 flex-shrink-0 text-primary" />
                    <div>
                        <h4 className="font-semibold text-foreground mb-1">How to Use</h4>
                        <p>Use the dashboard to monitor your balance and review usage history.</p>
                    </div>
                  </div>
                   <div className="flex items-start gap-3">
                    <FileText className="h-4 w-4 mt-1 flex-shrink-0 text-primary" />
                    <div>
                        <h4 className="font-semibold text-foreground mb-1">Your Statement</h4>
                        <p>Download your invoices from the billing history section.</p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:h-[60px] lg:px-6">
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
            <SheetContent side="left" className="flex flex-col">
              <nav className="grid gap-2 text-lg font-medium">
                <Link
                  href="/profile"
                  className="flex items-center gap-2 text-lg font-semibold mb-4"
                >
                  <Zap className="h-6 w-6" />
                  <span className="sr-only">Kweza Power</span>
                </Link>
                {meterId && (
                    <div className="px-3 py-2">
                        <div className="flex items-center gap-4 text-green-600 dark:text-green-400">
                            <Gauge className="h-5 w-5" />
                            <div>
                                <p className="text-xs text-muted-foreground">Meter ID</p>
                                <p className="font-semibold">{meterId}</p>
                            </div>
                        </div>
                    </div>
                 )}
                 <Separator className="my-2" />
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={cn(
                      "mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground",
                       pathname === link.href && "text-foreground bg-muted"
                    )}
                  >
                    <link.icon className="h-5 w-5" />
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto">
                <Card>
                  <CardHeader>
                    <CardTitle>AI Support</CardTitle>
                    <CardDescription>
                      Have questions? Ask our AI assistant for help.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button size="sm" className="w-full" onClick={() => setIsSupportDialogOpen(true)}>
                        <MessageSquare className="mr-2 h-4 w-4" />
                       Ask AI
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </SheetContent>
          </Sheet>
          <div className="w-full flex-1" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                    <Languages className="h-[1.2rem] w-[1.2rem]" />
                    <span className="sr-only">Change language</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem>English</DropdownMenuItem>
                <DropdownMenuItem>Français</DropdownMenuItem>
                <DropdownMenuItem>Kinyarwanda</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
                        <DropdownMenuItem key={n.id} onSelect={() => handleMarkAsRead(n.id)} className="flex flex-col items-start gap-1">
                            <p className="font-semibold">{n.type}</p>
                            <p className="text-sm text-muted-foreground">{n.message}</p>
                            <p className="text-xs text-muted-foreground">{new Date(n.date).toLocaleDateString()}</p>
                        </DropdownMenuItem>
                    ))
                ) : (
                     <DropdownMenuItem onSelect={handleDropdownSelect}>No new notifications</DropdownMenuItem>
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
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="p-2 space-y-2">
                 <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-semibold">{consumer?.name ?? username}</span>
                 </div>
                 <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{phoneNumber}</span>
                 </div>
                 <div className="flex items-center gap-2 text-sm">
                    <Gauge className="h-4 w-4 text-muted-foreground" />
                    <span>{consumer?.id ?? meterId}</span>
                 </div>
                 <div className="flex items-center gap-2 text-sm">
                    <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                    <Badge variant={getStatusBadgeVariant(consumer?.status)}>{consumer?.status}</Badge>
                 </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
          {children}
        </main>
      </div>
    </div>
    <SupportDialog isOpen={isSupportDialogOpen} onClose={() => setIsSupportDialogOpen(false)} />
    </>
  );
}
