import { KwezaPowerDashboard } from '@/components/dashboard/layout';
import { ConsumerList } from '@/components/consumers/consumer-list';

export default function ConsumersPage() {
  return (
    <KwezaPowerDashboard>
      <ConsumerList />
    </KwezaPowerDashboard>
  );
}
