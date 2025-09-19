
'use client';

import type { ItineraryData } from '@/app/types';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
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
  LocateFixed,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';

type ItineraryDisplayProps = {
  itinerary: ItineraryData;
  onReset: () => void;
};

export function ItineraryDisplay({ itinerary, onReset }: ItineraryDisplayProps) {
  const { toast } = useToast();
  const mapImage = PlaceHolderImages.find((img) => img.id === 'map');

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: 'Link Copied!',
      description: 'Your itinerary link has been copied to the clipboard.',
    });
  };

  return (
    <div className="animate-in fade-in-50 duration-500">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-4xl font-bold md:text-5xl">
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
          <Button onClick={handleShare}>
            <Share2 className="mr-2" /> Share
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle className="font-headline text-3xl">
                Your Personalized Itinerary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className="prose prose-lg max-w-none text-foreground dark:prose-invert"
                style={{
                  // @ts-ignore
                  '--tw-prose-body': 'hsl(var(--foreground))',
                  '--tw-prose-headings': 'hsl(var(--primary))',
                  '--tw-prose-bold': 'hsl(var(--foreground))',
                  '--tw-prose-bullets': 'hsl(var(--primary))',
                }}
              >
                {itinerary.content.split('\n').map((paragraph, i) => {
                   if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                    return <h3 key={i} className="font-headline text-2xl mt-6 mb-2">{paragraph.replaceAll('**', '')}</h3>
                  }
                  if (paragraph.trim() === '') return null
                  return <p key={i}>{paragraph}</p>;
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <Map /> Trip Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                <span>
                  {format(itinerary.formData.travelDates.from, 'MMM d, yyyy')} -{' '}
                  {format(itinerary.formData.travelDates.to, 'MMM d, yyyy')}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Wallet className="h-5 w-5 text-primary" />
                <span>${itinerary.formData.budget} Budget</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <span>{itinerary.formData.travelers} Traveler(s)</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <div className="flex flex-wrap gap-2">
                  {itinerary.formData.interests.map((interest) => (
                    <Badge key={interest} variant="secondary">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {itinerary.accommodations && itinerary.accommodations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <Hotel /> Accommodation Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {itinerary.accommodations.map((hotel, index) => (
                  <div key={index} className="flex flex-col gap-1">
                    <p className="font-bold">{hotel.name}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{hotel.area}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <LocateFixed className="h-4 w-4" />
                      <span>{hotel.distance} from center</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <Sun /> Weather
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Sun className="h-12 w-12 text-accent" />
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
                <CardTitle className="font-headline">Map</CardTitle>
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
