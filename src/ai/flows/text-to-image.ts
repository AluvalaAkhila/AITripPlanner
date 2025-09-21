'use server';

/**
 * @fileOverview A flow to generate an image from a text prompt.
 *
 * - textToImage - A function that generates an image.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import {
  TextToImageInputSchema,
  TextToImageOutputSchema,
  type TextToImageInput,
  type TextToImageOutput,
} from '@/app/types';

const textToImageFlow = ai.defineFlow(
  {
    name: 'textToImageFlow',
    inputSchema: TextToImageInputSchema,
    outputSchema: TextToImageOutputSchema,
  },
  async ({ prompt }) => {
    const { media } = await ai.generate({
      model: googleAI.model('imagen-4.0-fast-generate-001'),
      prompt: prompt,
    });

    if (!media || !media.url) {
      throw new Error('Image generation failed.');
    }

    return {
      imageUrl: media.url,
    };
  }
);


export async function textToImage(
  input: TextToImageInput
): Promise<TextToImageOutput> {
  return textToImageFlow(input);
}
