'use server';
/**
 * @fileoverview A tool to get the weather forecast.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const getWeatherForecast = ai.defineTool(
  {
    name: 'getWeatherForecast',
    description: 'Returns the weather forecast for a given location and date range.',
    inputSchema: z.object({
      location: z.string().describe('The location to get the weather for.'),
      dates: z.string().describe('The date range for the forecast (e.g., "MM/DD/YYYY-MM/DD/YYYY").'),
    }),
    outputSchema: z.object({
        averageTempC: z.number().describe('The average temperature in Celsius.'),
        averageTempF: z.number().describe('The average temperature in Fahrenheit.'),
        condition: z.string().describe('A brief description of the expected weather condition (e.g., "Sunny", "Partly Cloudy").'),
    }),
  },
  async (input) => {
    // In a real application, this would call a real weather API.
    // For this prototype, we'll return a static sunny forecast.
    console.log(`Getting weather for ${input.location} on ${input.dates}`);
    return {
      averageTempC: 22,
      averageTempF: 72,
      condition: 'Sunny with occasional clouds',
    };
  }
);
