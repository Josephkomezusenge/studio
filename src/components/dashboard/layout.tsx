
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
  User,
  Tag,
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

const translations = {
  en: {
    dashboard: "Dashboard",
    theftAlerts: "Theft Alerts",
    all: "All",
    pending: "Pending",
    inProgress: "In Progress",
    rechecked: "Rechecked",
    resolved: "Resolved",
    consumers: "Consumers",
    analytics: "Analytics",
    admin: "Admin",
    overview: "Overview",
    dispatchList: "Dispatch List",
    technicianList: "Technician List",
    costManagement: "Cost Management",
    needHelp: "Need Help?",
    helpDescription: "Contact our AI assistant for support with the dispatch system.",
    aiSupport: "AI Support",
    moreInfo: "More Information",
    regOffice: "REG Head Office",
    howToUse: "How to Use",
    howToUseDescription: "Use the dashboard to monitor alerts and dispatch technicians.",
    dispatchReport: "Dispatch Report",
    dispatchReportDescription: "A summary of all dispatch activities and resolutions.",
    searchPlaceholder: "Search consumers or alerts...",
    notifications: "Notifications",
    noNewNotifications: "No new notifications",
    viewAllAlerts: "View all alerts",
    myAccount: "My Account",
    profile: "Profile",
    settings: "Settings",
    support: "Support",
    logout: "Logout",
  },
  fr: {
    dashboard: "Tableau de Bord",
    theftAlerts: "Alertes de Vol",
    all: "Toutes",
    pending: "En Attente",
    inProgress: "En Cours",
    rechecked: "À Vérifier",
    resolved: "Résolues",
    consumers: "Consommateurs",
    analytics: "Analytiques",
    admin: "Admin",
    overview: "Aperçu",
    dispatchList: "Liste des Dispatchers",
    technicianList: "Liste des Techniciens",
    costManagement: "Gestion des Coûts",
    needHelp: "Besoin d'Aide ?",
    helpDescription: "Contactez notre assistant IA pour obtenir de l'aide sur le système.",
    aiSupport: "Support IA",
    moreInfo: "Plus d'Informations",
    regOffice: "Siège de REG",
    howToUse: "Comment Utiliser",
    howToUseDescription: "Utilisez le tableau de bord pour surveiller les alertes et dispatcher les techniciens.",
    dispatchReport: "Rapport de Dispatch",
    dispatchReportDescription: "Un résumé de toutes les activités et résolutions de dispatch.",
    searchPlaceholder: "Rechercher des consommateurs ou des alertes...",
    notifications: "Notifications",
    noNewNotifications: "Aucune nouvelle notification",
    viewAllAlerts: "Voir toutes les alertes",
    myAccount: "Mon Compte",
    profile: "Profil",
    settings: "Paramètres",
    support: "Support",
    logout: "Déconnexion",
  },
  rw: {
    dashboard: "Imbonerahamwe",
    theftAlerts: "Impuruza z'Ubujura",
    all: "Byose",
    pending: "Bitegereje",
    inProgress: "Biri gukorwa",
    rechecked: "Byongeye kugenzurwa",
    resolved: "Byakemuwe",
    consumers: "Abafatabuguzi",
    analytics: "Isesengura",
    admin: "Ubuyobozi",
    overview: "Incame",
    dispatchList: "Urutonde rw'abohereza",
    technicianList: "Urutonde rw'abatekinisiye",
    costManagement: "Igenzura ry'ibiciro",
    needHelp: "Ukeneye ubufasha?",
    helpDescription: "Vugana n'umufasha wacu wa AI kugirango ugobwe.",
aiSupport: "Ubufasha bwa AI",
    moreInfo: "Amakuru y'inyongera",
    regOffice: "Ibiro bikuru bya REG",
    howToUse: "Uko bikoreshwa",
    howToUseDescription: "Koresha imbonerahamwe mu kugenzura impuruza no kohereza abatekinisiye.",
    dispatchReport: "Raporo y'ibyakozwe",
    dispatchReportDescription: "Incame y'ibikorwa byose byakozwe n'ibyemezo byafashwe.",
    searchPlaceholder: "Shakisha abafatabuguzi cyangwa impuruza...",
    notifications: "Imenyesha",
    noNewNotifications: "Nta menyesha mashya",
    viewAllAlerts: "Reba impuruza zose",
    myAccount: "Konti yanjye",
    profile: "Porofayili",
    settings: "Igenamiterere",
    support: "Ubufasha",
    logout: "Gusohoka",
  },
};

interface KwezaPowerDashboardProps {
    children: React.ReactNode;
    onLanguageChange?: (language: 'en' | 'fr' | 'rw') => void;
}

export function KwezaPowerDashboard({ children, onLanguageChange: onExternalLanguageChange }: KwezaPowerDashboardProps) {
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
  const [language, setLanguage] = useState<'en' | 'fr' | 'rw'>('en');
  const { toast } = useToast();

  const t = translations[language];

  const onLanguageChange = (lang: 'en' | 'fr' | 'rw') => {
      setLanguage(lang);
      if (onExternalLanguageChange) {
          onExternalLanguageChange(lang);
      }
  }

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
    { href: userRole === 'admin' ? "/admin" : "/", icon: Home, label: t.dashboard, roles: ['dispatch', 'admin'] },
    { 
      label: t.theftAlerts,
      icon: ShieldAlert,
      href: "/alerts",
      roles: ['dispatch', 'admin'],
      subLinks: [
        { href: "/alerts/all", label: t.all, badge: incidentCounts.all },
        { href: "/alerts/pending", label: t.pending, badge: incidentCounts.pending },
        { href: "/alerts/in-progress", label: t.inProgress, badge: incidentCounts.inProgress },
        { href: "/alerts/rechecked", label: t.rechecked, badge: incidentCounts.rechecked },
        { href: "/alerts/resolved", label: t.resolved, badge: incidentCounts.resolved },
      ] 
    },
    { href: "/consumers", icon: Users, label: t.consumers, roles: ['dispatch', 'admin'] },
    { href: "/analytics", icon: LineChart, label: t.analytics, roles: ['dispatch', 'admin'] },
    { 
      label: t.admin,
      icon: Settings,
      href: "/admin",
      roles: ['admin'],
      subLinks: [
        { href: "/admin", label: t.overview },
        { href: "/admin/dispatch", label: t.dispatchList, icon: UserCog },
        { href: "/admin/technicians", label: t.technicianList, icon: Wrench },
        { href: "/admin", label: t.costManagement, icon: Tag }, // Points to the main admin page where the card is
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
    if (isAlertsRouteActive) return t.theftAlerts;
    if (isAdminRouteActive) return t.admin;
    return "";
  }
  
  const handleLanguageChange = (lang: 'en' | 'fr' | 'rw', langName: string) => {
    onLanguageChange(lang);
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
                <CardTitle>{t.needHelp}</CardTitle>
                <CardDescription>
                  {t.helpDescription}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <Button size="sm" className="w-full" onClick={() => setIsSupportDialogOpen(true)}>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    {t.aiSupport}
                </Button>
              </CardContent>
            </Card>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="info" className="border-none">
                <AccordionTrigger className="p-0 hover:no-underline justify-center text-xs text-muted-foreground">
                    {t.moreInfo}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground space-y-3 pt-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 mt-1 flex-shrink-0 text-primary" />
                    <div>
                        <h4 className="font-semibold text-foreground mb-1">{t.regOffice}</h4>
                        <p>KN 82 ST, Kigali, Rwanda</p>
                        <p>Phone: +250 788 385 171</p>
                    </div>
                  </div>
                   <div className="flex items-start gap-3">
                    <BookOpen className="h-4 w-4 mt-1 flex-shrink-0 text-primary" />
                    <div>
                        <h4 className="font-semibold text-foreground mb-1">{t.howToUse}</h4>
                        <p>{t.howToUseDescription}</p>
                    </div>
                  </div>
                   <div className="flex items-start gap-3">
                    <FileText className="h-4 w-4 mt-1 flex-shrink-0 text-primary" />
                    <div>
                        <h4 className="font-semibold text-foreground mb-1">{t.dispatchReport}</h4>
                        <p>{t.dispatchReportDescription}</p>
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
                    <CardTitle>{t.needHelp}</CardTitle>
                    <CardDescription>
                     {t.helpDescription}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button size="sm" className="w-full" onClick={() => setIsSupportDialogOpen(true)}>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        {t.aiSupport}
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
                  placeholder={t.searchPlaceholder}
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
                <DropdownMenuLabel>{t.notifications}</DropdownMenuLabel>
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
                     <DropdownMenuItem>{t.noNewNotifications}</DropdownMenuItem>
                )}
                 <DropdownMenuSeparator />
                 <DropdownMenuItem className="justify-center">
                    <Link href="/alerts" className="text-sm font-medium text-primary">{t.viewAllAlerts}</Link>
                 </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarFallback><User className="h-5 w-5" /></AvatarFallback>
                </Avatar>
                <span className="sr-only">Toggle user menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t.myAccount}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => router.push('/profile')}>{t.profile}</DropdownMenuItem>
              <DropdownMenuItem>{t.settings}</DropdownMenuItem>
              <DropdownMenuItem>{t.support}</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={handleLogout}>{t.logout}</DropdownMenuItem>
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
