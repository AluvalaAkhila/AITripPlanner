
'use client';

import { PopularDestinationsData } from '@/lib/placeholder-images';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Users, PlusCircle, Map, Image as ImageIcon } from 'lucide-react';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { EmbeddedMap } from './embedded-map';

type PopularDestinationsProps = {
    onSelectDestination: (destination: string) => void;
};

export function PopularDestinations({ onSelectDestination }: PopularDestinationsProps) {
  return (
    <div className="animate-in fade-in-50 duration-500">
      <h2 className="text-2xl font-bold mb-4">Popular Destinations</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {PopularDestinationsData.map((dest) => (
          <Card key={dest.id} className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
             <Tabs defaultValue="photo" className="w-full">
                <TabsList className="grid w-full grid-cols-2 rounded-t-lg rounded-b-none">
                    <TabsTrigger value="photo"><ImageIcon className="mr-2 h-4 w-4" />Photo</TabsTrigger>
                    <TabsTrigger value="map"><Map className="mr-2 h-4 w-4" />Map</TabsTrigger>
                </TabsList>
                <TabsContent value="photo" className="mt-0">
                    <div className="relative w-full h-48">
                        <Image
                            src={dest.imageUrl}
                            alt={`Photo of ${dest.name}`}
                            fill
                            className="object-cover"
                            data-ai-hint={dest.imageHint}
                        />
                    </div>
                </TabsContent>
                <TabsContent value="map" className="mt-0">
                    <div className="w-full h-48">
                        <EmbeddedMap 
                            center={{ latitude: dest.latitude, longitude: dest.longitude }} 
                            zoom={10}
                        />
                    </div>
                </TabsContent>
            </Tabs>
            <CardHeader>
              <CardTitle className="text-lg">{dest.name}</CardTitle>
              <CardDescription>{dest.country}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>{dest.visitorCount} visitors last month</span>
              </div>
            </CardContent>
            <CardFooter>
                <Button variant="ghost" className="w-full" onClick={() => onSelectDestination(`${dest.name}, ${dest.country}`)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add to Itinerary
                </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
