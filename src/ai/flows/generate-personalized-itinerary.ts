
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

const GeneratePersonalizedItineraryInputSchema = z.object({
  startingPoint: z.string().describe('The starting location for the trip.'),
  destination: z.string().describe('The desired travel destination.'),
  travelDates: z
    .string()
    .describe('The travel dates (e.g., MM/DD/YYYY-MM/DD/YYYY).'),
  budget: z.number().describe('The budget for the trip.'),
  currency: z.string().describe('The currency for the budget (e.g., USD, EUR).'),
  interests: z
    .string()
    .describe(
      'A comma-separated list of general interests (e.g., history, art, nature, food).'
    ),
    spots: z.string().optional().describe('A comma-separated list of specific spots or landmarks the user wants to visit.'),
    feedback: z.string().optional().describe('User feedback on a previously generated itinerary to guide regeneration.'),
    language: z.string().optional().describe('The language to generate the itinerary in (e.g., "en", "es", "fr").'),
});

const AccommodationSchema = z.object({
  name: z.string().describe('The name of the hotel or resort.'),
  area: z.string().describe('The area or neighborhood where the accommodation is located.'),
  distance: z.string().describe('The distance from the city center (e.g., "2 km").'),
  rating: z.number().describe('The hotel rating on a scale of 1 to 5.'),
  review: z.string().describe('A brief, one-sentence summary of guest reviews.'),
  imageUrl: z.string().url().describe('A placeholder image URL for the hotel from a service like picsum.photos.'),
  imageHint: z.string().describe('One or two keywords for a relevant image search, like "luxury hotel lobby" or "beach resort pool".'),
});

const ItineraryDaySchema = z.object({
  day: z.number().describe("The day number of the itinerary (e.g., 1)."),
  title: z.string().describe("A creative and descriptive title for the day's activities."),
  activities: z.string().describe("A detailed breakdown of the activities planned for the day, written as a single paragraph with newlines for spacing between activities."),
});

const GeneratePersonalizedItineraryOutputSchema = z.object({
  itinerary: z.array(ItineraryDaySchema).describe('A detailed, day-by-day personalized itinerary.'),
  accommodations: z.array(AccommodationSchema).describe('A list of accommodation suggestions.'),
});


export async function generatePersonalizedItinerary(
  input: GeneratePersonalizedItineraryInput
): Promise<GeneratePersonalizedItineraryOutput> {
  return generatePersonalizedItineraryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePersonalizedItineraryPrompt',
  input: {schema: GeneratePersonalizedItineraryInputSchema},
  output: {schema: GeneratePersonalizedItineraryOutputSchema},
  prompt: `You are an expert travel planner. Generate a personalized itinerary for a user.
{{#if language}}
You MUST generate the entire response in the user's specified language: {{{language}}}. This includes all itinerary details, accommodation suggestions, and any other text.
{{/if}}

{{#if feedback}}
The user has provided the following feedback on the previous itinerary. You MUST revise the plan based on these suggestions.
Feedback: {{{feedback}}}
{{/if}}

User's trip details:
- Starting Point: {{{startingPoint}}}
- Destination: {{{destination}}}
- Travel Dates: {{{travelDates}}}
- Budget: {{{budget}}} {{{currency}}}
- General Interests: {{{interests}}}
{{#if spots}}- Specific spots to visit: {{{spots}}}{{/if}}

Your task:
1. Create a detailed day-by-day itinerary.
2. The first day should include travel from the starting point to the destination. Recommend the most sensible mode of transport (flight, train, etc.) based on distance and budget, and factor its cost into the day's plan.
3. If the user has specified spots to visit, you MUST prioritize including them in the itinerary. Build the rest of the activities around these selected spots, considering their locations and typical visit durations.
4. The activities for each day should be a single string with newlines for spacing.
5. Suggest 3-5 accommodation options (hotels or resorts) that fit the user's budget. For each accommodation, provide:
    - Name
    - Area/neighborhood
    - Distance from city center
    - Rating (1-5)
    - A short, one-sentence review summary
    - A placeholder image URL from https://picsum.photos/seed/<seed>/400/300 (use a different random seed for each hotel)
    - A 1-2 word hint for a real image search.

Ensure the total estimated cost of the trip, including travel from the starting point, activities, and accommodations, aligns with the user's budget.

Itinerary:`,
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
