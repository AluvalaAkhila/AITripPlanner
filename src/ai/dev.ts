import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-itinerary-options.ts';
import '@/ai/flows/generate-personalized-itinerary.ts';
import '@/ai/flows/location-autocomplete.ts';
import '@/ai/flows/train-station-autocomplete.ts';
import '@/ai/flows/airport-autocomplete.ts';
import '@/ai/flows/discover-location-by-image.ts';
import '@/ai/flows/get-famous-spots.ts';
import '@/ai/flows/get-emergency-contacts.ts';
import '@/ai/flows/find-best-flight.ts';
import '@/ai/flows/find-best-hotel.ts';
import '@/ai/flows/image-to-text.ts';
import '@/ai/flows/generate-video-from-image.ts';
import '@/ai/flows/text-to-speech.ts';
import '@/ai/flows/text-to-image.ts';
import '@/ai/flows/suggest-video-prompt.ts';
import '@/ai/tools/weather.ts';
