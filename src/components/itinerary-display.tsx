
'use client';

import type { ItineraryData, FormSchema, Location } from '@/app/types';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Share2,
  Sun,
  Users,
  Wallet,
  Calendar,
  Sparkles,
  ArrowLeft,
  Hotel,
  MapPin,
  Star,
  MessageSquare,
  PlaneTakeoff,
  Landmark,
  FileText,
  Wand2,
  Map as MapIcon,
  Route,
  ImageIcon,
  Info,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Textarea } from './ui/textarea';
import { useState } from 'react';
import { BudgetBreakdownDisplay } from './budget-breakdown-display';
import { EmbeddedMap } from './embedded-map';
import { DirectionsMap } from './directions-map';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { VoiceAssistant } from './voice-assistant';

type ItineraryDisplayProps = {
  itinerary: ItineraryData;
  onReset: () => void;
  onProceedToBooking: () => void;
  onRegenerate: (formData: FormSchema) => void;
  isRegenerating: boolean;
};

export function ItineraryDisplay({
  itinerary,
  onReset,
  onProceedToBooking,
  onRegenerate,
  isRegenerating,
}: ItineraryDisplayProps) {
  const { toast } = useToast();
  const [feedback, setFeedback] = useState('');

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: 'Link Copied!',
      description: 'Your itinerary link has been copied to the clipboard.',
    });
  };

  const handleRegenerateClick = () => {
    const updatedFormData = {
      ...itinerary.formData,
      feedback: feedback,
    };
    onRegenerate(updatedFormData);
  };
  
  const mapLocations = itinerary.destinationLocation ? [
    ...itinerary.accommodations.map(h => ({ ...h.location, type: 'accommodation' as const })),
    ...itinerary.content.flatMap(day => day.activities.filter(a => a.location).map(a => ({ ...a.location!, type: 'activity' as const })))
  ] : [];


  return (
    <div className="animate-in fade-in-50 duration-500">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold md:text-5xl">
            Your Trip to {itinerary.formData.destination}
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            An AI-crafted adventure just for you.
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={onReset} variant="outline">
            <ArrowLeft className="mr-2" /> Plan Another Trip
          </Button>
          <Button onClick={handleShare} variant="outline">
            <Share2 className="mr-2" /> Share
          </Button>
          <Button onClick={onProceedToBooking}>
            <FileText className="mr-2" /> Proceed to Booking
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">
                Your Personalized Itinerary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative pl-8">
                {/* Vertical timeline bar */}
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-primary/20"></div>

                {itinerary.content.map((day, dayIndex) => (
                  <div key={day.day} className="mb-10">
                    <div className="flex items-center">
                      {/* Timeline dot */}
                      <div className="absolute left-4 -translate-x-1/2 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold z-10 ring-8 ring-background">
                        {day.day}
                      </div>
                      <div className="pl-12 flex items-center gap-4">
                        <h3 className="font-bold text-2xl text-primary">{`Day ${day.day}: ${day.title}`}</h3>
                        <VoiceAssistant textToRead={day.activities.map(a => a.description).join(' ')} />
                      </div>
                    </div>
                    <div className="pl-12 mt-4 space-y-4">
                      <div
                        className="prose prose-lg max-w-none text-foreground/80 dark:prose-invert"
                        style={{
                          // @ts-ignore
                          '--tw-prose-body': 'hsl(var(--foreground))',
                          '--tw-prose-headings': 'hsl(var(--primary))',
                          '--tw-prose-bold': 'hsl(var(--foreground))',
                          '--tw-prose-bullets': 'hsl(var(--primary))',
                        }}
                      >
                        {day.activities.map((activity, pIndex) => (
                          <p key={pIndex}>{activity.description}</p>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Suggest Changes</CardTitle>
              <CardDescription>
                Not quite right? Give the AI planner some feedback and
                regenerate your itinerary.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Textarea
                placeholder="e.g., 'More outdoor activities', 'Less museums, more cafes', 'A more relaxed pace on day 3'"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={4}
              />
              <Button onClick={handleRegenerateClick} disabled={isRegenerating} className="w-fit">
                <Wand2 className="mr-2 h-4 w-4" />
                {isRegenerating ? 'Regenerating...' : 'Regenerate Itinerary'}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          
          {itinerary.destinationLocation && (
              <Card>
                  <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <MapIcon />
                        Trip Overview & Map
                      </CardTitle>
                  </CardHeader>
                  <CardContent>
                      <div className="h-96">
                        <EmbeddedMap center={itinerary.destinationLocation} locations={mapLocations} />
                      </div>
                      <div className="space-y-4 pt-6">
                        {itinerary.weather && (
                          <div className="flex items-center justify-between gap-2 rounded-lg bg-muted p-3">
                            <div className='flex items-center gap-2'>
                              <Sun className="h-5 w-5 text-yellow-500" />
                              <span className='font-medium'>{itinerary.weather.condition}</span>
                            </div>
                            <div className='font-medium'>
                              <span >{itinerary.weather.averageTempF}°F</span>
                              <span className="text-muted-foreground"> / {itinerary.weather.averageTempC}°C</span>
                            </div>
                          </div>
                        )}
                         <div className="flex items-center gap-2">
                            <PlaneTakeoff className="h-5 w-5 text-primary" />
                            <span>From {itinerary.formData.startingPoint}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-5 w-5 text-primary" />
                            <span>
                              {format(itinerary.formData.travelDates.from, 'MMM d, yyyy')} -{' '}
                              {format(itinerary.formData.travelDates.to, 'MMM d, yyyy')}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Wallet className="h-5 w-5 text-primary" />
                            <span>
                              ${itinerary.formData.budget.toLocaleString()}{' '}
                              {itinerary.formData.currency} Budget
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="h-5 w-5 text-primary" />
                            <span>{itinerary.formData.travelers} Traveler(s)</span>
                          </div>
                          {itinerary.formData.interests && itinerary.formData.interests.length > 0 && (
                            <div className="flex items-start gap-2">
                                <Sparkles className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                                <div className="flex flex-wrap gap-2">
                                {itinerary.formData.interests?.map((interest) => (
                                    <Badge key={interest} variant="secondary">
                                    {interest}
                                    </Badge>
                                ))}
                                </div>
                            </div>
                          )}
                          {itinerary.formData.spots &&
                            itinerary.formData.spots.length > 0 && (
                              <div className="flex items-start gap-2">
                                <Landmark className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                                <div className="flex flex-wrap gap-2">
                                  {itinerary.formData.spots.map((spot) => (
                                    <Badge key={spot} variant="outline">
                                      {spot}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                      </div>
                  </CardContent>
              </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Route /> Your Journey
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <DirectionsMap 
                  origin={itinerary.formData.startingPoint} 
                  destination={itinerary.formData.destination} 
                />
              </div>
            </CardContent>
          </Card>

          {itinerary.budgetBreakdown && (
            <BudgetBreakdownDisplay
              breakdown={itinerary.budgetBreakdown}
              currency={itinerary.formData.currency}
            />
          )}

          {itinerary.accommodations &&
            itinerary.accommodations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Hotel /> Accommodation Options
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {itinerary.accommodations.map((hotel, index) => (
                     <Card key={index} className="overflow-hidden mb-6">
                        <Tabs defaultValue="details" className="w-full">
                            <TabsList className="grid w-full grid-cols-2 rounded-t-lg rounded-b-none">
                                <TabsTrigger value="details"><Info className="mr-2 h-4 w-4" />Details</TabsTrigger>
                                <TabsTrigger value="map"><MapIcon className="mr-2 h-4 w-4" />Map</TabsTrigger>
                            </TabsList>
                            <TabsContent value="details" className="mt-0">
                                <Image
                                    src={hotel.imageUrl}
                                    alt={`Photo of ${hotel.name}`}
                                    width={400}
                                    height={200}
                                    className="w-full h-40 object-cover"
                                    data-ai-hint={hotel.imageHint}
                                />
                                <div className="p-4">
                                    <div className="flex justify-between items-start">
                                    <h3 className="font-bold text-lg">{hotel.name}</h3>
                                    <div className="flex items-center gap-1 bg-primary text-primary-foreground px-2 py-1 rounded-md text-sm">
                                        <Star className="w-4 h-4 fill-current" />
                                        <span>{hotel.rating.toFixed(1)}</span>
                                    </div>
                                    </div>
                                     <p className="text-sm text-muted-foreground mt-1 flex items-start gap-2">
                                        <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" /> 
                                        <span>
                                            {hotel.address}<br />
                                            <span className="text-xs">({hotel.area}, {hotel.distance})</span>
                                        </span>
                                    </p>
                                    <div className="mt-2 text-sm text-muted-foreground flex items-start gap-2">
                                    <MessageSquare className="h-4 w-4 mt-0.5 flex-shrink-0" />
                                    <p>{hotel.review}</p>
                                    </div>
                                </div>
                            </TabsContent>
                             <TabsContent value="map" className="mt-0">
                                <div className="w-full h-80">
                                    <EmbeddedMap center={hotel.location} locations={[{...hotel.location, type: 'accommodation'}]} zoom={15} />
                                </div>
                            </TabsContent>
                        </Tabs>
                    </Card>
                  ))}
                </CardContent>
              </Card>
            )}
            
        </div>
      </div>
    </div>
  );
}
