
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

  const markers = locations
    .map((loc) => {
      const color = loc.type === 'accommodation' ? 'blue' : 'red';
      return `markers=color:${color}%7C${loc.latitude},${loc.longitude}`;
    })
    .join('&');

  const mapSrc = `https://www.google.com/maps/embed/v1/view?key=${apiKey}&center=${center.latitude},${center.longitude}&zoom=${zoom}&maptype=roadmap&${markers}`;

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
