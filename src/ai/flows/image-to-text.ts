
'use server';
/**
 * @fileOverview Extracts text from an image and optionally translates it.
 *
 * - imageToText - A function that takes an image and returns the text found within it.
 * - ImageToTextInput - The input type for the imageToText function.
 * - ImageToTextOutput - The return type for the imageToText function.
 */

import { ai } from '@/ai/genkit';
import {
  ImageToTextInputSchema,
  ImageToTextOutputSchema,
  type ImageToTextInput,
  type ImageToTextOutput,
} from '@/app/types';


export async function imageToText(input: ImageToTextInput): Promise<ImageToTextOutput> {
  return imageToTextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'imageToTextPrompt',
  input: { schema: ImageToTextInputSchema },
  output: { schema: ImageToTextOutputSchema },
  prompt: `You are an expert at extracting text from images (OCR). Analyze the provided image and extract all visible text.

{{#if targetLanguage}}
After extracting the text, translate it to the following language: {{{targetLanguage}}}.
If you cannot extract any text, say so. Do not invent text.
{{else}}
If you cannot extract any text, say so. Do not invent text.
{{/if}}

Image: {{media url=imageDataUri}}`,
});

const imageToTextFlow = ai.defineFlow(
  {
    name: 'imageToTextFlow',
    inputSchema: ImageToTextInputSchema,
    outputSchema: ImageToTextOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
