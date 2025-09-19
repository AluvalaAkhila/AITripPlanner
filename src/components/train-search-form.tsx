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

const trainSearchSchema = z.object({
  from: z.string().min(1, 'Origin is required.'),
  to: z.string().min(1, 'Destination is required.'),
  departureDate: z.date({ required_error: 'Departure date is required.' }),
  passengers: z.coerce.number().min(1, 'At least one passenger is required.'),
});

type TrainSearchSchema = z.infer<typeof trainSearchSchema>;

export function TrainSearchForm() {
  const form = useForm<TrainSearchSchema>({
    resolver: zodResolver(trainSearchSchema),
    defaultValues: {
      from: '',
      to: '',
      passengers: 1,
    },
  });

  const onSubmit = (data: TrainSearchSchema) => {
    console.log(data);
    // Router push to a results page would go here
  };

  return (
    <div className="w-full max-w-5xl animate-in fade-in-50 duration-500">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 rounded-2xl border bg-card p-6 shadow-lg">
            <div className="grid grid-cols-1 gap-4 items-end sm:grid-cols-2 lg:grid-cols-10">
              <FormField
                control={form.control}
                name="from"
                render={({ field }) => (
                  <FormItem className="lg:col-span-5">
                    <FormLabel>From</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Paris"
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
                        placeholder="e.g., Amsterdam"
                        {...field}
                         className="h-12"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 items-end sm:grid-cols-2 lg:grid-cols-10">
              <FormField
                control={form.control}
                name="departureDate"
                render={({ field }) => (
                  <FormItem className="lg:col-span-5">
                    <FormLabel>Departure</FormLabel>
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
                name="passengers"
                render={({ field }) => (
                  <FormItem className="lg:col-span-5">
                    <FormLabel>Passengers</FormLabel>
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
                  Search Trains
                </Button>
          </form>
        </Form>
    </div>
  );
}
