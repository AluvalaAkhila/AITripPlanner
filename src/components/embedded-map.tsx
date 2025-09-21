
'use client';

import type { Location } from '@/app/types';

type EmbeddedMapProps = {
  center: Location;
  locations?: (Location & { type: 'activity' | 'accommodation' })[];
  zoom?: number;
};

export function EmbeddedMap({ center, locations = [], zoom = 12 }: EmbeddedMapProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return (
      <div className="flex items-center justify-center h-full bg-muted rounded-lg">
        <p className="text-muted-foreground text-center text-sm p-4">
          Google Maps API key is missing. Please add it to your environment variables.
        </p>
      </div>
    );
  }

  let mapSrc: string;

  if (locations.length > 0) {
    // Use search mode if there are locations to display as markers
    const query = locations
      .map(loc => `${loc.latitude},${loc.longitude}`)
      .join('|');
    mapSrc = `https://www.google.com/maps/embed/v1/search?key=${apiKey}&q=${encodeURIComponent(query)}&center=${center.latitude},${center.longitude}&zoom=${zoom}`;
  } else {
    // Default to view mode if no specific locations are provided
    mapSrc = `https://www.google.com/maps/embed/v1/view?key=${apiKey}&center=${center.latitude},${center.longitude}&zoom=${zoom}`;
  }

  return (
    <iframe
      width="100%"
      height="100%"
      style={{ border: 0 }}
      loading="lazy"
      allowFullScreen
      src={mapSrc}
      className="rounded-lg"
    ></iframe>
  );
}
