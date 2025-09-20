
'use client';

import type { ItineraryData, FormSchema } from '@/app/types';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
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
  Map,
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
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Textarea } from './ui/textarea';
import { useState } from 'react';
import { BudgetBreakdownDisplay } from './budget-breakdown-display';

type ItineraryDisplayProps = {
  itinerary: ItineraryData;
  onReset: () => void;
  onProceedToBooking: () => void;
  onRegenerate: (formData: FormSchema) => void;
  isRegenerating: boolean;
};

export function ItineraryDisplay({ itinerary, onReset, onProceedToBooking, onRegenerate, isRegenerating }: ItineraryDisplayProps) {
  const { toast } = useToast();
  const mapImage = PlaceHolderImages.find((img) => img.id === 'map');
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
    }
    onRegenerate(updatedFormData);
  }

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
          <Card className="overflow-hidden">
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
                      <div className="pl-12">
                        <h3 className="font-bold text-2xl text-primary">{`Day ${day.day}: ${day.title}`}</h3>
                      </div>
                    </div>
                    <div className="pl-12 mt-4 space-y-4">
                       <div className="prose prose-lg max-w-none text-foreground/80 dark:prose-invert"
                         style={{
                          // @ts-ignore
                          '--tw-prose-body': 'hsl(var(--foreground))',
                          '--tw-prose-headings': 'hsl(var(--primary))',
                          '--tw-prose-bold': 'hsl(var(--foreground))',
                          '--tw-prose-bullets': 'hsl(var(--primary))',
                        }}
                       >
                        {day.activities.split('\n').map((paragraph, pIndex) => (
                           <p key={pIndex}>{paragraph}</p>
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
                <CardDescription>Not quite right? Give the AI planner some feedback and regenerate your itinerary.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Textarea
                    placeholder="e.g., 'More outdoor activities', 'Less museums, more cafes', 'A more relaxed pace on day 3'"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    rows={4}
                />
                <Button onClick={handleRegenerateClick} disabled={isRegenerating}>
                    <Wand2 className="mr-2 h-4 w-4" />
                    {isRegenerating ? 'Regenerating...' : 'Regenerate Itinerary'}
                </Button>
            </CardContent>
          </Card>
          
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Map /> Trip Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="flex items-center gap-2">
                <PlaneTakeoff className="h-5 w-5 text-primary" />
                <span>
                  From {itinerary.formData.startingPoint}
                </span>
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
                  ${itinerary.formData.budget.toLocaleString()} {itinerary.formData.currency} Budget
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <span>{itinerary.formData.travelers} Traveler(s)</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <div className="flex flex-wrap gap-2">
                  {itinerary.formData.interests?.map((interest) => (
                    <Badge key={interest} variant="secondary">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </div>
               {itinerary.formData.spots && itinerary.formData.spots.length > 0 && (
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
            </CardContent>
          </Card>

          {itinerary.budgetBreakdown && (
            <BudgetBreakdownDisplay breakdown={itinerary.budgetBreakdown} currency={itinerary.formData.currency} />
          )}

          {itinerary.accommodations && itinerary.accommodations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hotel /> Accommodation Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {itinerary.accommodations.map((hotel, index) => (
                  <Card key={index} className="overflow-hidden">
                    <Image
                      src={hotel.imageUrl}
                      alt={`Photo of ${hotel.name}`}
                      width={400}
                      height={300}
                      className="w-full h-40 object-cover"
                      data-ai-hint={hotel.imageHint}
                    />
                    <div className="p-4">
                      <div className='flex justify-between items-start'>
                        <h3 className="font-bold text-lg">{hotel.name}</h3>
                        <div className="flex items-center gap-1 bg-primary text-primary-foreground px-2 py-1 rounded-md text-sm">
                          <Star className="w-4 h-4 fill-current" />
                          <span>{hotel.rating.toFixed(1)}</span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2"><MapPin className="h-4 w-4" /> {hotel.area} ({hotel.distance})</p>
                      <div className="mt-2 text-sm text-muted-foreground flex items-start gap-2">
                        <MessageSquare className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        <p>{hotel.review}</p>
                      </div>

                    </div>
                  </Card>
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sun /> Weather
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Sun className="h-12 w-12 text-yellow-500" />
                <div>
                  <p className="text-2xl font-bold">22°C / 72°F</p>
                  <p className="text-muted-foreground">Sunny skies expected</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {mapImage && (
            <Card className="overflow-hidden">
              <CardHeader>
                <CardTitle>Map</CardTitle>
              </CardHeader>
              <CardContent>
                <Image
                  src={mapImage.imageUrl}
                  alt={mapImage.description}
                  data-ai-hint={mapImage.imageHint}
                  width={600}
                  height={400}
                  className="rounded-lg object-cover"
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
