import { z } from 'zod';
import { ai } from './index';
import { retrieveDocuments } from './tools/retrieval';

// Define schemas for structured output
const ButtonSchema = z.object({
    type: z.literal('reply'),
    reply: z.object({
        id: z.string(),
        title: z.string(),
    }),
});

const ComponentSchema = z.union([
    z.object({
        type: z.literal('buttons'),
        payload: z.object({
            text: z.string().optional(),
            buttons: z.array(ButtonSchema),
            header: z.string().optional(),
            footer: z.string().optional(),
        }),
    }),
    z.object({
        type: z.literal('contact'),
        payload: z.object({}).optional(),
    }),
    z.object({
        type: z.literal('location'),
        payload: z.object({}).optional(),
    }),
    z.object({
        type: z.literal('flow'),
        payload: z.object({
            flow_id: z.string(),
            flow_token: z.string().optional(),
            text: z.string().optional(),
        }),
    }),
]);

export const AgentOutputSchema = z.object({
    message_text: z.string(),
    components: z.array(ComponentSchema).optional(),
});

export const agentFlow = ai.defineFlow(
    {
        name: 'agentFlow',
        inputSchema: z.object({
            text: z.string(),
            userId: z.string(),
            businessId: z.string(),
            history: z.array(z.object({
                role: z.enum(['user', 'assistant', 'system']),
                content: z.string(),
            })),
            summary: z.string().optional(),
            tenantInfo: z.any(), // Pass tenant info as object
        }),
        outputSchema: AgentOutputSchema,
    },
    async ({ text, userId, businessId, history, summary, tenantInfo }) => {

        // Construct system prompt
        const systemPrompt = `
You are a helpful AI assistant for ${tenantInfo.name || 'our company'}.
Your goal is to assist customers with their inquiries using the provided tools and context.

CONTEXT:
${summary ? `Previous conversation summary: ${summary}` : 'No previous summary.'}

TENANT INFORMATION:
Name: ${tenantInfo.name}
Address: ${tenantInfo.address || 'N/A'}
Contact: ${tenantInfo.contactName || 'Support'} (${tenantInfo.contactPhone || 'N/A'})

INSTRUCTIONS:
1. Use the 'retrieveDocuments' tool to find relevant information about the company's services, pricing, and policies.
2. Always pass the 'businessId' ("${businessId}") to the retrieval tool.
3. Keep your response concise (under 100 words) unless a detailed explanation is required.
4. If you cannot answer a question based on the retrieved documents or general knowledge, politely apologize and offer to escalate to a human agent.
5. To escalate to a human, include a 'contact' component in your response.
6. You can also use 'buttons' to offer choices if appropriate.
7. Be polite, professional, and helpful.

HISTORY:
${history.map(m => `${m.role}: ${m.content}`).join('\n')}
User: ${text}
`;

        // Call the model
        const response = await ai.generate({
            model: 'googleai/gemini-1.5-flash',
            prompt: systemPrompt,
            tools: [retrieveDocuments],
            output: { schema: AgentOutputSchema },
            config: {
                maxOutputTokens: 500, // Limit output length (text + JSON structure)
                temperature: 0.7,
            },
        });

        return response.output;
    }
);
