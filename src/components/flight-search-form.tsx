'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function FlightSearchForm() {
  return (
    <Card className="w-full max-w-5xl animate-in fade-in-50 duration-500">
      <CardHeader>
        <CardTitle>Flight Booking</CardTitle>
        <CardDescription>
          This feature is coming soon.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">
          You will be able to search and book flights here.
        </p>
      </CardContent>
    </Card>
  );
}
