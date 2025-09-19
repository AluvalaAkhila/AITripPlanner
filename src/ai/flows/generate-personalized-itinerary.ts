// src/ai/flows/generate-personalized-itinerary.ts
'use server';

/**
 * @fileOverview Generates a personalized travel itinerary based on user inputs.
 *
 * - generatePersonalizedItinerary - A function that generates a personalized itinerary.
 * - GeneratePersonalizedItineraryInput - The input type for the generatePersonalizedItinerary function.
 * - GeneratePersonalizedItineraryOutput - The return type for the generatePersonalizedItinerary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { GeneratePersonalizedItineraryInput, GeneratePersonalizedItineraryOutput } from '@/app/actions';

const GeneratePersonalizedItineraryInputSchema = z.object({
  destination: z.string().describe('The desired travel destination.'),
  travelDates: z
    .string()
    .describe('The travel dates (e.g., MM/DD/YYYY-MM/DD/YYYY).'),
  budget: z.number().describe('The budget for the trip in USD.'),
  interests: z
    .string()
    .describe(
      'A comma-separated list of interests (e.g., history, art, nature, food).'
    ),
});

const GeneratePersonalizedItineraryOutputSchema = z.object({
  itinerary: z.string().describe('A detailed personalized itinerary.'),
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
  prompt: `You are an expert travel planner. Generate a personalized itinerary for a user based on their destination, travel dates, budget, and interests.  The budget is {{{budget}}} USD. The destination is {{{destination}}}. The travel dates are {{{travelDates}}}. The user's interests are {{{interests}}}.  Provide a detailed itinerary with suggested activities and estimated costs for each activity.  The itinerary should be easy to read and follow.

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
