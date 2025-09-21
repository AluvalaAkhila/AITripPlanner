'use server';

/**
 * @fileOverview A flow to suggest a video prompt based on images.
 *
 * - suggestVideoPrompt - A function that suggests a prompt.
 * - SuggestVideoPromptInput - The input type for the function.
 * - SuggestVideoPromptOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import {
  SuggestVideoPromptInputSchema,
  SuggestVideoPromptOutputSchema,
  type SuggestVideoPromptInput,
  type SuggestVideoPromptOutput,
} from '@/app/types';

const prompt = ai.definePrompt({
  name: 'suggestVideoPrompt',
  input: { schema: SuggestVideoPromptInputSchema },
  output: { schema: SuggestVideoPromptOutputSchema },
  prompt: `You are a creative assistant. Analyze the provided images and suggest a short, creative prompt for generating a video from them. The prompt should describe a potential animation or transition between the images.

Images:
{{#each imageDataUris}}
- {{media url=this}}
{{/each}}
`,
});

const suggestVideoPromptFlow = ai.defineFlow(
  {
    name: 'suggestVideoPromptFlow',
    inputSchema: SuggestVideoPromptInputSchema,
    outputSchema: SuggestVideoPromptOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function suggestVideoPrompt(
  input: SuggestVideoPromptInput
): Promise<SuggestVideoPromptOutput> {
  return suggestVideoPromptFlow(input);
}
