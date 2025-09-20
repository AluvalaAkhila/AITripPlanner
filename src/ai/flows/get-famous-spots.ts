'use server';

/**
 * @fileOverview Provides a list of famous spots for a given location.
 *
 * - getFamousSpots - A function that returns famous spots based on a location.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import {
  GetFamousSpotsInputSchema,
  GetFamousSpotsOutputSchema,
  type GetFamousSpotsInput,
  type GetFamousSpotsOutput,
} from '@/app/types';


export async function getFamousSpots(
  input: GetFamousSpotsInput
): Promise<GetFamousSpotsOutput> {
  return getFamousSpotsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getFamousSpotsPrompt',
  input: { schema: GetFamousSpotsInputSchema },
  output: { schema: GetFamousSpotsOutputSchema },
  prompt: `You are a travel expert. Given a destination, provide a list of up to 10 famous landmarks or attractions. Only return the names of the places. Do not number the list.

Destination: {{{destination}}}
`,
});

const getFamousSpotsFlow = ai.defineFlow(
  {
    name: 'getFamousSpotsFlow',
    inputSchema: GetFamousSpotsInputSchema,
    outputSchema: GetFamousSpotsOutputSchema,
  },
  async (input) => {
    if (!input.destination) {
      return { spots: [] };
    }
    const { output } = await prompt(input);
    return output!;
  }
);
