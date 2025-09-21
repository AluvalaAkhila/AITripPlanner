// src/ai/flows/generate-personalized-itinerary.ts
'use server';

/**
 * @fileOverview Generates a personalized travel itinerary based on user inputs.
 *
 * - generatePersonalizedItinerary - A function that generates a personalized itinerary.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import {
  GeneratePersonalizedItineraryInputSchema,
  GeneratePersonalizedItineraryOutputSchema,
  type GeneratePersonalizedItineraryInput,
  type GeneratePersonalizedItineraryOutput,
} from '@/app/types';
import { getWeatherForecast } from '@/ai/tools/weather';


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

You MUST populate the 'destinationLocation' field in the output with the latitude and longitude of the primary 'destination'.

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
