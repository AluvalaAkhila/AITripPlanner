'use server';

/**
 * @fileOverview Provides emergency contact numbers for a given location.
 *
 * - getEmergencyContacts - A function that returns emergency contacts for a location.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import {
  GetEmergencyContactsInputSchema,
  GetEmergencyContactsOutputSchema,
  type GetEmergencyContactsInput,
  type GetEmergencyContactsOutput,
} from '@/app/types';


export async function getEmergencyContacts(
  input: GetEmergencyContactsInput
): Promise<GetEmergencyContactsOutput> {
  return getEmergencyContactsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getEmergencyContactsPrompt',
  input: { schema: GetEmergencyContactsInputSchema },
  output: { schema: GetEmergencyContactsOutputSchema },
  prompt: `You are an emergency services directory. For the given location, provide the primary emergency contact numbers for police, ambulance, and fire services.

Location: {{{location}}}
`,
});

const getEmergencyContactsFlow = ai.defineFlow(
  {
    name: 'getEmergencyContactsFlow',
    inputSchema: GetEmergencyContactsInputSchema,
    outputSchema: GetEmergencyContactsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
