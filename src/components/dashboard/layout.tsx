
"use client"

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  Home,
  LineChart,
  Package2,
  Search,
  Settings,
  ShieldAlert,
  Users,
  Zap,
  Menu,
  ChevronDown,
  Info,
  MapPin,
  BookOpen,
  FileText,
  UserCog,
  Wrench,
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
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ThemeToggle } from '../theme-toggle';
import { cn } from '@/lib/utils';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Incident } from '@/services/consumer-data';
import { SupportDialog } from './support-dialog';
import { useToast } from '@/hooks/use-toast';

interface KwezaPowerDashboardProps {
    children: React.ReactNode;
    onLanguageChange?: (language: 'en' | 'fr' | 'rw') => void;
}

export function KwezaPowerDashboard({ children, onLanguageChange }: KwezaPowerDashboardProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [incidentCounts, setIncidentCounts] = useState({
    pending: 0,
    inProgress: 0,
    rechecked: 0,
    resolved: 0,
    all: 0,
  });
  const [notifications, setNotifications] = useState<Incident[]>([]);
  const [userRole, setUserRole] = useState('');
  const [username, setUsername] = useState('User');
  const [isSupportDialogOpen, setIsSupportDialogOpen] = useState(false);
  const { toast } = useToast();

   useEffect(() => {
    const userString = localStorage.getItem('user');
    if (userString) {
        const user = JSON.parse(userString);
        setUserRole(user.role);
        setUsername(user.username);
    }
  }, []);

  useEffect(() => {
    async function fetchAndSetCounts() {
        const response = await fetch('/api/incidents?limit=100');
        let allIncidents: Incident[] = await response.json();

        const pending = allIncidents.filter(i => i.status === 'Pending').length;
        const inProgress = allIncidents.filter(i => (i.status === 'In Progress' || i.status.startsWith('Technician Assigned')) && i.status !== 'Resolved').length;
        const rechecked = allIncidents.filter(i => i.status === 'To be rechecked').length;
        const resolved = allIncidents.filter(i => i.status === 'Resolved').length;
        
        setIncidentCounts({
            pending,
            inProgress,
            rechecked,
            resolved,
            all: allIncidents.length,
        });

        setNotifications(allIncidents.filter(i => i.status !== 'Resolved').slice(0, 5));
    }

    if (userRole === 'dispatch' || userRole === 'admin') {
        fetchAndSetCounts();
        const interval = setInterval(fetchAndSetCounts, 30000);
        return () => clearInterval(interval);
    }
  }, [userRole]);
  
  const navLinks = [
    { href: userRole === 'admin' ? "/admin" : "/", icon: Home, label: "Dashboard", roles: ['dispatch', 'admin'] },
    { 
      label: "Theft Alerts",
      icon: ShieldAlert,
      href: "/alerts",
      roles: ['dispatch', 'admin'],
      subLinks: [
        { href: "/alerts/all", label: "All", badge: incidentCounts.all },
        { href: "/alerts/pending", label: "Pending", badge: incidentCounts.pending },
        { href: "/alerts/in-progress", label: "In Progress", badge: incidentCounts.inProgress },
        { href: "/alerts/rechecked", label: "Rechecked", badge: incidentCounts.rechecked },
        { href: "/alerts/resolved", label: "Resolved", badge: incidentCounts.resolved },
      ] 
    },
    { href: "/consumers", icon: Users, label: "Consumers", roles: ['dispatch', 'admin'] },
    { href: "/analytics", icon: LineChart, label: "Analytics", roles: ['dispatch', 'admin'] },
    { 
      label: "Admin",
      icon: Settings,
      href: "/admin",
      roles: ['admin'],
      subLinks: [
        { href: "/admin", label: "Overview" },
        { href: "/admin/dispatch", label: "Dispatch List", icon: UserCog },
        { href: "/admin/technicians", label: "Technician List", icon: Wrench },
      ]
    },
  ].filter(link => link.roles.includes(userRole));
  
  const isAlertsRouteActive = pathname.startsWith('/alerts');
  const isAdminRouteActive = pathname.startsWith('/admin');

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login');
  };

  const getActiveAccordion = () => {
    if (isAlertsRouteActive) return "Theft Alerts";
    if (isAdminRouteActive) return "Admin";
    return "";
  }
  
  const handleLanguageChange = (lang: 'en' | 'fr' | 'rw', langName: string) => {
    if (onLanguageChange) {
        onLanguageChange(lang);
    }
    toast({
        title: "Language Switched",
        description: `Language has been changed to ${langName}.`,
    });
  }

  return (
    <>
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-card md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold text-foreground">
              <Zap className="h-6 w-6 text-primary" />
              <span>Kweza Power</span>
            </Link>
          </div>
          <div className="flex-1 overflow-y-auto">
             <Accordion type="single" collapsible defaultValue={getActiveAccordion()} className="w-full">
              <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
                {navLinks.map((link) => 
                  link.subLinks ? (
                     <AccordionItem value={link.label} key={link.label} className="border-b-0">
                        <AccordionTrigger className={cn("flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary hover:no-underline",
                           pathname.startsWith(link.href) ? "text-primary" : "text-muted-foreground"
                        )}>
                          <div className="flex items-center gap-3">
                            <link.icon className="h-4 w-4" />
                            {link.label}
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pl-8">
                          <nav className="grid gap-y-2">
                            {link.subLinks.map(subLink => (
                              <Link
                                key={subLink.label}
                                href={subLink.href}
                                className={cn("flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary",
                                  pathname === subLink.href ? "bg-muted text-primary" : "text-muted-foreground"
                                )}
                              >
                                {subLink.icon && <subLink.icon className="h-4 w-4" />}
                                {subLink.label}
                                {subLink.badge !== undefined && (
                                  <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                                    {subLink.badge}
                                  </Badge>
                                )}
                              </Link>
                            ))}
                          </nav>
                        </AccordionContent>
                      </AccordionItem>
                  ) : (
                    <Link
                      key={link.label}
                      href={link.href}
                      className={cn("flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary",
                        (pathname === link.href || (link.href === '/admin' && pathname === '/')) && userRole === 'admin' ? "bg-muted text-primary" : "text-muted-foreground"
                      )}
                    >
                      <link.icon className="h-4 w-4" />
                      {link.label}
                    </Link>
                  )
                )}
              </nav>
            </Accordion>
          </div>
           <div className="mt-auto p-4 space-y-4">
            <Card>
              <CardHeader className="p-4">
                <CardTitle>Need Help?</CardTitle>
                <CardDescription>
                  Contact our AI assistant for support with the dispatch system.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <Button size="sm" className="w-full" onClick={() => setIsSupportDialogOpen(true)}>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    AI Support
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
                        <p>Use the dashboard to monitor alerts and dispatch technicians.</p>
                    </div>
                  </div>
                   <div className="flex items-start gap-3">
                    <FileText className="h-4 w-4 mt-1 flex-shrink-0 text-primary" />
                    <div>
                        <h4 className="font-semibold text-foreground mb-1">Dispatch Report</h4>
                        <p>A summary of all dispatch activities and resolutions.</p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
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
                  href="#"
                  className="flex items-center gap-2 text-lg font-semibold mb-4"
                >
                  <Zap className="h-6 w-6 text-primary" />
                  <span>Kweza Power</span>
                </Link>
                {navLinks.map((link) => 
                  link.subLinks ? (
                    <Accordion type="single" collapsible key={link.label} className="w-full" defaultValue={getActiveAccordion()}>
                      <AccordionItem value={link.label} className="border-b-0">
                        <AccordionTrigger className="hover:no-underline">
                           <span className={cn("mx-[-0.65rem] flex items-center gap-4 rounded-xl py-2",
                              pathname.startsWith(link.href) ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                            )}>
                              <link.icon className="h-5 w-5" />
                              {link.label}
                           </span>
                        </AccordionTrigger>
                         <AccordionContent className="pl-8">
                          <nav className="grid gap-y-2">
                            {link.subLinks.map(subLink => (
                              <Link
                                key={subLink.label}
                                href={subLink.href}
                                className={cn("flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary text-base",
                                  pathname === subLink.href ? "text-primary" : "text-muted-foreground"
                                )}
                              >
                                {subLink.icon && <subLink.icon className="h-4 w-4" />}
                                {subLink.label}
                                {subLink.badge !== undefined && (
                                  <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                                    {subLink.badge}
                                  </Badge>
                                )}
                              </Link>
                            ))}
                          </nav>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  ) : (
                     <Link
                      key={link.label}
                      href={link.href}
                      className={cn("mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2",
                        pathname === link.href ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <link.icon className="h-5 w-5" />
                      {link.label}
                    </Link>
                  )
                )}
              </nav>
              <div className="mt-auto">
                <Card>
                  <CardHeader>
                    <CardTitle>Need Help?</CardTitle>
                    <CardDescription>
                     Contact our AI assistant for support with the dispatch system.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button size="sm" className="w-full" onClick={() => setIsSupportDialogOpen(true)}>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        AI Support
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </SheetContent>
          </Sheet>
          <div className="w-full flex-1">
            <form>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search consumers or alerts..."
                  className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/3"
                />
              </div>
            </form>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                    <Languages className="h-[1.2rem] w-[1.2rem]" />
                    <span className="sr-only">Change language</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => handleLanguageChange('en', 'English')}>English</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => handleLanguageChange('fr', 'Français')}>Français</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => handleLanguageChange('rw', 'Kinyarwanda')}>Kinyarwanda</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative h-8 w-8 rounded-full">
                    <Bell className="h-5 w-5" />
                    {notifications.length > 0 && userRole !== 'consumer' && (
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
                            <p className="font-semibold">{n.consumerName}</p>
                            <p className="text-xs text-muted-foreground">{n.location}</p>
                            <p className="text-sm">{n.report.substring(0, 50)}...</p>
                        </DropdownMenuItem>
                    ))
                ) : (
                     <DropdownMenuItem>No new notifications</DropdownMenuItem>
                )}
                 <DropdownMenuSeparator />
                 <DropdownMenuItem className="justify-center">
                    <Link href="/alerts" className="text-sm font-medium text-primary">View all alerts</Link>
                 </DropdownMenuItem>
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
              <DropdownMenuLabel>{username}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => router.push('/profile')}>Profile</DropdownMenuItem>
              <DropdownMenuItem>Settings</DropdownMenuItem>
              <DropdownMenuItem>Support</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={handleLogout}>Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          {children}
        </main>
      </div>
    </div>
    <SupportDialog isOpen={isSupportDialogOpen} onClose={() => setIsSupportDialogOpen(false)} />
    </>
  );
}
