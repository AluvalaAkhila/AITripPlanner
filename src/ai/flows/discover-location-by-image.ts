'use server';
/**
 * @fileOverview Identifies a location from an image.
 *
 * - discoverLocationByImage - A function that takes an image and returns a description of the location.
 * - DiscoverLocationByImageInput - The input type for the discoverLocationByImage function.
 * - DiscoverLocationByImageOutput - The return type for the discoverLocationByImage function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DiscoverLocationByImageInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A photo of a location, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DiscoverLocationByImageInput = z.infer<typeof DiscoverLocationByImageInputSchema>;

const DiscoverLocationByImageOutputSchema = z.object({
  description: z.string().describe('A description of the location, including the name of the place, city, and country. If it is a landmark, provide some history about it.'),
});
export type DiscoverLocationByImageOutput = z.infer<typeof DiscoverLocationByImageOutputSchema>;

export async function discoverLocationByImage(input: DiscoverLocationByImageInput): Promise<DiscoverLocationByImageOutput> {
  return discoverLocationByImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'discoverLocationPrompt',
  input: { schema: DiscoverLocationByImageInputSchema },
  output: { schema: DiscoverLocationByImageOutputSchema },
  prompt: `You are an expert in identifying locations from images. Analyze the provided image and identify the location or landmark.

Provide a description of the location, including its name, city, and country. If it's a famous landmark, include some interesting historical facts.

If you cannot identify the location, say so.

Image: {{media url=imageDataUri}}`,
});

const discoverLocationByImageFlow = ai.defineFlow(
  {
    name: 'discoverLocationByImageFlow',
    inputSchema: DiscoverLocationByImageInputSchema,
    outputSchema: DiscoverLocationByImageOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
