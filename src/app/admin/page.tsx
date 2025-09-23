
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KwezaPowerDashboard } from '@/components/dashboard/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, UserCog, Wrench, Users, ShieldAlert, Package, Banknote, Tag } from 'lucide-react';
import Link from 'next/link';
import { ActivityFeed } from '@/components/admin/activity-feed';
import { MonthlySignupsChart } from '@/components/analytics/monthly-signups';
import type { DashboardStats } from '@/services/consumer-data';
import { StatCard } from '@/components/admin/stat-card';
import { CostManagement } from '@/components/admin/cost-management';

const translations = {
    en: {
        title: 'Admin Dashboard',
        description: 'This is the central hub for managing your application, users, and system activities.',
        totalConsumers: 'Total Consumers',
        theftAlerts: 'Theft Alerts',
        energyDistributed: 'Energy Distributed',
        potentialRevenueLoss: 'Potential Revenue Loss',
        dispatchUsers: 'Dispatch Users',
        dispatchDescription: 'Manage REG dispatch accounts, view their activity, and update their permissions.',
        manageDispatchers: 'Manage Dispatchers',
        fieldTechnicians: 'Field Technicians',
        techniciansDescription: 'Add, edit, or remove field technicians from the system and assign their specializations.',
        manageTechnicians: 'Manage Technicians',
        allConsumers: 'All Consumers',
        consumersDescription: 'View a list of all registered consumers, inspect their details, and manage their accounts.',
        viewConsumers: 'View Consumers',
        monthlySignupsTitle: 'Monthly Consumer Registrations',
        monthlySignupsDescription: 'Number of new consumers who signed up each month.',
        activityFeedTitle: 'Activity Feed',
        activityFeedDescription: 'A real-time log of all system activities.',
        costManagement: 'Cost Management',
        costManagementDescription: 'Set standard and promotional electricity prices.',
    },
    fr: {
        title: 'Tableau de Bord Administrateur',
        description: 'Ceci est le hub central pour gérer votre application, vos utilisateurs et les activités du système.',
        totalConsumers: 'Total des Consommateurs',
        theftAlerts: 'Alertes de Vol',
        energyDistributed: 'Énergie Distribuée',
        potentialRevenueLoss: 'Perte de Revenus Potentielle',
        dispatchUsers: 'Utilisateurs Dispatch',
        dispatchDescription: 'Gérez les comptes de dispatch REG, consultez leur activité et mettez à jour leurs autorisations.',
        manageDispatchers: 'Gérer les Dispatchers',
        fieldTechnicians: 'Techniciens de Terrain',
        techniciansDescription: 'Ajoutez, modifiez ou supprimez des techniciens de terrain du système et attribuez leurs spécialisations.',
        manageTechnicians: 'Gérer les Techniciens',
        allConsumers: 'Tous les Consommateurs',
        consumersDescription: 'Consultez la liste de tous les consommateurs enregistrés, inspectez leurs détails et gérez leurs comptes.',
        viewConsumers: 'Voir les Consommateurs',
        monthlySignupsTitle: 'Inscriptions Mensuelles de Consommateurs',
        monthlySignupsDescription: 'Nombre de nouveaux consommateurs qui se sont inscrits chaque mois.',
        activityFeedTitle: 'Fil d\'Activité',
        activityFeedDescription: 'Un journal en temps réel de toutes les activités du système.',
        costManagement: 'Gestion des Coûts',
        costManagementDescription: 'Définissez les prix standard et promotionnels de l\'électricité.',
    },
    rw: {
        title: 'Admin Dashboard',
        description: 'Aha niho urebera, ukanagenzura porogaramu yawe, abayikoresha, nibikorwa bya sisitemu.',
        totalConsumers: 'Abafatabuguzi Bose',
        theftAlerts: 'Impuruza z\'Ubujura',
        energyDistributed: 'Ingufu Zatanzwe',
        potentialRevenueLoss: 'Igihombo gishoboka',
        dispatchUsers: 'Abakoresha bohereza',
        dispatchDescription: 'Genzura konti zohereza za REG, reba ibikorwa byabo, kandi uvugurure uruhushya rwabo.',
        manageDispatchers: 'Genzura abohereza',
        fieldTechnicians: 'Abatekinisiye bo mukibanza',
        techniciansDescription: 'Ongeramo, hindura, cyangwa ukureho abatekinisiye bo mu murima muri sisitemu hanyuma ubahe ubuhanga bwihariye.',
        manageTechnicians: 'Genzura Abatekinisiye',
        allConsumers: 'Abaguzi bose',
        consumersDescription: 'Reba urutonde rwabaguzi bose biyandikishije, ugenzure amakuru yabo, kandi ucunge konti zabo.',
        viewConsumers: 'Reba Abaguzi',
        monthlySignupsTitle: 'Iyandikishwa ry\'Abaguzi buri Kwezi',
        monthlySignupsDescription: 'Umubare w\'abaguzi bashya biyandikishije buri kwezi.',
        activityFeedTitle: 'Ibikorwa Byose',
        activityFeedDescription: 'Uruhererekane rw\'ibikorwa byose bya sisitemu mu gihe nyacyo.',
        costManagement: 'Igenzura ry\'ibiciro',
        costManagementDescription: 'Shyiraho ibiciro bisanzwe n\'iby\'ipromosiyo by\'amashanyarazi.',
    },
};


export default function AdminPage() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<'en' | 'fr' | 'rw'>('en');

  const t = translations[language];
  
  useEffect(() => {
    async function fetchData() {
        const userString = localStorage.getItem('user');
        if (!userString) {
          router.replace('/login');
          return;
        }
        const user = JSON.parse(userString);
        if(user.role !== 'admin'){
            router.replace('/login');
        } else {
            setIsAuthorized(true);
        }
        
        setLoading(true);
        const response = await fetch('/api/stats');
        const data = await response.json();
        setStats(data);
        setLoading(false);
    }
    fetchData();
  }, [router]);

  if (!isAuthorized) {
    return (
        <div className="flex h-screen w-screen items-center justify-center">
          <div className="flex flex-col items-center space-y-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-[250px]" />
              <Skeleton className="h-4 w-[200px]" />
            </div>
          </div>
        </div>
    );
  }

  return (
    <KwezaPowerDashboard onLanguageChange={setLanguage}>
        <div className="flex flex-col gap-6">
             <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-primary">
                        {t.title}
                    </h1>
                    <p className="text-muted-foreground">
                        {t.description}
                    </p>
                </div>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard 
                    title={t.totalConsumers}
                    value={stats?.totalConsumers.value.toLocaleString() ?? ''}
                    change={stats?.totalConsumers.change ?? ''}
                    icon={<Users className="h-4 w-4 text-muted-foreground" />}
                    loading={loading}
                />
                <StatCard 
                    title={t.theftAlerts}
                    value={stats?.theftAlerts.value.toString() ?? ''}
                    change={stats?.theftAlerts.change ?? ''}
                    icon={<ShieldAlert className="h-4 w-4 text-muted-foreground" />}
                    loading={loading}
                />
                <StatCard 
                    title={t.energyDistributed}
                    value={stats?.energyDistributed.value ?? ''}
                    change={stats?.energyDistributed.change ?? ''}
                    icon={<Package className="h-4 w-4 text-muted-foreground" />}
                    loading={loading}
                />
                <StatCard 
                    title={t.potentialRevenueLoss}
                    value={`RWF ${stats?.potentialRevenueLoss.value.toLocaleString() ?? ''}`}
                    change={stats?.potentialRevenueLoss.change ?? ''}
                    icon={<Banknote className="h-4 w-4 text-muted-foreground" />}
                    loading={loading}
                />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-6">
                    <CostManagement title={t.costManagement} description={t.costManagementDescription} />
                    <MonthlySignupsChart title={t.monthlySignupsTitle} description={t.monthlySignupsDescription} />
                    <ActivityFeed title={t.activityFeedTitle} description={t.activityFeedDescription} />
                </div>
                <div className="lg:col-span-1 space-y-6">
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><UserCog /> {t.dispatchUsers}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CardDescription>{t.dispatchDescription}</CardDescription>
                            <Button asChild className="mt-4">
                                <Link href="/admin/dispatch">
                                    {t.manageDispatchers} <ArrowRight className="ml-2 h-4 w-4"/>
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Wrench /> {t.fieldTechnicians}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CardDescription>{t.techniciansDescription}</CardDescription>
                            <Button asChild className="mt-4">
                                <Link href="/admin/technicians">
                                    {t.manageTechnicians} <ArrowRight className="ml-2 h-4 w-4"/>
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Users /> {t.allConsumers}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CardDescription>{t.consumersDescription}</CardDescription>
                            <Button asChild className="mt-4">
                                <Link href="/consumers">
                                    {t.viewConsumers} <ArrowRight className="ml-2 h-4 w-4"/>
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    </KwezaPowerDashboard>
  );
}
