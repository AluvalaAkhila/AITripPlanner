'use server';

/**
 * @fileOverview Provides train station autocomplete suggestions.
 *
 * - trainStationAutocomplete - A function that returns train station suggestions based on a query.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TrainStationAutocompleteInputSchema = z.object({
  query: z.string().describe('The partial text for a train station or city.'),
});
export type TrainStationAutocompleteInput = z.infer<
  typeof TrainStationAutocompleteInputSchema
>;

const TrainStationAutocompleteOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe(
      'A list of train station suggestions, including major junctions and city stations.'
    ),
});
export type TrainStationAutocompleteOutput = z.infer<
  typeof TrainStationAutocompleteOutputSchema
>;

export async function trainStationAutocomplete(
  input: TrainStationAutocompleteInput
): Promise<TrainStationAutocompleteOutput> {
  return trainStationAutocompleteFlow(input);
}

const prompt = ai.definePrompt({
  name: 'trainStationAutocompletePrompt',
  input: { schema: TrainStationAutocompleteInputSchema },
  output: { schema: TrainStationAutocompleteOutputSchema },
  prompt: `You are a train station suggestion service. Given a partial query for a city or station, provide a list of up to 5 relevant train station names. The suggestions should be in the format "Station Name, City" or "Junction Name". Do not number the list.

Query: {{{query}}}
`,
});

const trainStationAutocompleteFlow = ai.defineFlow(
  {
    name: 'trainStationAutocompleteFlow',
    inputSchema: TrainStationAutocompleteInputSchema,
    outputSchema: TrainStationAutocompleteOutputSchema,
  },
  async (input) => {
    if (!input.query) {
      return { suggestions: [] };
    }
    const { output } = await prompt(input);
    return output!;
  }
);
