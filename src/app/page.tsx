'use client';

import { useState } from 'react';
import { ItineraryForm } from '@/components/itinerary-form';
import { ItineraryDisplay } from '@/components/itinerary-display';
import { LoadingAnimation } from '@/components/loading-animation';
import { PageHeader } from '@/components/page-header';
import { generateItineraryAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { ItineraryData } from '@/app/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HotelSearchForm } from '@/components/hotel-search-form';
import { RecommendedHotels } from '@/components/recommended-hotels';
import { Map, Plane } from 'lucide-react';
import { PopularDestinations } from '@/components/popular-destinations';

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
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PageHeader />
      <main className="flex-1">
        {isLoading && <LoadingAnimation />}
        <div className="container mx-auto px-4 py-8">
          {itinerary ? (
            <ItineraryDisplay itinerary={itinerary} onReset={handleReset} />
          ) : (
            <Tabs defaultValue="planner" className="mx-auto max-w-5xl">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="planner">
                  <Plane className="mr-2" />
                  Itinerary Planner
                </TabsTrigger>
                <TabsTrigger value="hotels">
                  <Map className="mr-2" />
                  Hotels
                </TabsTrigger>
              </TabsList>
              <TabsContent value="planner" className="space-y-8">
                <ItineraryForm
                  onSubmit={handleFormSubmit}
                  isSubmitting={isLoading}
                />
                <PopularDestinations />
              </TabsContent>
              <TabsContent value="hotels" className="space-y-8">
                <HotelSearchForm />
                <RecommendedHotels />
              </TabsContent>
            </Tabs>
          )}
        </div>
      </main>
    </div>
  );
}
