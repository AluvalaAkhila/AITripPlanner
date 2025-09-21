'use server';

/**
 * @fileOverview A flow to find the best flight for a given itinerary.
 *
 * - findBestFlight - A function that returns the best flight option.
 */

import { ai } from '@/ai/genkit';
import {
  FindBestFlightInputSchema,
  FindBestFlightOutputSchema,
  type FindBestFlightInput,
  type FindBestFlightOutput,
} from '@/app/types';

export async function findBestFlight(
  input: FindBestFlightInput
): Promise<FindBestFlightOutput> {
  return findBestFlightFlow(input);
}

const prompt = ai.definePrompt({
  name: 'findBestFlightPrompt',
  input: { schema: FindBestFlightInputSchema },
  output: { schema: FindBestFlightOutputSchema },
  prompt: `You are a flight search engine. Find the single best flight option for the given route and date.
Invent a realistic flight number, airline, departure/arrival times, and a price. The booking URL should be a placeholder.

Origin: {{{origin}}}
Destination: {{{destination}}}
Date: {{{date}}}
`,
});

const findBestFlightFlow = ai.defineFlow(
  {
    name: 'findBestFlightFlow',
    inputSchema: FindBestFlightInputSchema,
    outputSchema: FindBestFlightOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
