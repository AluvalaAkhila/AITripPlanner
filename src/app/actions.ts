
'use server';

import {
  generatePersonalizedItinerary,
} from '@/ai/flows/generate-personalized-itinerary';
import {
  locationAutocomplete,
  type LocationAutocompleteInput,
} from '@/ai/flows/location-autocomplete';
import {
  trainStationAutocomplete,
  type TrainStationAutocompleteInput,
} from '@/ai/flows/train-station-autocomplete';
import {
  airportAutocomplete,
  type AirportAutocompleteInput,
} from '@/ai/flows/airport-autocomplete';
import {
  discoverLocationByImage,
} from '@/ai/flows/discover-location-by-image';
import {
  formSchema,
  type FormSchema,
  type GeneratePersonalizedItineraryInput,
  type ItineraryData,
} from '@/app/types';
import { format } from 'date-fns';

export async function generateItineraryAction(
  data: unknown
): Promise<{ itinerary?: ItineraryData; formData?: FormSchema; error?: string }> {
  const validatedFields = formSchema.safeParse(data);

  if (!validatedFields.success) {
    const firstError = validatedFields.error.errors[0];
    return { error: `${firstError.path.join('.')}: ${firstError.message}` };
  }

  const { startingPoint, destination, travelDates, budget, currency, interests } = validatedFields.data;

  const aiInput: GeneratePersonalizedItineraryInput = {
    startingPoint,
    destination,
    travelDates: `${format(travelDates.from, 'MM/dd/yyyy')} - ${format(
      travelDates.to,
      'MM/dd/yyyy'
    )}`,
    budget,
    currency,
    interests: interests.join(', '),
  };

  try {
    const result = await generatePersonalizedItinerary(aiInput);
    return {
      itinerary: { 
        content: result.itinerary, 
        accommodations: result.accommodations,
        formData: validatedFields.data 
      },
      formData: validatedFields.data,
    };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to generate itinerary. Please try again later.' };
  }
}

export async function getLocationSuggestions(
  query: string
): Promise<{ suggestions?: string[]; error?: string }> {
  if (!query) {
    return { suggestions: [] };
  }
  try {
    const input: LocationAutocompleteInput = { query };
    const result = await locationAutocomplete(input);
    return { suggestions: result.suggestions };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to get location suggestions.' };
  }
}

export async function getTrainStationSuggestions(
  query: string
): Promise<{ suggestions?: string[]; error?: string }> {
  if (!query) {
    return { suggestions: [] };
  }
  try {
    const input: TrainStationAutocompleteInput = { query };
    const result = await trainStationAutocomplete(input);
    return { suggestions: result.suggestions };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to get train station suggestions.' };
  }
}

export async function getAirportSuggestions(
  query: string
): Promise<{ suggestions?: string[]; error?: string }> {
  if (!query) {
    return { suggestions: [] };
  }
  try {
    const input: AirportAutocompleteInput = { query };
    const result = await airportAutocomplete(input);
    return { suggestions: result.suggestions };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to get airport suggestions.' };
  }
}


export async function discoverLocationAction(
  imageDataUri: string
): Promise<{ description?: string; error?: string }> {
  if (!imageDataUri) {
    return { error: 'No image data provided.' };
  }
  try {
    const result = await discoverLocationByImage({ imageDataUri });
    return { description: result.description };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to identify location from image.' };
  }
}
