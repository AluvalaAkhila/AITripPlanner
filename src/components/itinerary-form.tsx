
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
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
  ChevronDown,
  PlusCircle,
  XCircle,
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
  const [suggestions, setSuggestions] = useState<{ [key: string]: string[] }>({});
  const [isLoading, setIsLoading] = useState<{ [key: string]: boolean }>({});
  const [showSuggestions, setShowSuggestions] = useState<{ [key: string]: boolean }>({});

  const [famousSpots, setFamousSpots] = useState<string[]>([]);
  const [isSpotsLoading, setIsSpotsLoading] = useState(false);

  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      startingPoint: '',
      destinations: [{ value: '' }],
      budget: 1000,
      currency: 'USD',
      travelers: 1,
      interests: [],
      spots: [],
      ...initialData,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'destinations',
  });

  const watchDestinations = form.watch('destinations');

  const handleFetchFamousSpots = useCallback(async (destinations: {value: string}[]) => {
    const firstDestination = destinations?.[0]?.value;
    if (firstDestination && firstDestination.length >= 3) {
        setIsSpotsLoading(true);
        const { spots } = await getFamousSpots(firstDestination);
        setFamousSpots(spots || []);
        setIsSpotsLoading(false);
    } else {
        setFamousSpots([]);
        form.setValue('spots', []);
    }
  }, [form]);
  
  useEffect(() => {
    handleFetchFamousSpots(watchDestinations);
  }, [watchDestinations, handleFetchFamousSpots]);


  useEffect(() => {
    if (initialData) {
      const { destinations, ...rest } = initialData;
      for (const [key, value] of Object.entries(rest)) {
        if (value !== undefined) {
            form.setValue(key as keyof FormSchema, value);
        }
      }
      if (destinations && destinations.length > 0) {
        form.setValue('destinations', destinations);
      } else if (initialData.destination) {
        // Handle case where it's populated from popular destinations
        form.setValue('destinations', [{ value: initialData.destination }]);
      }
    }
  }, [initialData, form]);

  const fetchSuggestions = useCallback(async (
    query: string,
    key: string
  ) => {
    if (query.length < 2) {
      setSuggestions(prev => ({...prev, [key]: []}));
      setShowSuggestions(prev => ({...prev, [key]: false}));
      return;
    }
    setIsLoading(prev => ({...prev, [key]: true}));
    const { suggestions: newSuggestions } = await getLocationSuggestions(query);
    setSuggestions(prev => ({...prev, [key]: newSuggestions || []}));
    setShowSuggestions(prev => ({...prev, [key]: true}));
    setIsLoading(prev => ({...prev, [key]: false}));
  }, []);

  const [debouncedFetch] = useDebounce(fetchSuggestions, 300);

  return (
    <div className="w-full max-w-5xl animate-in fade-in-50 duration-500">
       <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 rounded-2xl border bg-card p-6 shadow-lg">
          <div className="grid grid-cols-1 gap-4 items-start sm:grid-cols-2 lg:grid-cols-2">
            <FormField
              control={form.control}
              name="startingPoint"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Starting Point</FormLabel>
                   <Popover
                    open={showSuggestions['start'] && suggestions['start']?.length > 0}
                    onOpenChange={(open) => setShowSuggestions(prev => ({...prev, 'start': open}))}
                  >
                    <PopoverAnchor>
                      <FormControl>
                        <div className="relative">
                          <Input
                            placeholder="e.g., New York, USA"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              debouncedFetch(e.target.value, 'start');
                            }}
                            onBlur={() => {
                                setTimeout(() => setShowSuggestions(prev => ({...prev, 'start': false})), 200)
                            }}
                            autoComplete="off"
                            className="h-12"
                          />
                          {isLoading['start'] && (
                            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin" />
                          )}
                        </div>
                      </FormControl>
                    </PopoverAnchor>
                    <PopoverContent
                      className="w-[--radix-popover-trigger-width] p-1"
                      align="start"
                    >
                      {suggestions['start']?.map((suggestion, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 p-2 rounded-md cursor-pointer hover:bg-muted"
                          onMouseDown={() => {
                            form.setValue('startingPoint', suggestion)
                            setShowSuggestions(prev => ({...prev, 'start': false}));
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
            
            <div className="space-y-4">
              {fields.map((field, index) => (
                <FormField
                  key={field.id}
                  control={form.control}
                  name={`destinations.${index}.value`}
                  render={({ field: renderField }) => (
                    <FormItem>
                      <FormLabel>Destination {index > 0 ? index + 1 : ''}</FormLabel>
                       <Popover
                        open={showSuggestions[`dest-${index}`] && suggestions[`dest-${index}`]?.length > 0}
                        onOpenChange={(open) => setShowSuggestions(prev => ({...prev, [`dest-${index}`]: open}))}
                      >
                        <PopoverAnchor>
                          <FormControl>
                            <div className="relative flex items-center">
                              <Input
                                placeholder="e.g., Paris, France"
                                {...renderField}
                                onChange={(e) => {
                                  renderField.onChange(e);
                                  debouncedFetch(e.target.value, `dest-${index}`);
                                }}
                                onBlur={() => {
                                    setTimeout(() => setShowSuggestions(prev => ({...prev, [`dest-${index}`]: false})), 200)
                                }}
                                autoComplete="off"
                                className="h-12"
                              />
                               {isLoading[`dest-${index}`] && (
                                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin" />
                              )}
                              {fields.length > 1 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="ml-2"
                                  onClick={() => remove(index)}
                                >
                                  <XCircle className="h-5 w-5 text-destructive" />
                                </Button>
                              )}
                            </div>
                          </FormControl>
                        </PopoverAnchor>
                        <PopoverContent
                          className="w-[--radix-popover-trigger-width] p-1"
                          align="start"
                        >
                          {suggestions[`dest-${index}`]?.map((suggestion) => (
                            <div
                              key={suggestion}
                              className="flex items-center gap-2 p-2 rounded-md cursor-pointer hover:bg-muted"
                              onMouseDown={() => {
                                 form.setValue(`destinations.${index}.value`, suggestion);
                                 setShowSuggestions(prev => ({...prev, [`dest-${index}`]: false}));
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
              ))}
              <Button type="button" variant="outline" onClick={() => append({ value: '' })}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Destination
              </Button>
            </div>
            
          </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormField
                  control={form.control}
                  name="travelDates"
                  render={({ field }) => (
                    <FormItem>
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
                 <div className="flex gap-2 items-end">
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
                            <FormDescription>Select specific spots you want to visit in your first destination.</FormDescription>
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
                      <FormLabel>Select your interests (Optional)</FormLabel>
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
