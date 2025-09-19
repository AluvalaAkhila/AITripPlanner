'use server';

/**
 * @fileOverview Summarizes the pros and cons of multiple itinerary options.
 *
 * - summarizeItineraryOptions - A function that summarizes the itinerary options.
 * - SummarizeItineraryOptionsInput - The input type for the summarizeItineraryOptions function.
 * - SummarizeItineraryOptionsOutput - The return type for the summarizeItineraryOptions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { SummarizeItineraryOptionsInput, SummarizeItineraryOptionsOutput } from '@/app/actions';

const SummarizeItineraryOptionsInputSchema = z.object({
  itineraryOptions: z.array(
    z.string().describe('A possible itinerary option.')
  ).describe('An array of itinerary options to summarize.'),
});


const SummarizeItineraryOptionsOutputSchema = z.object({
  summaries: z.array(
    z.object({
      itinerary: z.string().describe('The itinerary that is being summarized.'),
      pros: z.string().describe('The pros of this itinerary.'),
      cons: z.string().describe('The cons of this itinerary.'),
    })
  ).describe('An array of summaries, one for each itinerary option.'),
});


export async function summarizeItineraryOptions(input: SummarizeItineraryOptionsInput): Promise<SummarizeItineraryOptionsOutput> {
  return summarizeItineraryOptionsFlow(input);
}

const summarizeItineraryOptionsPrompt = ai.definePrompt({
  name: 'summarizeItineraryOptionsPrompt',
  input: {schema: SummarizeItineraryOptionsInputSchema},
  output: {schema: SummarizeItineraryOptionsOutputSchema},
  prompt: `For each itinerary option provided, summarize the pros and cons.

Itinerary Options:
{{#each itineraryOptions}}
  Option {{@index}}: {{{this}}}
{{/each}}

Return the summaries in the requested format.
`,
});

const summarizeItineraryOptionsFlow = ai.defineFlow(
  {
    name: 'summarizeItineraryOptionsFlow',
    inputSchema: SummarizeItineraryOptionsInputSchema,
    outputSchema: SummarizeItineraryOptionsOutputSchema,
  },
  async input => {
    const {output} = await summarizeItineraryOptionsPrompt(input);
    return output!;
  }
);
