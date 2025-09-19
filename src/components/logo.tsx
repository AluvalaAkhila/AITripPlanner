
import { MapPin } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <MapPin className="h-8 w-8 text-primary" />
      <h1 className="font-headline text-3xl font-bold tracking-tight text-foreground">
        WanderWise
      </h1>
    </div>
  );
}
