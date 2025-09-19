'use client';

import { PopularDestinationsData } from '@/lib/placeholder-images';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Users } from 'lucide-react';

export function PopularDestinations() {
  return (
    <div className="animate-in fade-in-50 duration-500">
      <h2 className="text-2xl font-bold mb-4">Popular Destinations</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {PopularDestinationsData.map((dest) => (
          <Card key={dest.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <Image
              src={dest.imageUrl}
              alt={`Photo of ${dest.name}`}
              width={400}
              height={300}
              className="w-full h-48 object-cover"
              data-ai-hint={dest.imageHint}
            />
            <CardHeader>
              <CardTitle className="text-lg">{dest.name}</CardTitle>
              <CardDescription>{dest.country}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>{dest.visitorCount} visitors last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
