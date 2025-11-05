'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating health status alerts for poultry farms.
 *
 * It includes:
 * - `generateHealthStatusAlerts`:  Function that generates health status alerts based on farm health data.
 * - `HealthStatusAlertsInput`: The input type for the generateHealthStatusAlerts function.
 * - `HealthStatusAlertsOutput`: The output type for the generateHealthStatusAlerts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HealthStatusAlertsInputSchema = z.object({
  farmId: z.string().describe('The ID of the farm to check.'),
  healthLogs: z.string().describe('Recent health logs for the farm in JSON format.'),
});

export type HealthStatusAlertsInput = z.infer<typeof HealthStatusAlertsInputSchema>;

const HealthStatusAlertsOutputSchema = z.object({
  alertMessage: z.string().describe('A message describing any unusual health status.'),
  isAlert: z.boolean().describe('Whether an alert is warranted based on the health logs.'),
});

export type HealthStatusAlertsOutput = z.infer<typeof HealthStatusAlertsOutputSchema>;

export async function generateHealthStatusAlerts(input: HealthStatusAlertsInput): Promise<HealthStatusAlertsOutput> {
  return healthStatusAlertsFlow(input);
}

const healthStatusAlertsPrompt = ai.definePrompt({
  name: 'healthStatusAlertsPrompt',
  input: {schema: HealthStatusAlertsInputSchema},
  output: {schema: HealthStatusAlertsOutputSchema},
  prompt: `You are an AI assistant that analyzes poultry farm health logs and determines if an alert should be raised.

You will receive the farm ID and a JSON formatted string with recent health logs, and set isAlert to true if there is an alert is warranted. If you set isAlert to true, also construct a concise alert message. If there is nothing alarming in the health logs, set isAlert to false and set the alertMessage to an empty string.

Consider these factors when determining if an alert is warranted:
- A sudden increase in mortality rate compared to the farm's historical average.
- The presence of critical health statuses reported in the logs.
- Reports of highly contagious diseases like Newcastle or Gumboro.

Do not make assumptions about historical averages, assume the data provided is all the data available. Use your best judgement.

Farm ID: {{{farmId}}}
Health Logs: {{{healthLogs}}}

Output your repsonse in JSON format:
`, // Keep JSON format instruction here.
});

const healthStatusAlertsFlow = ai.defineFlow(
  {
    name: 'healthStatusAlertsFlow',
    inputSchema: HealthStatusAlertsInputSchema,
    outputSchema: HealthStatusAlertsOutputSchema,
  },
  async input => {
    try {
      JSON.parse(input.healthLogs); // Validate JSON before passing to prompt
    } catch (e) {
      console.error('Invalid JSON passed in as health logs', e);
      return {
        alertMessage: 'Invalid health log format. Please provide valid JSON.',
        isAlert: true, // Consider invalid format as an alert
      };
    }

    const {output} = await healthStatusAlertsPrompt(input);
    return output!;
  }
);
