
'use server';

import {
  generatePersonalizedItinerary,
} from '@/ai/flows/generate-personalized-itinerary';
import { z } from 'zod';
import { format } from 'date-fns';

export const formSchema = z.object({
  destination: z.string().min(1, 'Destination is required.'),
  travelDates: z.object(
    {
      from: z.date({ required_error: 'Start date is required.' }),
      to: z.date({ required_error: 'End date is required.' }),
    },
    { required_error: 'Travel dates are required.' }
  ),
  budget: z.coerce.number().min(1, 'Budget must be greater than 0.'),
  travelers: z.coerce.number().min(1, 'At least one traveler is required.'),
  interests: z.array(z.string()).min(1, 'Select at least one interest.'),
});

export type FormSchema = z.infer<typeof formSchema>;

export type ItineraryData = {
  content: string;
  formData: FormSchema;
};

const GeneratePersonalizedItineraryInputSchema = z.object({
  destination: z.string().describe('The desired travel destination.'),
  travelDates: z.string().describe('The travel dates (e.g., MM/DD/YYYY-MM/DD/YYYY).'),
  budget: z.number().describe('The budget for the trip in USD.'),
  interests: z
    .string()
    .describe(
      'A comma-separated list of interests (e.g., history, art, nature, food).'
    ),
});

export type GeneratePersonalizedItineraryInput = z.infer<
  typeof GeneratePersonalizedItineraryInputSchema
>;

const GeneratePersonalizedItineraryOutputSchema = z.object({
  itinerary: z.string().describe('A detailed personalized itinerary.'),
});

export type GeneratePersonalizedItineraryOutput = z.infer<
  typeof GeneratePersonalizedItineraryOutputSchema
>;

const SummarizeItineraryOptionsInputSchema = z.object({
  itineraryOptions: z.array(
    z.string().describe('A possible itinerary option.')
  ).describe('An array of itinerary options to summarize.'),
});
export type SummarizeItineraryOptionsInput = z.infer<typeof SummarizeItineraryOptionsInputSchema>;

const SummarizeItineraryOptionsOutputSchema = z.object({
  summaries: z.array(
    z.object({
      itinerary: z.string().describe('The itinerary that is being summarized.'),
      pros: z.string().describe('The pros of this itinerary.'),
      cons: z.string().describe('The cons of this itinerary.'),
    })
  ).describe('An array of summaries, one for each itinerary option.'),
});
export type SummarizeItineraryOptionsOutput = z.infer<typeof SummarizeItineraryOptionsOutputSchema>;


export async function generateItineraryAction(
  data: unknown
): Promise<{ itinerary?: ItineraryData; formData?: FormSchema; error?: string }> {
  const validatedFields = formSchema.safeParse(data);

  if (!validatedFields.success) {
    const firstError = validatedFields.error.errors[0];
    return { error: `${firstError.path.join('.')}: ${firstError.message}` };
  }

  const { destination, travelDates, budget, interests } = validatedFields.data;

  const aiInput: GeneratePersonalizedItineraryInput = {
    destination,
    travelDates: `${format(travelDates.from, 'MM/dd/yyyy')} - ${format(
      travelDates.to,
      'MM/dd/yyyy'
    )}`,
    budget,
    interests: interests.join(', '),
  };

  try {
    const itinerary = await generatePersonalizedItinerary(aiInput);
    return {
      itinerary: { content: itinerary.itinerary, formData: validatedFields.data },
      formData: validatedFields.data,
    };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to generate itinerary. Please try again later.' };
  }
}
