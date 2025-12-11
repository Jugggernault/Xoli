import { z } from '@genkit-ai/core';
import { ai } from './index';
import { updateSummary } from '@/lib/memory';

export const summarizationFlow = ai.defineFlow(
    {
        name: 'summarizationFlow',
        inputSchema: z.object({
            history: z.array(z.object({
                role: z.string(),
                content: z.string(),
            })),
            currentSummary: z.string().optional(),
            conversationId: z.string(),
        }),
        outputSchema: z.string(),
    },
    async ({ history, currentSummary, conversationId }: { history: { role: string, content: string }[], currentSummary?: string, conversationId: string }) => {
        const prompt = `
You are a helpful assistant summarizing a conversation.
Current Summary: ${currentSummary || 'None'}
New Messages:
${history.map((m: { role: string; content: string }) => `${m.role}: ${m.content}`).join('\n')}

Update the summary to include the new information. Keep it concise and focused on key details (user intent, preferences, status).
`;

        const response = await ai.generate({
            model: 'googleai/gemini-1.5-flash',
            prompt: prompt,
            config: {
                maxOutputTokens: 200,
            },
        });

        const newSummary = response.text;

        // Update DB
        await updateSummary(conversationId, newSummary);

        return newSummary;
    }
);
