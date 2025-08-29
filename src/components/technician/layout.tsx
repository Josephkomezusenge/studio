
"use client"

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Package2,
  Settings,
  User,
  Wrench,
  Zap,
  Languages,
  BarChart,
} from 'lucide-react';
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ThemeToggle } from '../theme-toggle';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { SupportDialog } from '../dashboard/support-dialog';
import type { Technician } from '@/services/technician-data';
import { getTechnicianByName } from '@/services/technician-data';
import { Badge } from '../ui/badge';
import { useToast } from '@/hooks/use-toast';

const translations = {
    en: {
        myAccount: "My Account",
        logout: "Logout",
        needHelp: "Need Help?",
        helpDescription: "Contact our AI assistant for support with any questions.",
        aiSupport: "AI Support",
        assignedAlerts: "Assigned Alerts",
        statistics: "Statistics",
        settings: "Settings",
        toggleNav: "Toggle navigation menu",
        toggleUser: "Toggle user menu",
    },
    fr: {
        myAccount: "Mon Compte",
        logout: "Déconnexion",
        needHelp: "Besoin d'aide ?",
        helpDescription: "Contactez notre assistant IA pour toute question.",
        aiSupport: "Support IA",
        assignedAlerts: "Alertes Assignées",
        statistics: "Statistiques",
        settings: "Paramètres",
        toggleNav: "Basculer le menu de navigation",
        toggleUser: "Basculer le menu utilisateur",
    },
    rw: {
        myAccount: "Konti Yanjye",
        logout: "Gusohoka",
        needHelp: "Ukeneye ubufasha?",
        helpDescription: "Vugana n'umufasha wacu wa AI ku bibazo byose.",
        aiSupport: "Ubufasha bwa AI",
        assignedAlerts: "Impuruza Nahawe",
        statistics: "Sitatisitiki",
        settings: "Igenamiterere",
        toggleNav: "Hindura menu yo kugendagenda",
        toggleUser: "Hindura menu y'ukoresha",
    }
}


interface TechnicianDashboardLayoutProps {
    children: React.ReactNode;
    onLanguageChange?: (language: 'en' | 'fr' | 'rw') => void;
}

export function TechnicianDashboardLayout({ children, onLanguageChange }: TechnicianDashboardLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [username, setUsername] = useState('Technician');
  const [technician, setTechnician] = useState<Technician | null>(null);
  const [isSupportDialogOpen, setIsSupportDialogOpen] = useState(false);
  const [language, setLanguage] = useState<'en' | 'fr' | 'rw'>('en');
  const { toast } = useToast();
  const t = translations[language];
  
   useEffect(() => {
    async function loadData() {
        const userString = localStorage.getItem('user');
        if (userString) {
            const user = JSON.parse(userString);
            setUsername(user.username);
            
            const techData = await getTechnicianByName(user.username);
            setTechnician(techData || null);
        }
    }
    loadData();
  }, []);

  const handleLanguageChange = (lang: 'en' | 'fr' | 'rw', langName: string) => {
    setLanguage(lang);
    if (onLanguageChange) {
        onLanguageChange(lang);
    }
    toast({
        title: "Language Switched",
        description: `Language has been changed to ${langName}.`,
    });
  }

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login');
  };

  const navLinks = [
    { href: "/technician", icon: Home, label: t.assignedAlerts},
    { href: "/technician/statistics", icon: BarChart, label: t.statistics},
    { href: "/technician/settings", icon: Settings, label: t.settings},
  ];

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
              <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
                {navLinks.map((link) => (
                    <Link
                      key={link.label}
                      href={link.href}
                      className={cn("flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary",
                        pathname === link.href ? "bg-muted text-primary" : "text-muted-foreground"
                      )}
                    >
                      <link.icon className="h-4 w-4" />
                      {link.label}
                    </Link>
                  )
                )}
              </nav>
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
                <span className="sr-only">{t.toggleNav}</span>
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
                {navLinks.map((link) => (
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
          <div className="w-full flex-1" />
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
              <Button variant="secondary" size="icon" className="rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarFallback><User className="h-5 w-5" /></AvatarFallback>
                </Avatar>
                <span className="sr-only">{t.toggleUser}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t.myAccount}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="p-2 space-y-1">
                 <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-semibold">{username}</span>
                 </div>
                 {technician && (
                    <div className="flex items-center gap-2 text-sm">
                        <Wrench className="h-4 w-4 text-muted-foreground" />
                        <span>{technician.specialization}</span>
                    </div>
                 )}
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                {t.logout}
              </DropdownMenuItem>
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
