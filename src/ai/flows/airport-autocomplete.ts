'use server';

/**
 * @fileOverview Provides airport autocomplete suggestions.
 *
 * - airportAutocomplete - A function that returns airport suggestions based on a query.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AirportAutocompleteInputSchema = z.object({
  query: z.string().describe('The partial text for a city or airport code.'),
});
export type AirportAutocompleteInput = z.infer<
  typeof AirportAutocompleteInputSchema
>;

const AirportAutocompleteOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe(
      'A list of airport suggestions in the format "City, Country (CODE)".'
    ),
});
export type AirportAutocompleteOutput = z.infer<
  typeof AirportAutocompleteOutputSchema
>;

export async function airportAutocomplete(
  input: AirportAutocompleteInput
): Promise<AirportAutocompleteOutput> {
  return airportAutocompleteFlow(input);
}

const prompt = ai.definePrompt({
  name: 'airportAutocompletePrompt',
  input: { schema: AirportAutocompleteInputSchema },
  output: { schema: AirportAutocompleteOutputSchema },
  prompt: `You are an airport suggestion service. Given a partial query for a city or airport code, provide a list of up to 5 relevant airport suggestions. Format each suggestion as "City, Country (CODE)". Do not number the list.

Query: {{{query}}}
`,
});

const airportAutocompleteFlow = ai.defineFlow(
  {
    name: 'airportAutocompleteFlow',
    inputSchema: AirportAutocompleteInputSchema,
    outputSchema: AirportAutocompleteOutputSchema,
  },
  async (input) => {
    if (!input.query) {
      return { suggestions: [] };
    }
    const { output } = await prompt(input);
    return output!;
  }
);
