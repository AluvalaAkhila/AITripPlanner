'use server';

/**
 * @fileOverview A flow to find the best hotel for a given itinerary.
 *
 * - findBestHotel - A function that returns the best hotel option.
 */

import { ai } from '@/ai/genkit';
import {
  FindBestHotelInputSchema,
  FindBestHotelOutputSchema,
  type FindBestHotelInput,
  type FindBestHotelOutput,
} from '@/app/types';


export async function findBestHotel(
  input: FindBestHotelInput
): Promise<FindBestHotelOutput> {
  return findBestHotelFlow(input);
}

const prompt = ai.definePrompt({
  name: 'findBestHotelPrompt',
  input: { schema: FindBestHotelInputSchema },
  output: { schema: FindBestHotelOutputSchema },
  prompt: `You are a hotel search engine. Find the single best hotel that fits the user's criteria.
Invent a realistic hotel name, rating, price per night, and a few amenities. The price should be within the user's budget. The booking URL should be a placeholder.

Destination: {{{destination}}}
Check-in: {{{checkInDate}}}
Check-out: {{{checkOutDate}}}
Budget: {{{budget}}} {{{currency}}} per night
`,
});

const findBestHotelFlow = ai.defineFlow(
  {
    name: 'findBestHotelFlow',
    inputSchema: FindBestHotelInputSchema,
    outputSchema: FindBestHotelOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
