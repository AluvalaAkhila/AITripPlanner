'use client';

import { RecommendedHotelsData } from '@/lib/placeholder-images';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { MapPin } from 'lucide-react';

export function RecommendedHotels() {
  return (
    <div className="animate-in fade-in-50 duration-500">
      <h2 className="text-2xl font-bold mb-4">Recommended Stays</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {RecommendedHotelsData.map((hotel) => (
          <Card key={hotel.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <Image
              src={hotel.imageUrl}
              alt={`Photo of ${hotel.name}`}
              width={400}
              height={300}
              className="w-full h-48 object-cover"
              data-ai-hint={hotel.imageHint}
            />
            <CardHeader>
              <CardTitle className="text-lg">{hotel.name}</CardTitle>
              <CardDescription className="flex items-center gap-2 pt-1">
                <MapPin className="h-4 w-4" />
                {hotel.location}
              </CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
