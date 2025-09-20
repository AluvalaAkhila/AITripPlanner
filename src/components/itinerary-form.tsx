'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { FormSchema } from '@/app/types';
import { formSchema } from '@/app/types';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverAnchor,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import {
  CalendarIcon,
  Loader2,
  Search,
  MapPin,
  Wand2,
} from 'lucide-react';
import { format } from 'date-fns';
import { DateRange } from 'react-day-picker';
import { useState, useCallback, useEffect } from 'react';
import { useDebounce } from 'use-debounce';
import { getLocationSuggestions } from '@/app/actions';

const interestsList = [
  'History',
  'Art',
  'Nature',
  'Food',
  'Adventure',
  'Nightlife',
  'Shopping',
  'Relaxation',
];

type ItineraryFormProps = {
  onSubmit: (data: FormSchema) => void;
  isSubmitting: boolean;
  initialData?: Partial<FormSchema>;
};

export function ItineraryForm({ onSubmit, isSubmitting, initialData }: ItineraryFormProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isSuggestionsLoading, setIsSuggestionsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      destination: '',
      budget: 1000,
      travelers: 1,
      interests: [],
    },
  });

  useEffect(() => {
    if (initialData) {
      Object.entries(initialData).forEach(([key, value]) => {
        form.setValue(key as keyof FormSchema, value);
      });
    }
  }, [initialData, form]);

  const fetchSuggestions = useCallback(async (query: string) => {
    if (query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    setIsSuggestionsLoading(true);
    const { suggestions } = await getLocationSuggestions(query);
    setSuggestions(suggestions || []);
    setShowSuggestions(true);
    setIsSuggestionsLoading(false);
  }, []);

  const [debouncedFetchSuggestions] = useDebounce(fetchSuggestions, 300);

  const handleDestinationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    form.setValue('destination', value);
    debouncedFetchSuggestions(value);
  };

  const handleSuggestionClick = (suggestion: string) => {
    form.setValue('destination', suggestion);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  return (
    <div className="w-full max-w-5xl animate-in fade-in-50 duration-500">
       <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 rounded-2xl border bg-card p-6 shadow-lg">
          <div className="grid grid-cols-1 gap-4 items-end sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-10">
            <FormField
              control={form.control}
              name="destination"
              render={({ field }) => (
                <FormItem className="lg:col-span-3">
                  <FormLabel>Destination</FormLabel>
                  <Popover
                    open={showSuggestions && suggestions.length > 0}
                    onOpenChange={setShowSuggestions}
                  >
                    <PopoverAnchor>
                      <FormControl>
                        <div className="relative">
                          <Input
                            placeholder="e.g., Paris, France"
                            {...field}
                            onChange={handleDestinationChange}
                            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                            autoComplete="off"
                            className="h-12"
                          />
                          {isSuggestionsLoading && (
                            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin" />
                          )}
                        </div>
                      </FormControl>
                    </PopoverAnchor>
                    <PopoverContent
                      className="w-[--radix-popover-trigger-width] p-1"
                      align="start"
                    >
                      {suggestions.map((suggestion, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 p-2 rounded-md cursor-pointer hover:bg-muted"
                          onClick={() => handleSuggestionClick(suggestion)}
                        >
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

            <FormField
              control={form.control}
              name="travelDates"
              render={({ field }) => (
                <FormItem className="lg:col-span-3">
                  <FormLabel>Travel Dates</FormLabel>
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
                          {field.value?.from ? (
                            field.value.to ? (
                              <>
                                {format(field.value.from, 'LLL dd, y')} -{' '}
                                {format(field.value.to, 'LLL dd, y')}
                              </>
                            ) : (
                              format(field.value.from, 'LLL dd, y')
                            )
                          ) : (
                            <span>Pick a date range</span>
                          )}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        initialFocus
                        mode="range"
                        defaultMonth={field.value?.from}
                        selected={field.value as DateRange}
                        onSelect={field.onChange}
                        numberOfMonths={2}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
                control={form.control}
                name="budget"
                render={({ field }) => (
                  <FormItem className="lg:col-span-2">
                    <FormLabel>Budget ($)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 2000"
                        {...field}
                         className="h-12"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <Button
              type="submit"
              className="w-full h-12 lg:col-span-2"
              disabled={isSubmitting}
              size="lg"
            >
              {isSubmitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <Wand2 className="mr-2 h-5 w-5" />
                  Generate
                </>
              )}
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 lg:grid-cols-10">
             <FormField
                control={form.control}
                name="travelers"
                render={({ field }) => (
                  <FormItem className="lg:col-span-2">
                    <FormLabel>Travelers</FormLabel>
                    <FormControl>
                      <Input type="number" min={1} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <div className="lg:col-span-8">
              <FormField
                control={form.control}
                name="interests"
                render={() => (
                  <FormItem>
                    <div className="mb-2">
                      <FormLabel>Interests</FormLabel>
                      <FormDescription className="sr-only">
                        Select what you'd love to do.
                      </FormDescription>
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
                      {interestsList.map((interest) => (
                        <FormField
                          key={interest}
                          control={form.control}
                          name="interests"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={interest}
                                className="flex flex-row items-center space-x-2 space-y-0"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(interest)}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([
                                            ...field.value,
                                            interest,
                                          ])
                                        : field.onChange(
                                            field.value?.filter(
                                              (value) =>
                                                value !== interest
                                            )
                                          );
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal text-sm">
                                  {interest}
                                </FormLabel>
                              </FormItem>
                            );
                          }}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
