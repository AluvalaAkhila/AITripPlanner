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

const busSearchSchema = z.object({
  from: z.string().min(1, 'Origin is required.'),
  to: z.string().min(1, 'Destination is required.'),
  departureDate: z.date({ required_error: 'Departure date is required.' }),
  passengers: z.coerce.number().min(1, 'At least one passenger is required.'),
  busType: z.enum(['ac-sleeper', 'semi-sleeper', 'non-ac']),
});

type BusSearchSchema = z.infer<typeof busSearchSchema>;

export function BusSearchForm() {
  const form = useForm<BusSearchSchema>({
    resolver: zodResolver(busSearchSchema),
    defaultValues: {
      from: '',
      to: '',
      passengers: 1,
      busType: 'ac-sleeper',
    },
  });

  const [fromSuggestions, setFromSuggestions] = useState<string[]>([]);
  const [isFromLoading, setIsFromLoading] = useState(false);
  const [showFromSuggestions, setShowFromSuggestions] = useState(false);

  const [toSuggestions, setToSuggestions] = useState<string[]>([]);
  const [isToLoading, setIsToLoading] = useState(false);
  const [showToSuggestions, setShowToSuggestions] = useState(false);

  const fetchSuggestions = useCallback(
    async (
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
    },
    []
  );

  const [debouncedFetchFrom] = useDebounce(
    (query: string) => fetchSuggestions(query, setFromSuggestions, setIsFromLoading, setShowFromSuggestions),
    300
  );
  const [debouncedFetchTo] = useDebounce(
    (query: string) => fetchSuggestions(query, setToSuggestions, setIsToLoading, setShowToSuggestions),
    300
  );

  const onSubmit = (data: BusSearchSchema) => {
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
                    <Popover open={showFromSuggestions && fromSuggestions.length > 0} onOpenChange={setShowFromSuggestions}>
                      <PopoverAnchor>
                        <FormControl>
                          <div className="relative">
                            <Input
                              placeholder="e.g., Berlin"
                              {...field}
                              onChange={(e) => {
                                field.onChange(e);
                                debouncedFetchFrom(e.target.value);
                              }}
                              onBlur={() => setTimeout(() => setShowFromSuggestions(false), 200)}
                              autoComplete="off"
                              className="h-12"
                            />
                            {isFromLoading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin" />}
                          </div>
                        </FormControl>
                      </PopoverAnchor>
                      <PopoverContent className="w-[--radix-popover-trigger-width] p-1" align="start">
                        {fromSuggestions.map((suggestion, index) => (
                          <div key={index} className="flex items-center gap-2 p-2 rounded-md cursor-pointer hover:bg-muted" onClick={() => {
                            form.setValue('from', suggestion);
                            setFromSuggestions([]);
                            setShowFromSuggestions(false);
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
              <FormField
                control={form.control}
                name="to"
                render={({ field }) => (
                  <FormItem className="lg:col-span-5">
                    <FormLabel>To</FormLabel>
                    <Popover open={showToSuggestions && toSuggestions.length > 0} onOpenChange={setShowToSuggestions}>
                      <PopoverAnchor>
                        <FormControl>
                          <div className="relative">
                            <Input
                              placeholder="e.g., Prague"
                              {...field}
                              onChange={(e) => {
                                field.onChange(e);
                                debouncedFetchTo(e.target.value);
                              }}
                              onBlur={() => setTimeout(() => setShowToSuggestions(false), 200)}
                              autoComplete="off"
                              className="h-12"
                            />
                            {isToLoading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin" />}
                          </div>
                        </FormControl>
                      </PopoverAnchor>
                      <PopoverContent className="w-[--radix-popover-trigger-width] p-1" align="start">
                        {toSuggestions.map((suggestion, index) => (
                          <div key={index} className="flex items-center gap-2 p-2 rounded-md cursor-pointer hover:bg-muted" onClick={() => {
                            form.setValue('to', suggestion);
                            setToSuggestions([]);
                            setShowToSuggestions(false);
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
                name="departureDate"
                render={({ field }) => (
                  <FormItem className="lg:col-span-4">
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
                  <FormItem className="lg:col-span-4">
                    <FormLabel>Passengers</FormLabel>
                    <FormControl>
                      <Input type="number" min={1} {...field} className="h-12" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
              control={form.control}
              name="busType"
              render={({ field }) => (
                <FormItem className="lg:col-span-4">
                  <FormLabel>Bus Type</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="h-12">
                        <SelectValue placeholder="Select bus type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="ac-sleeper">AC Sleeper</SelectItem>
                      <SelectItem value="semi-sleeper">Semi Sleeper</SelectItem>
                      <SelectItem value="non-ac">Non-AC</SelectItem>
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
                  Search Buses
                </Button>
          </form>
        </Form>
    </div>
  );
}
