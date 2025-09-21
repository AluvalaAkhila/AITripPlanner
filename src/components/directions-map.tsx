
'use client';

type DirectionsMapProps = {
  origin: string;
  destination: string;
};

export function DirectionsMap({ origin, destination }: DirectionsMapProps) {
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

  const mapSrc = `https://www.google.com/maps/embed/v1/directions?key=${apiKey}&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`;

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
