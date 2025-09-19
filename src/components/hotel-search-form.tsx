'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { CalendarIcon, Search } from 'lucide-react';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';

const hotelSearchSchema = z.object({
  destination: z.string().min(1, 'Destination is required.'),
  checkInDate: z.date({ required_error: 'Check-in date is required.' }),
  checkOutDate: z.date({ required_error: 'Check-out date is required.' }),
  guests: z.coerce.number().min(1, 'At least one guest is required.'),
});

type HotelSearchSchema = z.infer<typeof hotelSearchSchema>;

export function HotelSearchForm() {
  const router = useRouter();
  const form = useForm<HotelSearchSchema>({
    resolver: zodResolver(hotelSearchSchema),
    defaultValues: {
      destination: '',
      guests: 1,
    },
  });

  const onSubmit = (data: HotelSearchSchema) => {
    const params = new URLSearchParams();
    params.set('destination', data.destination);
    params.set('checkin', format(data.checkInDate, 'yyyy-MM-dd'));
    params.set('checkout', format(data.checkOutDate, 'yyyy-MM-dd'));
    params.set('guests', String(data.guests));
    router.push(`/hotels?${params.toString()}`);
  };

  return (
    <div className="w-full max-w-5xl animate-in fade-in-50 duration-500">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 rounded-2xl border bg-card p-6 shadow-lg">
            <div className="grid grid-cols-1 gap-4 items-end sm:grid-cols-2 lg:grid-cols-10">
              <FormField
                control={form.control}
                name="destination"
                render={({ field }) => (
                  <FormItem className="lg:col-span-4">
                    <FormLabel>Destination or Hotel</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., New York, or specific hotel"
                        {...field}
                         className="h-12"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="checkInDate"
                render={({ field }) => (
                  <FormItem className="lg:col-span-2">
                    <FormLabel>Check-in</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn(
                              'w-full justify-start text-left font-normal h-12',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? (
                              format(field.value, 'LLL dd, y')
                            ) : (
                              <span>Pick a date</span>
                            )}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="checkOutDate"
                render={({ field }) => (
                  <FormItem className="lg:col-span-2">
                    <FormLabel>Check-out</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn(
                              'w-full justify-start text-left font-normal h-12',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? (
                              format(field.value, 'LLL dd, y')
                            ) : (
                              <span>Pick a date</span>
                            )}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="guests"
                render={({ field }) => (
                  <FormItem className="lg:col-span-2">
                    <FormLabel>Guests</FormLabel>
                    <FormControl>
                      <Input type="number" min={1} {...field} className="h-12" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
            </div>
            <Button
                  type="submit"
                  className="w-full h-12 mt-4"
                  size="lg"
                >
                  <Search className="mr-2 h-5 w-5" />
                  Search Hotels
                </Button>
          </form>
        </Form>
    </div>
  );
}
