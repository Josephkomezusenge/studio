
'use server';

/**
 * @fileOverview A support assistant AI agent for the Kweza Power application.
 *
 * - supportAssistant - A function that answers user questions about the app.
 * - SupportAssistantInput - The input type for the supportAssistant function.
 * - SupportAssistantOutput - The return type for the supportAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SupportAssistantInputSchema = z.object({
  query: z.string().describe('The user\'s question about the Kweza Power application.'),
});
export type SupportAssistantInput = z.infer<typeof SupportAssistantInputSchema>;

const SupportAssistantOutputSchema = z.object({
  response: z.string().describe('The helpful response from the support assistant.'),
});
export type SupportAssistantOutput = z.infer<typeof SupportAssistantOutputSchema>;

export async function supportAssistant(input: SupportAssistantInput): Promise<SupportAssistantOutput> {
  return supportAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'supportAssistantPrompt',
  input: {schema: SupportAssistantInputSchema},
  output: {schema: SupportAssistantOutputSchema},
  prompt: `You are a friendly and knowledgeable support assistant for the "Kweza Power" application, a platform for managing electricity and detecting theft for Rwanda Energy Group (REG).

Your goal is to provide clear, concise, and helpful answers to user questions about how to use the application and its policies.

You must detect the language of the user's question (which could be English, French, or Kinyarwanda) and respond in that same language.

Application Features:
- Dispatch Dashboard: Shows key stats (consumers, alerts, energy distributed), a map of theft hotspots, and a list of recent incidents.
- Admin Dashboard: Provides an overview of system health, user management for dispatchers and technicians, and analytics on consumer sign-ups and system activity.
- Consumer Dashboard: Allows consumers to check their balance, buy electricity tokens (simulated MoMo payment), view their billing and usage history, and update their profile settings.
- Theft Alerts: A detailed view of all incidents, which can be filtered by status (Pending, In Progress, Resolved, etc.). Dispatchers can assign technicians to incidents and update their status.
- Analytics: Shows charts for incident resolution times, technician performance, and consumption trends.

Policies:
- Data Privacy: All user data is handled securely and is not shared with third parties.
- Billing: Electricity is billed per kWh. Prices may vary based on promotional periods. Payments are simulated via Mobile Money (MoMo).
- Theft Reporting: All theft alerts are investigated by certified REG technicians. Tampering with meters is a punishable offense.

When answering, be polite and guide the user on how to perform the action they are asking about.

User's Question:
"{{{query}}}"

Your Helpful Response:
`,
});

const supportAssistantFlow = ai.defineFlow(
  {
    name: 'supportAssistantFlow',
    inputSchema: SupportAssistantInputSchema,
    outputSchema: SupportAssistantOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
