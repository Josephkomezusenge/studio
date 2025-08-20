import { KwezaPowerDashboard } from '@/components/dashboard/layout';
import { AlertList } from '@/components/alerts/alert-list';

export default function AlertsPage() {
  return (
    <KwezaPowerDashboard>
      <AlertList defaultTab="all" />
    </KwezaPowerDashboard>
  );
}
