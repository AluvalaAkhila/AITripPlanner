
'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { Dictionary } from '@/get-dictionary';

function HotelResults({ dictionary }: { dictionary: Dictionary }) {
  const searchParams = useSearchParams();
  const destination = searchParams.get('destination');
  const checkin = searchParams.get('checkin');
  const checkout = searchParams.get('checkout');
  const guests = searchParams.get('guests');

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PageHeader dictionary={dictionary.header} />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-4">
            <Button asChild variant="outline">
              <Link href="/">
                <ArrowLeft className="mr-2" />
                Back to Search
              </Link>
            </Button>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>
                Showing hotels for: {destination}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>Check-in: {checkin}</p>
              <p>Check-out: {checkout}</p>
              <p>Guests: {guests}</p>
              <div className="mt-8 text-center text-muted-foreground">
                <p>Hotel listings and map view will be implemented here.</p>
                <p>This is the foundation for the hotel booking feature.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default function HotelsPage({ dictionary }: { dictionary: Dictionary }) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HotelResults dictionary={dictionary} />
    </Suspense>
  );
}
