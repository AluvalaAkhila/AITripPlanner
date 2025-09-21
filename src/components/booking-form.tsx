
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ItineraryData } from '@/app/types';
import { ArrowLeft, CreditCard, Hotel, Landmark, Plane, Train, Trash2, UserPlus, Users, Loader2, Star, CheckCircle2, Ticket } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { findBestFlightAction, findBestHotelAction } from '@/app/actions';
import { useEffect, useState } from 'react';
import type { FindBestFlightOutput, FindBestHotelOutput } from '@/ai/flows/find-best-hotel';
import { Badge } from './ui/badge';

type BookingFormProps = {
  itineraryData: ItineraryData;
  onBack: () => void;
};

const travelerSchema = z.object({
  fullName: z.string().min(1, 'Full name is required.'),
  email: z.string().email('Invalid email address.'),
});

const bookingFormSchema = z.object({
  travelers: z.array(travelerSchema).min(1, 'At least one traveler is required.'),
  payment: z.object({
      cardNumber: z.string().min(16, 'Card number must be 16 digits.').max(16, 'Card number must be 16 digits.'),
      expiryDate: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Expiry date must be in MM/YY format.'),
      cvc: z.string().min(3, 'CVC must be 3 or 4 digits.').max(4, 'CVC must be 3 or 4 digits.'),
  })
});

type BookingFormSchema = z.infer<typeof bookingFormSchema>;

export function BookingForm({ itineraryData, onBack }: BookingFormProps) {
  const { toast } = useToast();
  const formData = itineraryData.formData;

  const [isLoading, setIsLoading] = useState(true);
  const [flight, setFlight] = useState<FindBestFlightOutput | null>(null);
  const [hotel, setHotel] = useState<FindBestHotelOutput | null>(null);
  const [flightError, setFlightError] = useState<string | null>(null);
  const [hotelError, setHotelError] = useState<string | null>(null);
  const [selectedFlight, setSelectedFlight] = useState<FindBestFlightOutput | null>(null);
  const [selectedHotel, setSelectedHotel] = useState<FindBestHotelOutput | null>(null);

  useEffect(() => {
    const fetchBookingOptions = async () => {
      setIsLoading(true);
      setFlightError(null);
      setHotelError(null);

      const flightPromise = findBestFlightAction({
        origin: formData.startingPoint,
        destination: formData.destinations[0].value,
        date: format(formData.travelDates.from, 'MM/dd/yyyy'),
      });

      const hotelPromise = findBestHotelAction({
        destination: formData.destinations[0].value,
        checkInDate: format(formData.travelDates.from, 'MM/dd/yyyy'),
        checkOutDate: format(formData.travelDates.to, 'MM/dd/yyyy'),
        budget: formData.budget / 10, // Assuming budget is for whole trip, take a fraction for hotel
        currency: formData.currency,
      });

      const [flightResult, hotelResult] = await Promise.all([flightPromise, hotelPromise]);

      if (flightResult.flight) {
        setFlight(flightResult.flight);
        setSelectedFlight(flightResult.flight);
      } else {
        setFlightError(flightResult.error || 'Could not find a suitable flight.');
      }

      if (hotelResult.hotel) {
        setHotel(hotelResult.hotel);
        setSelectedHotel(hotelResult.hotel);
      } else {
        setHotelError(hotelResult.error || 'Could not find a suitable hotel.');
      }

      setIsLoading(false);
    };

    fetchBookingOptions();
  }, [formData]);


  const form = useForm<BookingFormSchema>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      travelers: Array.from({ length: itineraryData.formData.travelers }, () => ({
        fullName: '',
        email: '',
      })),
      payment: {
          cardNumber: '',
          expiryDate: '',
          cvc: ''
      }
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'travelers',
  });

  const onSubmit = (data: BookingFormSchema) => {
    console.log('Booking Submitted', { ...data, selectedFlight, selectedHotel });
    toast({
        title: "Booking Confirmed!",
        description: "Your trip is booked. Check your email for confirmation.",
    });
    // In a real app, this would trigger an API call to a booking service.
  };
  
  const totalCost = (selectedFlight?.price || 0) + (selectedHotel?.pricePerNight || 0);


  return (
    <div className="max-w-4xl mx-auto animate-in fade-in-50 duration-500">
      <div className="mb-8">
        <Button onClick={onBack} variant="outline">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Itinerary
        </Button>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                 <CardHeader>
                    <CardTitle>Confirm Your Trip to {formData.destination}</CardTitle>
                    <CardDescription>Select your flight and hotel, then finalize your booking.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Accordion type="multiple" defaultValue={['item-1', 'item-2', 'item-3']} className="w-full">
                        <AccordionItem value="item-1">
                            <AccordionTrigger>
                                <div className='flex items-center gap-3'>
                                    <Plane className="h-5 w-5 text-primary" />
                                    <h3 className="font-semibold text-lg">Flights & Transport</h3>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                {isLoading && (
                                    <div className="flex items-center justify-center p-8 text-muted-foreground">
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Searching for the best flights...
                                    </div>
                                )}
                                {flightError && <p className="text-destructive p-4">{flightError}</p>}
                                {flight && (
                                     <Card className={`mt-4 ${selectedFlight?.flightNumber === flight.flightNumber ? 'border-primary ring-2 ring-primary' : ''}`}>
                                        <CardHeader>
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <CardTitle className="text-lg">{flight.airline} {flight.flightNumber}</CardTitle>
                                                    <CardDescription>{formData.startingPoint} to {formData.destinations[0].value}</CardDescription>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-bold text-xl text-primary">${flight.price.toLocaleString()}</p>
                                                    <p className="text-xs text-muted-foreground">per passenger</p>
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="flex justify-between items-center text-sm">
                                            <div>
                                                <p className="font-semibold">{flight.departureTime}</p>
                                                <p className="text-muted-foreground">Departure</p>
                                            </div>
                                             <div>
                                                <p className="font-semibold">{flight.arrivalTime}</p>
                                                <p className="text-muted-foreground">Arrival</p>
                                            </div>
                                            <Button onClick={() => setSelectedFlight(flight)} variant={selectedFlight?.flightNumber === flight.flightNumber ? 'default' : 'outline'}>
                                                {selectedFlight?.flightNumber === flight.flightNumber ? <CheckCircle2 className='mr-2' /> : <Ticket className='mr-2'/>}
                                                {selectedFlight?.flightNumber === flight.flightNumber ? 'Selected' : 'Select Flight'}
                                            </Button>
                                        </CardContent>
                                    </Card>
                                )}
                            </AccordionContent>
                        </AccordionItem>
                        
                        <AccordionItem value="item-2">
                             <AccordionTrigger>
                                <div className='flex items-center gap-3'>
                                    <Hotel className="h-5 w-5 text-primary" />
                                    <h3 className="font-semibold text-lg">Accommodation</h3>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                {isLoading && (
                                    <div className="flex items-center justify-center p-8 text-muted-foreground">
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Searching for the best hotels...
                                    </div>
                                )}
                                {hotelError && <p className="text-destructive p-4">{hotelError}</p>}
                                {hotel && (
                                    <Card className={`mt-4 ${selectedHotel?.name === hotel.name ? 'border-primary ring-2 ring-primary' : ''}`}>
                                        <CardHeader>
                                             <div className="flex justify-between items-center">
                                                <div>
                                                    <CardTitle className="text-lg">{hotel.name}</CardTitle>
                                                     <div className="flex items-center gap-1 text-yellow-500 mt-1">
                                                        {Array.from({ length: 5 }).map((_, i) => (
                                                            <Star key={i} className={`h-4 w-4 ${i < hotel.rating ? 'fill-current' : 'text-muted-foreground'}`} />
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-bold text-xl text-primary">${hotel.pricePerNight.toLocaleString()}</p>
                                                    <p className="text-xs text-muted-foreground">per night</p>
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="flex justify-between items-center">
                                            <div className="flex gap-2">
                                                {hotel.amenities.map(amenity => <Badge key={amenity} variant="secondary">{amenity}</Badge>)}
                                            </div>
                                            <Button onClick={() => setSelectedHotel(hotel)} variant={selectedHotel?.name === hotel.name ? 'default' : 'outline'}>
                                                {selectedHotel?.name === hotel.name ? <CheckCircle2 className='mr-2' /> : <Ticket className='mr-2'/>}
                                                {selectedHotel?.name === hotel.name ? 'Selected' : 'Select Hotel'}
                                            </Button>
                                        </CardContent>
                                    </Card>
                                )}
                            </AccordionContent>
                        </AccordionItem>
                        
                         <AccordionItem value="item-3">
                            <AccordionTrigger>
                                <div className='flex items-center gap-3'>
                                    <Users className="h-5 w-5 text-primary" />
                                    <h3 className="font-semibold text-lg">Passenger Details ({fields.length})</h3>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="space-y-6 pt-4">
                                     {fields.map((field, index) => (
                                        <div key={field.id} className="p-4 border rounded-lg space-y-4 relative bg-background/50">
                                        <p className="font-medium text-sm">Traveler {index + 1}</p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <FormField
                                            control={form.control}
                                            name={`travelers.${index}.fullName`}
                                            render={({ field }) => (
                                                <FormItem>
                                                <FormLabel>Full Name</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="e.g., John Doe" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                                </FormItem>
                                            )}
                                            />
                                            <FormField
                                            control={form.control}
                                            name={`travelers.${index}.email`}
                                            render={({ field }) => (
                                                <FormItem>
                                                <FormLabel>Email Address</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="e.g., john.doe@example.com" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                                </FormItem>
                                            )}
                                            />
                                        </div>
                                        {fields.length > 1 && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="absolute top-2 right-2 text-muted-foreground hover:text-destructive"
                                                onClick={() => remove(index)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        )}
                                        </div>
                                    ))}
                                    <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => append({ fullName: '', email: '' })}
                                        >
                                            <UserPlus className="mr-2 h-4 w-4" />
                                            Add another traveler
                                    </Button>
                                </div>
                            </AccordionContent>
                        </AccordionItem>

                    </Accordion>
                </CardContent>
            </Card>

          <div className="grid md:grid-cols-2 gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Trip Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Destination:</span>
                        <span className="font-medium">{formData.destination}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Dates:</span>
                        <span className="font-medium">
                            {format(formData.travelDates.from, 'MMM d, yyyy')} - {format(formData.travelDates.to, 'MMM d, yyyy')}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Travelers:</span>
                        <span className="font-medium">{fields.length}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-base">
                        <span className="font-semibold">Estimated Total:</span>
                        <span className="font-bold text-lg text-primary">
                            ${totalCost.toLocaleString()} {formData.currency}
                        </span>
                    </div>
                     <p className="text-xs text-muted-foreground pt-2">Note: This is a simulated total based on single occupancy and selected options.</p>
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                <CardTitle>Payment Information</CardTitle>
                <CardDescription>Enter your payment details to finalize the booking.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                <FormField
                    control={form.control}
                    name="payment.cardNumber"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Card Number</FormLabel>
                        <FormControl>
                            <Input placeholder="XXXX XXXX XXXX XXXX" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="payment.expiryDate"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Expiry Date</FormLabel>
                                <FormControl>
                                    <Input placeholder="MM/YY" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                        <FormField
                            control={form.control}
                            name="payment.cvc"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>CVC</FormLabel>
                                <FormControl>
                                    <Input placeholder="XXX" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </CardContent>
            </Card>
          </div>

          <Button type="submit" size="lg" className="w-full h-12 text-base" disabled={!selectedFlight || !selectedHotel}>
            <CreditCard className="mr-2 h-5 w-5" />
            Confirm & Book Now for ${totalCost.toLocaleString()}
          </Button>
        </form>
      </Form>
    </div>
  );
}
