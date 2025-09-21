'use server';

/**
 * @fileOverview A flow to generate a video from an image and a prompt.
 *
 * - generateVideoFromImage - A function that generates a video.
 * - GenerateVideoFromImageInput - The input type for the function.
 * - GenerateVideoFromImageOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'zod';
import * as fs from 'fs';
import { Readable } from 'stream';

export const GenerateVideoFromImageInputSchema = z.object({
  prompt: z.string().describe('The text prompt to guide video generation.'),
  imageDataUri: z
    .string()
    .describe(
      "The source image for the video, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateVideoFromImageInput = z.infer<
  typeof GenerateVideoFromImageInputSchema
>;

export const GenerateVideoFromImageOutputSchema = z.object({
  videoUrl: z.string().url().describe('A data URI of the generated MP4 video.'),
});

export type GenerateVideoFromImageOutput = z.infer<
  typeof GenerateVideoFromImageOutputSchema
>;

async function toBase64(stream: Readable): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    stream.on('data', (chunk) => chunks.push(chunk));
    stream.on('error', reject);
    stream.on('end', () => resolve(Buffer.concat(chunks).toString('base64')));
  });
}

const generateVideoFlow = ai.defineFlow(
  {
    name: 'generateVideoFromImageFlow',
    inputSchema: GenerateVideoFromImageInputSchema,
    outputSchema: GenerateVideoFromImageOutputSchema,
  },
  async ({ prompt, imageDataUri }) => {
    
    let { operation } = await ai.generate({
      model: googleAI.model('veo-2.0-generate-001'),
      prompt: [
        {
          text: prompt,
        },
        {
          media: {
            url: imageDataUri,
          },
        },
      ],
      config: {
        durationSeconds: 5,
        aspectRatio: '16:9',
        personGeneration: 'allow_adult',
      },
    });

    if (!operation) {
      throw new Error('Expected the model to return an operation');
    }

    // Wait until the operation completes.
    while (!operation.done) {
      console.log('Checking video generation status...');
      operation = await ai.checkOperation(operation);
      // Sleep for 5 seconds before checking again.
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }

    if (operation.error) {
      throw new Error('failed to generate video: ' + operation.error.message);
    }
    
    const video = operation.output?.message?.content.find((p) => !!p.media);
    if (!video || !video.media) {
      throw new Error('Failed to find the generated video');
    }

    const fetch = (await import('node-fetch')).default;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is not set.');
    }
    
    // Add API key before fetching the video.
    const videoDownloadResponse = await fetch(
      `${video.media.url}&key=${apiKey}`
    );
    if (
      !videoDownloadResponse ||
      videoDownloadResponse.status !== 200 ||
      !videoDownloadResponse.body
    ) {
      throw new Error('Failed to fetch video');
    }
    const base64Video = await toBase64(Readable.from(videoDownloadResponse.body));

    return {
        videoUrl: `data:video/mp4;base64,${base64Video}`,
    };
  }
);


export async function generateVideoFromImage(
  input: GenerateVideoFromImageInput
): Promise<GenerateVideoFromImageOutput> {
  return generateVideoFlow(input);
}
