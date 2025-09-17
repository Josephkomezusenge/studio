
'use client';

import { KwezaPowerDashboard } from '@/components/dashboard/layout';
import { ConsumerDetails } from '@/components/consumers/consumer-details';

export default function ConsumerDetailPage({ params }: { params: { id: string } }) {
  const id = params.id;
  
  return (
    <KwezaPowerDashboard>
      <ConsumerDetails consumerId={id} />
    </KwezaPowerDashboard>
  );
}
