import HubDetailClient from './hub-detail-client';

// Generate static params for static export
export async function generateStaticParams() {
  // For static export, we'll generate a few common hub IDs
  // In production, this would fetch from your API
  return [
    { id: '1' },
    { id: '2' },
    { id: '3' },
    { id: '4' },
    { id: '5' },
  ];
}

export default async function HubDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <HubDetailClient hubId={id} />;
}
