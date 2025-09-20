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
  PopoverAnchor,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { CalendarIcon, Search, Loader2, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { useState, useCallback } from 'react';
import { useDebounce } from 'use-debounce';
import { getLocationSuggestions } from '@/app/actions';

const bikeSearchSchema = z.object({
  location: z.string().min(1, 'Location is required.'),
  pickupDate: z.date({ required_error: 'Pickup date is required.' }),
  dropoffDate: z.date({ required_error: 'Dropoff date is required.' }),
  bikeType: z.enum(['road', 'mountain', 'electric', 'city']),
});

type BikeSearchSchema = z.infer<typeof bikeSearchSchema>;

export function BikeSearchForm() {
  const form = useForm<BikeSearchSchema>({
    resolver: zodResolver(bikeSearchSchema),
    defaultValues: {
      location: '',
      bikeType: 'city',
    },
  });

  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const fetchSuggestions = useCallback(
    async (
      query: string,
    ) => {
      if (query.length < 2) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }
      setIsLoading(true);
      const { suggestions } = await getLocationSuggestions(query);
      setSuggestions(suggestions || []);
      setShowSuggestions(true);
      setIsLoading(false);
    },
    []
  );

  const [debouncedFetch] = useDebounce(
    (query: string) => fetchSuggestions(query),
    300
  );

  const onSubmit = (data: BikeSearchSchema) => {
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
                name="location"
                render={({ field }) => (
                  <FormItem className="lg:col-span-10">
                    <FormLabel>Location</FormLabel>
                    <Popover open={showSuggestions && suggestions.length > 0} onOpenChange={setShowSuggestions}>
                      <PopoverAnchor>
                        <FormControl>
                          <div className="relative">
                            <Input
                              placeholder="e.g., Amsterdam"
                              {...field}
                              onChange={(e) => {
                                field.onChange(e);
                                debouncedFetch(e.target.value);
                              }}
                              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                              autoComplete="off"
                              className="h-12"
                            />
                            {isLoading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin" />}
                          </div>
                        </FormControl>
                      </PopoverAnchor>
                      <PopoverContent className="w-[--radix-popover-trigger-width] p-1" align="start">
                        {suggestions.map((suggestion, index) => (
                          <div key={index} className="flex items-center gap-2 p-2 rounded-md cursor-pointer hover:bg-muted" onClick={() => {
                            form.setValue('location', suggestion);
                            setSuggestions([]);
                            setShowSuggestions(false);
                          }}>
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span>{suggestion}</span>
                          </div>
                        ))}
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 items-end sm:grid-cols-2 lg:grid-cols-12">
              <FormField
                control={form.control}
                name="pickupDate"
                render={({ field }) => (
                  <FormItem className="lg:col-span-4">
                    <FormLabel>Pickup Date</FormLabel>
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
                name="dropoffDate"
                render={({ field }) => (
                  <FormItem className="lg:col-span-4">
                    <FormLabel>Dropoff Date</FormLabel>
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
              name="bikeType"
              render={({ field }) => (
                <FormItem className="lg:col-span-4">
                  <FormLabel>Bike Type</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="h-12">
                        <SelectValue placeholder="Select bike type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="city">City Bike</SelectItem>
                      <SelectItem value="mountain">Mountain Bike</SelectItem>
                      <SelectItem value="road">Road Bike</SelectItem>
                      <SelectItem value="electric">Electric Bike</SelectItem>
                    </SelectContent>
                  </Select>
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
                  Search Bikes
                </Button>
          </form>
        </Form>
    </div>
  );
}
