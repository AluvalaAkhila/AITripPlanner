
'use client';

import { useState, useEffect } from 'react';
import { ItineraryForm } from '@/components/itinerary-form';
import { ItineraryDisplay } from '@/components/itinerary-display';
import { LoadingAnimation } from '@/components/loading-animation';
import { PageHeader } from '@/components/page-header';
import { generateItineraryAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { FormSchema, ItineraryData } from '@/app/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HotelSearchForm } from '@/components/hotel-search-form';
import { RecommendedHotels } from '@/components/recommended-hotels';
import { Bus, Hotel, Plane, TrainTrack, Waypoints, Bike, Image as ImageIcon, ShieldAlert, ScanText, Film, Mic } from 'lucide-react';
import { PopularDestinations } from '@/components/popular-destinations';
import { FlightSearchForm } from '@/components/flight-search-form';
import { TrainSearchForm } from '@/components/train-search-form';
import { BusSearchForm } from '@/components/bus-search-form';
import { AirlineLogos } from '@/components/airline-logos';
import { BikeSearchForm } from '@/components/bike-search-form';
import { DiscoverByImage } from '@/components/discover-by-image';
import { SosCard } from '@/components/sos-card';
import { BookingForm } from '@/components/booking-form';
import { getDictionary, type Dictionary } from '@/get-dictionary';
import { useLangStore } from '@/store/language';
import { ImageToText } from '@/components/image-to-text';
import { Separator } from '@/components/ui/separator';
import { VideoGenerator } from '@/components/video-generator';


export default function Home() {
  const [itinerary, setItinerary] = useState<ItineraryData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('planner');
  const [plannerFormData, setPlannerFormData] = useState<Partial<FormSchema>>({});
  const [showBookingForm, setShowBookingForm] = useState(false);
  
  const { lang } = useLangStore();
  const [dictionary, setDictionary] = useState<Dictionary | null>(null);

  useEffect(() => {
    getDictionary(lang).then((dict) => {
      setDictionary(dict);
    });
  }, [lang]);

  const handleFormSubmit = async (data: any) => {
    setIsLoading(true);
    setItinerary(null);
    setShowBookingForm(false);
    try {
      const result = await generateItineraryAction(data, lang);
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
          budgetBreakdown: result.itinerary.budgetBreakdown,
          formData: result.formData,
          weather: result.itinerary.weather,
          destinationLocation: result.itinerary.destinationLocation,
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
  
  const handleRegenerateSubmit = async (data: FormSchema) => {
    setIsLoading(true);
    // Don't clear the itinerary so the old one is visible while regenerating
    try {
      const result = await generateItineraryAction(data, lang);
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error,
        });
      } else if (result.itinerary && result.formData) {
        setItinerary({
          content: result.itinerary.content,
          accommodations: result.itinerary.accommodations,
          budgetBreakdown: result.itinerary.budgetBreakdown,
          formData: result.formData,
          weather: result.itinerary.weather,
          destinationLocation: result.itinerary.destinationLocation,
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
    setPlannerFormData({});
    setShowBookingForm(false);
  };

  const handleSelectDestination = (destination: string) => {
    setPlannerFormData((prev) => ({ ...prev, destination }));
    setActiveTab('planner');
  };
  
  const handleProceedToBooking = () => {
      setShowBookingForm(true);
  }

  const handleBackToItinerary = () => {
      setShowBookingForm(false);
  }

  if (!dictionary) {
    return <LoadingAnimation />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PageHeader dictionary={dictionary.header} />
      <main className="flex-1">
        {isLoading && <LoadingAnimation />}
        <div className="container mx-auto px-4 py-8">
          {itinerary ? (
            showBookingForm ? (
                <BookingForm 
                    itineraryData={itinerary} 
                    onBack={handleBackToItinerary}
                />
            ) : (
                <ItineraryDisplay 
                    itinerary={itinerary} 
                    onReset={handleReset}
                    onProceedToBooking={handleProceedToBooking}
                    onRegenerate={handleRegenerateSubmit}
                    isRegenerating={isLoading}
                />
            )
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mx-auto max-w-5xl">
              <TabsList className="mb-8 grid w-full grid-cols-5 sm:grid-cols-5 md:grid-cols-10">
                <TabsTrigger value="planner">
                  <Waypoints className="mr-2 h-5 w-5" />
                  {dictionary.tabs.planner}
                </TabsTrigger>
                <TabsTrigger value="stays">
                  <Hotel className="mr-2 h-5 w-5" />
                  {dictionary.tabs.stays}
                </TabsTrigger>
                <TabsTrigger value="flights">
                  <Plane className="mr-2 h-5 w-5" />
                  {dictionary.tabs.flights}
                </TabsTrigger>
                <TabsTrigger value="trains">
                  <TrainTrack className="mr-2 h-5 w-5" />
                  {dictionary.tabs.trains}
                </TabsTrigger>
                <TabsTrigger value="buses">
                  <Bus className="mr-2 h-5 w-5" />
                  {dictionary.tabs.buses}
                </TabsTrigger>
                <TabsTrigger value="bikes">
                  <Bike className="mr-2 h-5 w-5" />
                  {dictionary.tabs.bikes}
                </TabsTrigger>
                <TabsTrigger value="discovery">
                  <ImageIcon className="mr-2 h-5 w-5" />
                  {dictionary.tabs.discovery}
                </TabsTrigger>
                <TabsTrigger value="video">
                  <Film className="mr-2 h-5 w-5" />
                  {dictionary.tabs.video}
                </TabsTrigger>
                <TabsTrigger value="voice">
                   <Mic className="mr-2 h-5 w-5" />
                   {dictionary.tabs.voice}
                </TabsTrigger>
                 <TabsTrigger value="emergency">
                  <ShieldAlert className="mr-2 h-5 w-5" />
                  {dictionary.tabs.emergency}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="planner" className="space-y-8">
                <ItineraryForm
                  onSubmit={handleFormSubmit}
                  isSubmitting={isLoading}
                  initialData={plannerFormData}
                />
                <PopularDestinations onSelectDestination={handleSelectDestination} />
              </TabsContent>
              <TabsContent value="stays" className="space-y-8">
                <HotelSearchForm />
                <RecommendedHotels onSelectHotel={handleSelectDestination}/>
              </TabsContent>
              <TabsContent value="flights" className="space-y-8">
                <FlightSearchForm />
                <AirlineLogos />
              </TabsContent>
              <TabsContent value="trains" className="space-y-8">
                <TrainSearchForm />
              </TabsContent>
              <TabsContent value="buses" className="space-y-8">
                <BusSearchForm />
              </TabsContent>
              <TabsContent value="bikes" className="space-y-8">
                <BikeSearchForm />
              </TabsContent>
               <TabsContent value="discovery" className="space-y-8">
                <DiscoverByImage />
                <Separator className="my-8" />
                <ImageToText />
              </TabsContent>
              <TabsContent value="video" className="space-y-8">
                <VideoGenerator />
              </TabsContent>
               <TabsContent value="voice">
                <div className='text-center text-muted-foreground'>Voice assistant features will be integrated here.</div>
              </TabsContent>
              <TabsContent value="emergency" className="space-y-8">
                <SosCard />
              </TabsContent>
            </Tabs>
          )}
        </div>
      </main>
    </div>
  );
}
