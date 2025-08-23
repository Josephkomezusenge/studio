
'use client';

import { KwezaPowerDashboard } from '@/components/dashboard/layout';
import { ConsumerDetails } from '@/components/consumers/consumer-details';
import { useParams } from 'next/navigation';

export default function ConsumerDetailPage() {
  const params = useParams();
  const id = params.id as string;
  
  return (
    <KwezaPowerDashboard>
      <ConsumerDetails consumerId={id} />
    </KwezaPowerDashboard>
  );
}
