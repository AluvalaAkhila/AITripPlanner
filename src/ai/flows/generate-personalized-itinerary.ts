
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
    .optional()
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

const BudgetBreakdownSchema = z.object({
    total: z.number().describe('The estimated total cost of the trip.'),
    transport: z.number().describe('Estimated cost for transportation (flights, trains, etc.).'),
    accommodation: z.number().describe('Estimated cost for accommodation.'),
    activities: z.number().describe('Estimated cost for activities and sightseeing.'),
    food: z.number().describe('Estimated cost for food and dining.'),
});

const GeneratePersonalizedItineraryOutputSchema = z.object({
  itinerary: z.array(ItineraryDaySchema).describe('A detailed, day-by-day personalized itinerary.'),
  accommodations: z.array(AccommodationSchema).describe('A list of accommodation suggestions.'),
  budgetBreakdown: BudgetBreakdownSchema.describe('An estimated breakdown of the trip costs.'),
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
Your primary goal is to be helpful, so you should make a best effort to understand the user's request, even if the starting point or destination have spelling mistakes. Infer the correct locations. For example, if the user types "Parris, Frnce", you should interpret this as "Paris, France".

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
- General Interests: {{#if interests}}{{{interests}}}{{else}}General Sightseeing{{/if}}
{{#if spots}}- Specific spots to visit: {{{spots}}}{{/if}}

Your tasks:
1.  **Create a detailed day-by-day itinerary.**
    - The first day must include travel from the starting point to the destination. Recommend the most sensible mode of transport (flight, train, etc.) based on distance and budget.
    - If the user has specified spots to visit, you MUST prioritize including them in the itinerary. Build the rest of the activities around these selected spots.
    - The activities for each day should be a single string with newlines for spacing.

2.  **Suggest 3-5 accommodation options** that fit the user's budget. For each, provide:
    - Name, Area, Distance from city center, Rating (1-5), a one-sentence review summary, a placeholder image URL from https://picsum.photos/seed/<seed>/400/300 (use a different random seed for each), and a 1-2 word image hint.

3.  **Provide a budget breakdown.**
    - Estimate the costs for the following categories: Transport, Accommodation, Activities, and Food.
    - The sum of these categories should be the 'total' field.
    - Ensure the 'total' estimated cost aligns with the user's overall budget.

Return a complete response with the itinerary, accommodation suggestions, and the budget breakdown.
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
