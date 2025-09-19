'use server';

/**
 * @fileOverview Provides location autocomplete suggestions.
 *
 * - locationAutocomplete - A function that returns location suggestions based on a query.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const LocationAutocompleteInputSchema = z.object({
  query: z.string().describe('The partial text for a location.'),
});
export type LocationAutocompleteInput = z.infer<
  typeof LocationAutocompleteInputSchema
>;

const LocationAutocompleteOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe('A list of location suggestions.'),
});
export type LocationAutocompleteOutput = z.infer<
  typeof LocationAutocompleteOutputSchema
>;

export async function locationAutocomplete(
  input: LocationAutocompleteInput
): Promise<LocationAutocompleteOutput> {
  return locationAutocompleteFlow(input);
}

const prompt = ai.definePrompt({
  name: 'locationAutocompletePrompt',
  input: { schema: LocationAutocompleteInputSchema },
  output: { schema: LocationAutocompleteOutputSchema },
  prompt: `You are a location suggestion service. Given a partial query, provide a list of up to 5 location suggestions in the format "City, State, Country" or "City, Country". Do not number the list.

Query: {{{query}}}
`,
});

const locationAutocompleteFlow = ai.defineFlow(
  {
    name: 'locationAutocompleteFlow',
    inputSchema: LocationAutocompleteInputSchema,
    outputSchema: LocationAutocompleteOutputSchema,
  },
  async (input) => {
    if (!input.query) {
      return { suggestions: [] };
    }
    const { output } = await prompt(input);
    return output!;
  }
);
