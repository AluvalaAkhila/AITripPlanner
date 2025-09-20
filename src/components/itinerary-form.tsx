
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
  MapPin,
  Wand2,
  X,
  ChevronDown,
} from 'lucide-react';
import { format } from 'date-fns';
import { DateRange } from 'react-day-picker';
import { useState, useCallback, useEffect } from 'react';
import { useDebounce } from 'use-debounce';
import { getLocationSuggestions, getFamousSpots } from '@/app/actions';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';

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

const currencies = [
  'USD', 'EUR', 'JPY', 'GBP', 'INR', 'AUD', 'CAD', 'CHF', 'CNY', 'SEK', 'NZD', 'MXN', 'SGD', 'HKD', 'NOK', 'KRW', 'TRY', 'RUB', 'BRL', 'ZAR',
  'AED', 'AFN', 'ALL', 'AMD', 'ANG', 'AOA', 'ARS', 'AWG', 'AZN', 'BAM', 'BBD', 'BDT', 'BGN', 'BHD', 'BIF', 'BMD', 'BND', 'BOB', 'BSD', 'BTN',
  'BWP', 'BYN', 'BZD', 'CDF', 'CLP', 'COP', 'CRC', 'CUP', 'CVE', 'CZK', 'DJF', 'DKK', 'DOP', 'DZD', 'EGP', 'ERN', 'ETB', 'FJD', 'FKP', 'FOK',
  'GEL', 'GGP', 'GHS', 'GIP', 'GMD', 'GNF', 'GTQ', 'GYD', 'HNL', 'HRK', 'HTG', 'HUF', 'IDR', 'ILS', 'IMP', 'IQD', 'IRR', 'ISK', 'JEP', 'JMD',
  'JOD', 'KES', 'KGS', 'KHR', 'KID', 'KMF', 'KWD', 'KYD', 'KZT', 'LAK', 'LBP', 'LKR', 'LRD', 'LSL', 'LYD', 'MAD', 'MDL', 'MGA', 'MKD', 'MMK',
  'MNT', 'MOP', 'MRU', 'MUR', 'MVR', 'MWK', 'MYR', 'MZN', 'NAD', 'NGN', 'NIO', 'NPR', 'OMR', 'PAB', 'PEN', 'PGK', 'PHP', 'PKR', 'PLN', 'PYG',
  'QAR', 'RON', 'RSD', 'RWF', 'SAR', 'SBD', 'SCR', 'SDG', 'SHP', 'SLE', 'SLL', 'SOS', 'SRD', 'SSP', 'STN', 'SYP', 'SZL', 'THB', 'TJS', 'TMT',
  'TND', 'TOP', 'TTD', 'TVD', 'TWD', 'TZS', 'UAH', 'UGX', 'UYU', 'UZS', 'VES', 'VND', 'VUV', 'WST', 'XAF', 'XCD', 'XDR', 'XOF', 'XPF', 'YER',
  'ZMW', 'ZWL'
];


type ItineraryFormProps = {
  onSubmit: (data: FormSchema) => void;
  isSubmitting: boolean;
  initialData?: Partial<FormSchema>;
};

export function ItineraryForm({ onSubmit, isSubmitting, initialData }: ItineraryFormProps) {
  const [startSuggestions, setStartSuggestions] = useState<string[]>([]);
  const [isStartLoading, setIsStartLoading] = useState(false);
  const [showStartSuggestions, setShowStartSuggestions] = useState(false);

  const [destSuggestions, setDestSuggestions] = useState<string[]>([]);
  const [isDestLoading, setIsDestLoading] = useState(false);
  const [showDestSuggestions, setShowDestSuggestions] = useState(false);

  const [famousSpots, setFamousSpots] = useState<string[]>([]);
  const [isSpotsLoading, setIsSpotsLoading] = useState(false);

  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      startingPoint: '',
      destination: '',
      budget: 1000,
      currency: 'USD',
      travelers: 1,
      interests: [],
      spots: [],
    },
  });

  useEffect(() => {
    if (initialData) {
      Object.entries(initialData).forEach(([key, value]) => {
        form.setValue(key as keyof FormSchema, value);
      });
    }
  }, [initialData, form]);

  const fetchSuggestions = useCallback(async (
    query: string, 
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    loadingSetter: React.Dispatch<React.SetStateAction<boolean>>,
    showSetter: React.Dispatch<React.SetStateAction<boolean>>
  ) => {
    if (query.length < 2) {
      setter([]);
      showSetter(false);
      return;
    }
    loadingSetter(true);
    const { suggestions } = await getLocationSuggestions(query);
    setter(suggestions || []);
    showSetter(true);
    loadingSetter(false);
  }, []);

  const handleFetchFamousSpots = useCallback(async (destination: string) => {
    if (destination.length < 3) {
      setFamousSpots([]);
      form.setValue('spots', []);
      return;
    }
    setIsSpotsLoading(true);
    const { spots } = await getFamousSpots(destination);
    setFamousSpots(spots || []);
    setIsSpotsLoading(false);
  }, [form]);

  const [debouncedFetchStart] = useDebounce((query: string) => fetchSuggestions(query, setStartSuggestions, setIsStartLoading, setShowStartSuggestions), 300);
  const [debouncedFetchDest] = useDebounce((query: string) => {
    fetchSuggestions(query, setDestSuggestions, setIsDestLoading, setShowDestSuggestions);
    handleFetchFamousSpots(query);
  }, 500);

  const watchDestination = form.watch('destination');

  useEffect(() => {
    if(watchDestination) {
        handleFetchFamousSpots(watchDestination);
    }
  }, []);

  return (
    <div className="w-full max-w-5xl animate-in fade-in-50 duration-500">
       <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 rounded-2xl border bg-card p-6 shadow-lg">
          <div className="grid grid-cols-1 gap-4 items-start sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-12">
            <FormField
              control={form.control}
              name="startingPoint"
              render={({ field }) => (
                <FormItem className="lg:col-span-3">
                  <FormLabel>Starting Point</FormLabel>
                   <Popover
                    open={showStartSuggestions && startSuggestions.length > 0}
                    onOpenChange={setShowStartSuggestions}
                  >
                    <PopoverAnchor>
                      <FormControl>
                        <div className="relative">
                          <Input
                            placeholder="e.g., New York, USA"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              debouncedFetchStart(e.target.value);
                            }}
                            onBlur={() => {
                                field.onBlur();
                                setTimeout(() => setShowStartSuggestions(false), 200)
                            }}
                            autoComplete="off"
                            className="h-12"
                          />
                          {isStartLoading && (
                            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin" />
                          )}
                        </div>
                      </FormControl>
                    </PopoverAnchor>
                    <PopoverContent
                      className="w-[--radix-popover-trigger-width] p-1"
                      align="start"
                    >
                      {startSuggestions.map((suggestion, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 p-2 rounded-md cursor-pointer hover:bg-muted"
                          onMouseDown={() => {
                            form.setValue('startingPoint', suggestion)
                            setStartSuggestions([]);
                            setShowStartSuggestions(false);
                          }}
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
              name="destination"
              render={({ field }) => (
                <FormItem className="lg:col-span-3">
                  <FormLabel>Destination</FormLabel>
                  <Popover
                    open={showDestSuggestions && destSuggestions.length > 0}
                    onOpenChange={setShowDestSuggestions}
                  >
                    <PopoverAnchor>
                      <FormControl>
                        <div className="relative">
                          <Input
                            placeholder="e.g., Paris, France"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              debouncedFetchDest(e.target.value);
                            }}
                             onBlur={() => {
                                field.onBlur();
                                setTimeout(() => setShowDestSuggestions(false), 200)
                            }}
                            autoComplete="off"
                            className="h-12"
                          />
                          {isDestLoading && (
                            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin" />
                          )}
                        </div>
                      </FormControl>
                    </PopoverAnchor>
                    <PopoverContent
                      className="w-[--radix-popover-trigger-width] p-1"
                      align="start"
                    >
                      {destSuggestions.map((suggestion, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 p-2 rounded-md cursor-pointer hover:bg-muted"
                          onMouseDown={() => {
                             form.setValue('destination', suggestion);
                             setDestSuggestions([]);
                             setShowDestSuggestions(false);
                             handleFetchFamousSpots(suggestion);
                          }}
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
             <div className="lg:col-span-3 flex gap-2 items-end">
                <FormField
                  control={form.control}
                  name="budget"
                  render={({ field }) => (
                    <FormItem className="flex-grow">
                      <FormLabel>Budget</FormLabel>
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
                <FormField
                  control={form.control}
                  name="currency"
                  render={({ field }) => (
                    <FormItem className="w-28 flex-shrink-0">
                      <FormLabel>&nbsp;</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className='h-12'>
                            <SelectValue placeholder="Currency" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {currencies.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
          </div>
            {(famousSpots.length > 0 || isSpotsLoading) && (
                 <FormField
                    control={form.control}
                    name="spots"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Famous Spots (Optional)</FormLabel>
                            <FormDescription>Select specific spots you want to visit.</FormDescription>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <FormControl>
                                    <Button variant="outline" className="w-full justify-start font-normal h-auto min-h-12">
                                        <div className="flex flex-wrap gap-2 items-center">
                                            {field.value?.length ? (
                                                field.value.map(spot => <Badge key={spot} variant="secondary">{spot}</Badge>)
                                            ) : (
                                                <span>Select famous spots</span>
                                            )}
                                        </div>
                                        <ChevronDown className="ml-auto h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                    </FormControl>
                                </PopoverTrigger>
                                 <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                    {isSpotsLoading ? (
                                        <div className="flex items-center justify-center p-4">
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                        </div>
                                    ) : (
                                        <div className="space-y-1 p-1">
                                            {famousSpots.map(spot => (
                                                 <label key={spot} className="flex items-center gap-2 p-2 rounded-md cursor-pointer hover:bg-muted">
                                                    <Checkbox
                                                        checked={field.value?.includes(spot)}
                                                        onCheckedChange={(checked) => {
                                                            const newValue = checked
                                                                ? [...(field.value || []), spot]
                                                                : field.value?.filter(v => v !== spot);
                                                            field.onChange(newValue);
                                                        }}
                                                    />
                                                    <span>{spot}</span>
                                                </label>
                                            ))}
                                        </div>
                                    )}
                                </PopoverContent>
                            </Popover>
                            <FormMessage />
                        </FormItem>
                    )}
                 />
            )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 lg:grid-cols-12 items-end">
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
                      <FormLabel>Interests (Optional)</FormLabel>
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
                                            ...(field.value || []),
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
        </form>
      </Form>
    </div>
  );
}
