
'use client';

import { KwezaPowerDashboard } from '@/components/dashboard/layout';
import { ConsumerDetails } from '@/components/consumers/consumer-details';

export default function ConsumerDetailPage({ params }: { params: { id: string } }) {
  
  return (
    <KwezaPowerDashboard>
      <ConsumerDetails consumerId={params.id} />
    </KwezaPowerDashboard>
  );
}
