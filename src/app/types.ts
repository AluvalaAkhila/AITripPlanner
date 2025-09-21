
import { z } from 'zod';

export const formSchema = z.object({
  startingPoint: z.string().min(1, 'Starting point is required.'),
  destinations: z.array(z.object({ value: z.string().min(1, 'Destination is required.') })).min(1, 'At least one destination is required.'),
  destination: z.string().optional(), // for ItineraryData compatibility
  travelDates: z.object(
    {
      from: z.date({ required_error: 'Start date is required.' }),
      to: z.date({ required_error: 'End date is required.' }),
    },
    { required_error: 'Travel dates are required.' }
  ),
  budget: z.coerce.number().min(1, 'Budget must be greater than 0.'),
  currency: z.string().default('USD'),
  travelers: z.coerce.number().min(1, 'At least one traveler is required.'),
  interests: z.array(z.string()).optional(),
  spots: z.array(z.string()).optional(),
  feedback: z.string().optional(),
});

export type FormSchema = z.infer<typeof formSchema>;

const LocationSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
});
export type Location = z.infer<typeof LocationSchema>;

const AccommodationSchema = z.object({
  name: z.string(),
  address: z.string(),
  area: z.string(),
  distance: z.string(),
  rating: z.number(),
  review: z.string(),
  imageUrl: z.string().url(),
  imageHint: z.string(),
  location: LocationSchema,
});

const ActivitySchema = z.object({
  description: z.string(),
  location: LocationSchema.optional(),
});

const ItineraryDaySchema = z.object({
  day: z.number(),
  title: z.string(),
  activities: z.array(ActivitySchema),
});


const BudgetBreakdownSchema = z.object({
  total: z.number(),
  transport: z.number(),
  accommodation: z.number(),
  activities: z.number(),
  food: z.number(),
});

const WeatherInfoSchema = z.object({
  averageTempC: z.number(),
  averageTempF: z.number(),
  condition: z.string(),
});

export type ItineraryDay = z.infer<typeof ItineraryDaySchema>;
export type Accommodation = z.infer<typeof AccommodationSchema>;
export type BudgetBreakdown = z.infer<typeof BudgetBreakdownSchema>;
export type WeatherInfo = z.infer<typeof WeatherInfoSchema>;


export type ItineraryData = {
  content: ItineraryDay[];
  accommodations: Accommodation[];
  budgetBreakdown: BudgetBreakdown;
  weather?: WeatherInfo;
  destinationLocation?: Location;
  formData: FormSchema;
};

export const GeneratePersonalizedItineraryInputSchema = z.object({
  startingPoint: z.string().describe('The starting location for the trip.'),
  destination: z.string().describe('The main, primary travel destination for weather and overview purposes.'),
  destinations: z.array(z.string()).describe('An array of all the destinations the user wants to visit in their trip.'),
  travelDates: z.string().describe('The travel dates (e.g., MM/DD/YYYY-MM/DD/YYYY).'),
  budget: z.number().describe('The budget for the trip.'),
  currency: z.string().describe('The currency for the budget (e.g., USD, EUR).'),
  interests: z
    .string()
    .optional()
    .describe(
      'A comma-separated list of interests (e.g., history, art, nature, food).'
    ),
    spots: z.string().optional().describe('A comma-separated list of specific spots or landmarks the user wants to visit.'),
    feedback: z.string().optional().describe('User feedback on a previously generated itinerary to guide regeneration.'),
    language: z.string().optional().describe('The language to generate the itinerary in (e.g., "en", "es", "fr").'),
});

export type GeneratePersonalizedItineraryInput = z.infer<
  typeof GeneratePersonalizedItineraryInputSchema
>;

export const GeneratePersonalizedItineraryOutputSchema = z.object({
  itinerary: z.array(ItineraryDaySchema).describe('A detailed, day-by-day personalized itinerary.'),
  accommodations: z.array(AccommodationSchema).describe('A list of accommodation suggestions.'),
  budgetBreakdown: BudgetBreakdownSchema.describe('An estimated breakdown of the trip costs.'),
  weather: WeatherInfoSchema.optional().describe('The weather forecast for the travel dates and destination.'),
  destinationLocation: LocationSchema.optional().describe('The coordinates of the main destination.'),
});

export type GeneratePersonalizedItineraryOutput = z.infer<
  typeof GeneratePersonalizedItineraryOutputSchema
>;

const SummarizeItineraryOptionsInputSchema = z.object({
  itineraryOptions: z.array(
    z.string().describe('A possible itinerary option.')
  ).describe('An array of itinerary options to summarize.'),
});
export type SummarizeItineraryOptionsInput = z.infer<typeof SummarizeItineraryOptionsInputSchema>;

const SummarizeItineraryOptionsOutputSchema = z.object({
  summaries: z.array(
    z.object({
      itinerary: z.string().describe('The itinerary that is being summarized.'),
      pros: z.string().describe('The pros of this itinerary.'),
      cons: z.string().describe('The cons of this itinerary.'),
    })
  ).describe('An array of summaries, one for each itinerary option.'),
});
export type SummarizeItineraryOptionsOutput = z.infer<typeof SummarizeItineraryOptionsOutputSchema>;

export const GetFamousSpotsInputSchema = z.object({
  destination: z.string().describe('The city and country for which to find famous spots.'),
});
export type GetFamousSpotsInput = z.infer<typeof GetFamousSpotsInputSchema>;

export const GetFamousSpotsOutputSchema = z.object({
  spots: z.array(z.string()).describe('A list of up to 10 famous landmarks or attractions in the given destination.'),
});
export type GetFamousSpotsOutput = z.infer<typeof GetFamousSpotsOutputSchema>;


export const GetEmergencyContactsInputSchema = z.object({
  location: z
    .string()
    .describe('The city and country for which to find emergency contacts.'),
});
export type GetEmergencyContactsInput = z.infer<
  typeof GetEmergencyContactsInputSchema
>;

export const GetEmergencyContactsOutputSchema = z.object({
  police: z.string().describe('The emergency number for the police.'),
  ambulance: z.string().describe('The emergency number for medical services.'),
  fire: z.string().describe('The emergency number for the fire department.'),
});
export type GetEmergencyContactsOutput = z.infer<
  typeof GetEmergencyContactsOutputSchema
>;

export const FindBestFlightInputSchema = z.object({
  origin: z.string().describe('The origin city or airport.'),
  destination: z.string().describe('The destination city or airport.'),
  date: z.string().describe('The date of travel in MM/DD/YYYY format.'),
});
export type FindBestFlightInput = z.infer<typeof FindBestFlightInputSchema>;

export const FindBestFlightOutputSchema = z.object({
  flightNumber: z.string().describe('The flight number (e.g., "UA287").'),
  airline: z.string().describe('The name of the airline.'),
  departureTime: z.string().describe('The departure time (e.g., "08:30 AM").'),
  arrivalTime: z.string().describe('The arrival time (e.g., "11:45 AM").'),
  price: z.number().describe('The price of the flight in the specified currency.'),
  bookingUrl: z.string().url().describe('A dummy booking URL.'),
});
export type FindBestFlightOutput = z.infer<typeof FindBestFlightOutputSchema>;


export const FindBestHotelInputSchema = z.object({
  destination: z.string().describe('The destination city.'),
  checkInDate: z.string().describe('The check-in date in MM/DD/YYYY format.'),
  checkOutDate: z.string().describe('The check-out date in MM/DD/YYYY format.'),
  budget: z.number().describe('The approximate budget for the hotel per night.'),
  currency: z.string().describe('The currency for the budget.'),
});
export type FindBestHotelInput = z.infer<typeof FindBestHotelInputSchema>;

export const FindBestHotelOutputSchema = z.object({
    name: z.string().describe('The name of the hotel.'),
    rating: z.number().describe('The hotel rating on a scale of 1 to 5.'),
    pricePerNight: z.number().describe('The price per night.'),
    amenities: z.array(z.string()).describe('A list of 2-3 key amenities (e.g., "Free Wi-Fi", "Pool").'),
    bookingUrl: z.string().url().describe('A dummy booking URL.'),
});
export type FindBestHotelOutput = z.infer<typeof FindBestHotelOutputSchema>;

export const ImageToTextInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A photo containing text, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  targetLanguage: z.string().optional().describe('An optional language code (e.g., "en", "es") to translate the extracted text into. If not provided, no translation is performed.'),
});
export type ImageToTextInput = z.infer<typeof ImageToTextInputSchema>;

export const ImageToTextOutputSchema = z.object({
  text: z.string().describe('The text extracted from the image.'),
  translatedText: z.string().optional().describe('The translated text, if a target language was provided.'),
});
export type ImageToTextOutput = z.infer<typeof ImageToTextOutputSchema>;


export const GenerateVideoFromImageInputSchema = z.object({
  prompt: z.string().describe('The text prompt to guide video generation.'),
  imageDataUris: z
    .array(z.string())
    .describe(
      "The source images for the video, as data URIs that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateVideoFromImageInput = z.infer<typeof GenerateVideoFromImageInputSchema>;

export const GenerateVideoFromImageOutputSchema = z.object({
  videoUrl: z.string().url().describe('A data URI of the generated MP4 video.'),
});
export type GenerateVideoFromImageOutput = z.infer<typeof GenerateVideoFromImageOutputSchema>;


export const TextToSpeechInputSchema = z.object({
  text: z.string().describe('The text to be converted to speech.'),
});
export type TextToSpeechInput = z.infer<typeof TextToSpeechInputSchema>;

export const TextToSpeechOutputSchema = z.object({
  audioUrl: z.string().url().describe('A data URI of the generated WAV audio.'),
});
export type TextToSpeechOutput = z.infer<typeof TextToSpeechOutputSchema>;

export const TextToImageInputSchema = z.object({
  prompt: z.string().describe('A text description of the image to generate.'),
});
export type TextToImageInput = z.infer<typeof TextToImageInputSchema>;

export const TextToImageOutputSchema = z.object({
  imageUrl: z.string().url().describe('A data URI of the generated image.'),
});
export type TextToImageOutput = z.infer<typeof TextToImageOutputSchema>;

export const SuggestVideoPromptInputSchema = z.object({
  imageDataUris: z.array(z.string()).describe('An array of image data URIs to analyze for a prompt suggestion.'),
});
export type SuggestVideoPromptInput = z.infer<typeof SuggestVideoPromptInputSchema>;

export const SuggestVideoPromptOutputSchema = z.object({
  suggestion: z.string().describe('A creative prompt suggestion for video generation.'),
});
export type SuggestVideoPromptOutput = z.infer<typeof SuggestVideoPromptOutputSchema>;
