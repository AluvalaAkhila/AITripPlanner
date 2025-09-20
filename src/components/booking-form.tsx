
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
import { ArrowLeft, CreditCard, Trash2, UserPlus, Users } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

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
      cardNumber: z.string().min(1, 'Card number is required.'),
      expiryDate: z.string().min(1, 'Expiry date is required.'),
      cvc: z.string().min(1, 'CVC is required.'),
  })
});

type BookingFormSchema = z.infer<typeof bookingFormSchema>;

export function BookingForm({ itineraryData, onBack }: BookingFormProps) {
  const { toast } = useToast();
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
    console.log('Booking Submitted', data);
    toast({
        title: "Booking Confirmed!",
        description: "Your trip is booked. Check your email for confirmation.",
    });
    // In a real app, this would trigger an API call to a booking service.
  };
  
  const formData = itineraryData.formData;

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
              <CardTitle>Passenger Details</CardTitle>
              <CardDescription>
                Please provide the names and email addresses for all travelers.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {fields.map((field, index) => (
                <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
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
            </CardContent>
          </Card>
          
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
                    <span className="text-muted-foreground">From:</span>
                    <span className="font-medium">{formData.startingPoint}</span>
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
                <div className="flex justify-between text-lg">
                    <span className="font-semibold">Estimated Total:</span>
                    <span className="font-bold text-primary">
                        ${formData.budget.toLocaleString()} {formData.currency}
                    </span>
                </div>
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

          <Button type="submit" size="lg" className="w-full h-12">
            <CreditCard className="mr-2 h-5 w-5" />
            Confirm & Book Now
          </Button>
        </form>
      </Form>
    </div>
  );
}
