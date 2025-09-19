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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const flightSearchSchema = z
  .object({
    tripType: z.enum(['one-way', 'round-trip']),
    flightType: z.enum(['domestic', 'international']),
    flightClass: z.enum(['economy', 'business', 'first']),
    from: z.string().min(1, 'Origin is required.'),
    to: z.string().min(1, 'Destination is required.'),
    departureDate: z.date({ required_error: 'Departure date is required.' }),
    returnDate: z.date().optional(),
    passengers: z.coerce.number().min(1, 'At least one passenger is required.'),
  })
  .refine(
    (data) => {
      if (data.tripType === 'round-trip') {
        return !!data.returnDate;
      }
      return true;
    },
    {
      message: 'Return date is required for round trip',
      path: ['returnDate'],
    }
  );

type FlightSearchSchema = z.infer<typeof flightSearchSchema>;

export function FlightSearchForm() {
  const [tripType, setTripType] = useState('one-way');
  const form = useForm<FlightSearchSchema>({
    resolver: zodResolver(flightSearchSchema),
    defaultValues: {
      from: '',
      to: '',
      passengers: 1,
      tripType: 'one-way',
      flightType: 'domestic',
      flightClass: 'economy',
    },
  });

  const onSubmit = (data: FlightSearchSchema) => {
    console.log(data);
    // Router push to a results page would go here
  };

  const handleTripTypeChange = (value: 'one-way' | 'round-trip') => {
    setTripType(value);
    form.setValue('tripType', value);
    if (value === 'one-way') {
      form.setValue('returnDate', undefined);
      form.clearErrors('returnDate');
    }
  };

  return (
    <div className="w-full max-w-5xl animate-in fade-in-50 duration-500">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4 rounded-2xl border bg-card p-6 shadow-lg"
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <FormField
              control={form.control}
              name="tripType"
              render={({ field }) => (
                <FormItem className="space-y-0">
                  <FormControl>
                    <RadioGroup
                      onValueChange={(value: 'one-way' | 'round-trip') =>
                        handleTripTypeChange(value)
                      }
                      defaultValue={field.value}
                      className="flex items-center space-x-4"
                    >
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="one-way" />
                        </FormControl>
                        <FormLabel className="font-normal">One Way</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="round-trip" />
                        </FormControl>
                        <FormLabel className="font-normal">
                          Round Trip
                        </FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="flightType"
              render={({ field }) => (
                <FormItem className="space-y-0">
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex items-center space-x-4"
                    >
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="domestic" />
                        </FormControl>
                        <FormLabel className="font-normal">Domestic</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="international" />
                        </FormControl>
                        <FormLabel className="font-normal">
                          International
                        </FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-10">
            <FormField
              control={form.control}
              name="from"
              render={({ field }) => (
                <FormItem className="lg:col-span-5">
                  <FormLabel>From</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., New York"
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
              name="to"
              render={({ field }) => (
                <FormItem className="lg:col-span-5">
                  <FormLabel>To</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., London"
                      {...field}
                      className="h-12"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-10">
            <FormField
              control={form.control}
              name="departureDate"
              render={({ field }) => (
                <FormItem className="lg:col-span-3">
                  <FormLabel>Departure</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={'outline'}
                          className={cn(
                            'h-12 w-full justify-start text-left font-normal',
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
              name="returnDate"
              render={({ field }) => (
                <FormItem className="lg:col-span-3">
                  <FormLabel>Return</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={'outline'}
                          className={cn(
                            'h-12 w-full justify-start text-left font-normal',
                            !field.value && 'text-muted-foreground'
                          )}
                          disabled={tripType === 'one-way'}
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
                        disabled={tripType === 'one-way'}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="passengers"
              render={({ field }) => (
                <FormItem className="lg:col-span-2">
                  <FormLabel>Passengers</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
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
              name="flightClass"
              render={({ field }) => (
                <FormItem className="lg:col-span-2">
                  <FormLabel>Class</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="h-12">
                        <SelectValue placeholder="Select class" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="economy">Economy</SelectItem>
                      <SelectItem value="business">Business</SelectItem>
                      <SelectItem value="first">First</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <Button type="submit" className="h-12 w-full mt-4" size="lg">
            <Search className="mr-2 h-5 w-5" />
            Search Flights
          </Button>
        </form>
      </Form>
    </div>
  );
}
