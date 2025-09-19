'use client';

import { useState } from 'react';
import { ItineraryForm } from '@/components/itinerary-form';
import { ItineraryDisplay } from '@/components/itinerary-display';
import { LoadingAnimation } from '@/components/loading-animation';
import { PageHeader } from '@/components/page-header';
import { generateItineraryAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { ItineraryData } from '@/app/types';

export default function Home() {
  const [itinerary, setItinerary] = useState<ItineraryData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleFormSubmit = async (data: any) => {
    setIsLoading(true);
    setItinerary(null);
    try {
      const result = await generateItineraryAction(data);
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error,
        });
        setItinerary(null);
      } else if (result.itinerary && result.formData) {
        setItinerary({
          content: result.itinerary.content,
          accommodations: result.itinerary.accommodations,
          formData: result.formData,
        });
      }
    } catch (e) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setItinerary(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PageHeader />
      <main className="flex-1">
        {isLoading && <LoadingAnimation />}
        <div className="container mx-auto px-4 py-8">
          {itinerary ? (
            <ItineraryDisplay itinerary={itinerary} onReset={handleReset} />
          ) : (
            <ItineraryForm onSubmit={handleFormSubmit} isSubmitting={isLoading} />
          )}
        </div>
      </main>
    </div>
  );
}
