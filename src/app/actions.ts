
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
    getFamousSpots as getFamousSpotsFlow,
} from '@/ai/flows/get-famous-spots';
import {
    getEmergencyContacts as getEmergencyContactsFlow,
} from '@/ai/flows/get-emergency-contacts';
import {
  findBestFlight as findBestFlightFlow,
} from '@/ai/flows/find-best-flight';
import {
  findBestHotel as findBestHotelFlow,
} from '@/ai/flows/find-best-hotel';
import { imageToText as imageToTextFlow } from '@/ai/flows/image-to-text';
import { generateVideoFromImage as generateVideoFromImageFlow } from '@/ai/flows/generate-video-from-image';
import { textToSpeech as textToSpeechFlow } from '@/ai/flows/text-to-speech';
import { textToImage as textToImageFlow } from '@/ai/flows/text-to-image';
import { suggestVideoPrompt as suggestVideoPromptFlow } from '@/ai/flows/suggest-video-prompt';
import {
  formSchema,
  type FormSchema,
  type GeneratePersonalizedItineraryInput,
  type ItineraryData,
  type GetFamousSpotsInput,
  type GetEmergencyContactsInput,
  type GetEmergencyContactsOutput,
  type FindBestFlightInput,
  type FindBestFlightOutput,
  type FindBestHotelInput,
  type FindBestHotelOutput,
  type ImageToTextInput,
  type ImageToTextOutput,
  type GenerateVideoFromImageInput,
  type GenerateVideoFromImageOutput,
  type TextToSpeechInput,
  type TextToSpeechOutput,
  type TextToImageInput,
  type TextToImageOutput,
  type SuggestVideoPromptInput,
  type SuggestVideoPromptOutput,
} from '@/app/types';
import { format } from 'date-fns';
import type { Locale } from '@/get-dictionary';


export async function generateItineraryAction(
  data: unknown,
  lang: Locale
): Promise<{ itinerary?: ItineraryData; formData?: FormSchema; error?: string }> {
  const validatedFields = formSchema.safeParse(data);

  if (!validatedFields.success) {
    const firstError = validatedFields.error.errors[0];
    return { error: `${firstError.path.join('.')} : ${firstError.message}` };
  }

  const { startingPoint, destinations, travelDates, budget, currency, interests, spots, feedback, travelers } = validatedFields.data;

  const destinationNames = destinations.map(d => d.value).join(', ');

  const aiInput: GeneratePersonalizedItineraryInput = {
    startingPoint,
    // The main destination for overview purposes will be the first one.
    // The prompt will receive all destinations.
    destination: destinations[0].value, 
    destinations: destinations.map(d => d.value),
    travelDates: `${format(travelDates.from, 'MM/dd/yyyy')} - ${format(
      travelDates.to,
      'MM/dd/yyyy'
    )}`,
    budget,
    currency,
    interests: interests?.join(', ') || 'General Sightseeing',
    spots: spots?.join(', '),
    feedback,
    language: lang,
  };

  try {
    const result = await generatePersonalizedItinerary(aiInput);
    const itineraryData: ItineraryData = {
      content: result.itinerary,
      accommodations: result.accommodations,
      budgetBreakdown: result.budgetBreakdown,
      weather: result.weather,
      destinationLocation: result.destinationLocation,
      formData: { ...validatedFields.data, travelers, destination: destinationNames }, 
    };
    return {
      itinerary: itineraryData,
      formData: { ...validatedFields.data, destination: destinationNames },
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

export async function getFamousSpots(
    destination: string
): Promise<{ spots?: string[]; error?: string}> {
    if(!destination) {
        return { spots: [] };
    }
    try {
        const input: GetFamousSpotsInput = { destination };
        const result = await getFamousSpotsFlow(input);
        return { spots: result.spots };
    } catch (error) {
        console.error(error);
        return { error: 'Failed to get famous spots.' };
    }
}

export async function getEmergencyContacts(
  location: string
): Promise<{ contacts?: GetEmergencyContactsOutput; error?: string }> {
  if (!location) {
    return { error: 'Location is required.' };
  }
  try {
    const input: GetEmergencyContactsInput = { location };
    const result = await getEmergencyContactsFlow(input);
    return { contacts: result };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to get emergency contacts.' };
  }
}

export async function findBestFlightAction(
  input: FindBestFlightInput
): Promise<{ flight?: FindBestFlightOutput; error?: string }> {
  try {
    const result = await findBestFlightFlow(input);
    return { flight: result };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to find a flight. Please try again later.' };
  }
}

export async function findBestHotelAction(
  input: FindBestHotelInput
): Promise<{ hotel?: FindBestHotelOutput; error?: string }> {
  try {
    const result = await findBestHotelFlow(input);
    return { hotel: result };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to find a hotel. Please try again later.' };
  }
}

export async function imageToTextAction(
  input: ImageToTextInput
): Promise<{ result?: ImageToTextOutput; error?: string }> {
  if (!input.imageDataUri) {
    return { error: 'No image data provided.' };
  }
  try {
    const result = await imageToTextFlow(input);
    return { result };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to extract text from image.' };
  }
}

export async function generateVideoAction(
  input: GenerateVideoFromImageInput
): Promise<{ result?: GenerateVideoFromImageOutput; error?: string }> {
  if (!input.imageDataUris || input.imageDataUris.length === 0) {
    return { error: 'No image data provided.' };
  }
  try {
    const result = await generateVideoFromImageFlow(input);
    return { result };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to generate video.' };
  }
}

export async function textToSpeechAction(
  input: TextToSpeechInput
): Promise<{ result?: TextToSpeechOutput; error?: string }> {
  if (!input.text) {
    return { error: 'No text provided.' };
  }
  try {
    const result = await textToSpeechFlow(input);
    return { result };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to generate audio.' };
  }
}

export async function textToImageAction(
  input: TextToImageInput
): Promise<{ result?: TextToImageOutput; error?: string }> {
  if (!input.prompt) {
    return { error: 'No prompt provided.' };
  }
  try {
    const result = await textToImageFlow(input);
    return { result };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to generate image.' };
  }
}

export async function suggestVideoPromptAction(
  input: SuggestVideoPromptInput
): Promise<{ result?: SuggestVideoPromptOutput; error?: string }> {
  if (!input.imageDataUris || input.imageDataUris.length === 0) {
    return { error: 'No images provided to suggest a prompt.' };
  }
  try {
    const result = await suggestVideoPromptFlow(input);
    return { result };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to suggest a prompt.' };
  }
}
