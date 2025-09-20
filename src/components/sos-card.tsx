
'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Loader2, MapPin, Phone, ShieldAlert, Siren, Ambulance } from 'lucide-react';
import { useDebounce } from 'use-debounce';
import { getEmergencyContacts, getLocationSuggestions } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { GetEmergencyContactsOutput } from '@/app/types';
import { Popover, PopoverAnchor, PopoverContent } from './ui/popover';

export function SosCard() {
  const [location, setLocation] = useState('');
  const [contacts, setContacts] = useState<GetEmergencyContactsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isSuggestionsLoading, setIsSuggestionsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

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

  const [debouncedFetch] = useDebounce(fetchSuggestions, 300);

  const handleSearch = async (searchLocation: string) => {
    if (!searchLocation) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please enter a location.',
      });
      return;
    }

    setIsLoading(true);
    setContacts(null);

    try {
      const response = await getEmergencyContacts(searchLocation);
      if (response.error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: response.error,
        });
      } else {
        setContacts(response.contacts || null);
      }
    } catch (e) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocation(value);
    debouncedFetch(value);
  };
  
  const handleSuggestionClick = (suggestion: string) => {
    setLocation(suggestion);
    setSuggestions([]);
    setShowSuggestions(false);
    handleSearch(suggestion);
  }

  return (
    <div className="w-full max-w-5xl animate-in fade-in-50 duration-500">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-8 w-8 text-destructive" />
            <div>
              <CardTitle className="text-2xl">Emergency SOS</CardTitle>
              <CardDescription>
                Find local emergency numbers for your location instantly.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4">
             <Popover open={showSuggestions && suggestions.length > 0} onOpenChange={setShowSuggestions}>
                <PopoverAnchor>
                    <div className="relative w-full">
                        <Input
                        placeholder="Enter your current city and country (e.g., Paris, France)"
                        value={location}
                        onChange={handleLocationChange}
                        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                        className="h-12 flex-grow"
                        />
                         {isSuggestionsLoading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin" />}
                    </div>
                </PopoverAnchor>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-1" align="start">
                    {suggestions.map((suggestion, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 rounded-md cursor-pointer hover:bg-muted" onClick={() => handleSuggestionClick(suggestion)}>
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{suggestion}</span>
                    </div>
                    ))}
                </PopoverContent>
            </Popover>
            <Button
              onClick={() => handleSearch(location)}
              disabled={isLoading}
              className="h-12 text-base"
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Phone className="mr-2 h-4 w-4" />
              )}
              Find Numbers
            </Button>
          </div>

          {isLoading && !contacts && (
            <div className="text-center text-muted-foreground">
              <p>Searching for emergency contacts...</p>
            </div>
          )}

          {contacts && (
            <Card className="bg-muted/50">
              <CardHeader>
                <CardTitle>Emergency Contacts for {location}</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <Card>
                    <CardHeader className="items-center">
                        <Siren className="h-8 w-8 text-blue-500" />
                        <CardTitle>Police</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{contacts.police}</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="items-center">
                        <Ambulance className="h-8 w-8 text-red-500" />
                        <CardTitle>Ambulance</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{contacts.ambulance}</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="items-center">
                        <Siren className="h-8 w-8 text-orange-500" />
                         <CardTitle>Fire</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{contacts.fire}</p>
                    </CardContent>
                </Card>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
