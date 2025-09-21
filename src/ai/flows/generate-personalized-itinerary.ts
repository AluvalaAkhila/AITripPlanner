
// src/ai/flows/generate-personalized-itinerary.ts
'use server';

/**
 * @fileOverview Generates a personalized travel itinerary based on user inputs.
 *
 * - generatePersonalizedItinerary - A function that generates a personalized itinerary.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import type { GeneratePersonalizedItineraryInput, GeneratePersonalizedItineraryOutput } from '@/app/types';
import { getWeatherForecast } from '@/ai/tools/weather';


const GeneratePersonalizedItineraryInputSchema = z.object({
  startingPoint: z.string().describe('The starting location for the trip.'),
  destination: z.string().describe('The primary destination, used for weather lookup and map centering.'),
  destinations: z.array(z.string()).describe('An array of all the destinations the user wants to visit in their trip. This is the main list of places to include in the itinerary.'),
  travelDates: z
    .string()
    .describe('The travel dates (e.g., MM/DD/YYYY-MM/DD/YYYY).'),
  budget: z.number().describe('The budget for the trip.'),
  currency: z.string().describe('The currency for the budget (e.g., USD, EUR).'),
  interests: z
    .string()
    .optional()
    .describe(
      'A comma-separated list of general interests (e.g., history, art, nature, food).'
    ),
    spots: z.string().optional().describe('A comma-separated list of specific spots or landmarks the user wants to visit.'),
    feedback: z.string().optional().describe('User feedback on a previously generated itinerary to guide regeneration.'),
    language: z.string().optional().describe('The language to generate the itinerary in (e.g., "en", "es", "fr").'),
});

const LocationSchema = z.object({
  latitude: z.number().describe('The latitude of the location.'),
  longitude: z.number().describe('The longitude of the location.'),
});

const AccommodationSchema = z.object({
  name: z.string().describe('The name of the hotel or resort.'),
  address: z.string().describe('The full street address of the accommodation.'),
  area: z.string().describe('The area or neighborhood where the accommodation is located.'),
  distance: z.string().describe('The distance from the city center (e.g., "2 km").'),
  rating: z.number().describe('The hotel rating on a scale of 1 to 5.'),
  review: z.string().describe('A brief, one-sentence summary of guest reviews.'),
  imageUrl: z.string().url().describe('A placeholder image URL for the hotel from a service like picsum.photos.'),
  imageHint: z.string().describe('One or two keywords for a relevant image search, like "luxury hotel lobby" or "beach resort pool".'),
  location: LocationSchema.describe('The geographical coordinates of the hotel.'),
});

const ActivitySchema = z.object({
  description: z.string().describe("A single activity for the day, e.g., 'Visit the Louvre Museum' or 'Eiffel Tower visit'."),
  location: LocationSchema.optional().describe("The coordinates of the activity's location, if applicable."),
});

const ItineraryDaySchema = z.object({
  day: z.number().describe("The day number of the itinerary (e.g., 1)."),
  title: z.string().describe("A creative and descriptive title for the day's activities."),
  activities: z.array(ActivitySchema).describe("A list of activities planned for the day."),
});


const BudgetBreakdownSchema = z.object({
    total: z.number().describe('The estimated total cost of the trip.'),
    transport: z.number().describe('Estimated cost for transportation (flights, trains, etc.).'),
    accommodation: z.number().describe('Estimated cost for accommodation.'),
    activities: z.number().describe('Estimated cost for activities and sightseeing.'),
    food: z.number().describe('Estimated cost for food and dining.'),
});

const WeatherInfoSchema = z.object({
  averageTempC: z.number().describe('The average temperature in Celsius.'),
  averageTempF: z.number().describe('The average temperature in Fahrenheit.'),
  condition: z.string().describe('A brief description of the expected weather condition (e.g., "Sunny", "Partly Cloudy").'),
});

const GeneratePersonalizedItineraryOutputSchema = z.object({
  itinerary: z.array(ItineraryDaySchema).describe('A detailed, day-by-day personalized itinerary.'),
  accommodations: z.array(AccommodationSchema).describe('A list of accommodation suggestions.'),
  budgetBreakdown: BudgetBreakdownSchema.describe('An estimated breakdown of the trip costs.'),
  weather: WeatherInfoSchema.optional().describe('The weather forecast for the travel dates and destination.'),
  destinationLocation: LocationSchema.describe('The coordinates of the main destination.'),
});


export async function generatePersonalizedItinerary(
  input: GeneratePersonalizedItineraryInput
): Promise<GeneratePersonalizedItineraryOutput> {
  return generatePersonalizedItineraryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePersonalizedItineraryPrompt',
  tools: [getWeatherForecast],
  input: {schema: GeneratePersonalizedItineraryInputSchema},
  output: {schema: GeneratePersonalizedItineraryOutputSchema},
  prompt: `You are an expert travel planner specializing in multi-city trips. Generate a personalized itinerary for a user.
Your primary goal is to be helpful, so you should make a best effort to understand the user's request, even if the starting point or destination have spelling mistakes. Infer the correct locations. For example, if the user types "Parris, Frnce", you should interpret this as "Paris, France".

First, determine the weather for the user's primary destination ({{{destination}}}) during their travel dates using the getWeatherForecast tool. You MUST use this tool.

Then, generate the itinerary and other details. The itinerary MUST incorporate all the cities listed in the 'destinations' array.

{{#if language}}
You MUST generate all text content (titles, descriptions, reviews) in the user's specified language: {{{language}}}.
{{/if}}

{{#if feedback}}
The user has provided the following feedback on the previous itinerary. You MUST revise the plan based on these suggestions.
Feedback: {{{feedback}}}
{{/if}}

User's trip details:
- Starting Point: {{{startingPoint}}}
- Destinations: {{#each destinations}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
- Travel Dates: {{{travelDates}}}
- Budget: {{{budget}}} {{{currency}}}
- General Interests: {{#if interests}}{{{interests}}}{{else}}General Sightseeing{{/if}}
{{#if spots}}- Specific spots to visit: {{{spots}}}{{/if}}

Your tasks:
1.  **Get Main Destination Coordinates & Weather**:
    - The 'destination' field ({{{destination}}}) is the primary destination. Determine its central latitude and longitude. You MUST provide this in the 'destinationLocation' output field.
    - Call the getWeatherForecast tool with this primary destination and travel dates to get the weather forecast.

2.  **Create a detailed day-by-day itinerary covering all destinations.**
    - Create a logical route between the cities listed in the 'destinations' array.
    - The first day must include travel from the starting point to the first destination.
    - Include travel days between cities in the itinerary. Recommend the most sensible mode of transport (flight, train, etc.) based on distance and budget.
    - Each activity should be an object with a description and optional coordinates. You MUST provide coordinates for landmarks, museums, parks, etc.
    - If the user has specified spots to visit, you MUST prioritize including them in the itinerary. Build the rest of the activities around these selected spots and find their coordinates.

3.  **Suggest 3-5 accommodation options** that fit the user's budget, primarily for the main destination but you can include options for other cities if it makes sense. For each, you MUST provide:
    - Name, Full street address, Area, Distance from city center, Rating (1-5), a one-sentence review summary.
    - A placeholder image URL from https://picsum.photos/seed/<seed>/400/300 (use a different random seed for each).
    - A 1-2 word image hint.
    - The latitude and longitude coordinates for each hotel.

4.  **Provide a budget breakdown.**
    - Estimate the costs for the following categories: Transport, Accommodation, Activities, and Food. This should cover the entire multi-city trip.
    - The sum of these categories should be the 'total' field.
    - Ensure the 'total' estimated cost aligns with the user's overall budget.

Return a complete response with the itinerary, accommodation suggestions, budget breakdown, weather, and destination coordinates.
`,
});

const generatePersonalizedItineraryFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedItineraryFlow',
    inputSchema: GeneratePersonalizedItineraryInputSchema,
    outputSchema: GeneratePersonalizedItineraryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
