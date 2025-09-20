
'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { Dictionary } from '@/get-dictionary';

function FlightResults({ dictionary }: { dictionary: Dictionary }) {
  const searchParams = useSearchParams();
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const departure = searchParams.get('departure');
  const returnDate = searchParams.get('return');
  const passengers = searchParams.get('passengers');
  const flightClass = searchParams.get('class');

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PageHeader dictionary={dictionary.header}/>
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
                Showing flights for: {from} to {to}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>Departure: {departure}</p>
              {returnDate && <p>Return: {returnDate}</p>}
              <p>Passengers: {passengers}</p>
              <p>Class: {flightClass}</p>
              <div className="mt-8 text-center text-muted-foreground">
                <p>Flight listings will be implemented here.</p>
                <p>This is the foundation for the flight booking feature.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default function FlightsPage({ dictionary }: { dictionary: Dictionary }) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <FlightResults dictionary={dictionary} />
    </Suspense>
  );
}
