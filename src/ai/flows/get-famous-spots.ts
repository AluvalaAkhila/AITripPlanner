'use server';

/**
 * @fileOverview Provides a list of famous spots for a given location.
 *
 * - getFamousSpots - A function that returns famous spots based on a location.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GetFamousSpotsInputSchema = z.object({
  destination: z.string().describe('The city and country for which to find famous spots.'),
});
export type GetFamousSpotsInput = z.infer<typeof GetFamousSpotsInputSchema>;

const GetFamousSpotsOutputSchema = z.object({
  spots: z.array(z.string()).describe('A list of up to 10 famous landmarks or attractions in the given destination.'),
});
export type GetFamousSpotsOutput = z.infer<typeof GetFamousSpotsOutputSchema>;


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
