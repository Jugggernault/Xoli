import { z } from '@genkit-ai/core';
import { ai } from '../index';

// Import Prisma using module approach
import * as prismaModule from '@prisma/client';
const PrismaClient = (prismaModule as unknown as { PrismaClient?: typeof prismaModule.default }).PrismaClient || prismaModule.default;

let prisma: object | null = null;

const getPrisma = async () => {
    if (!prisma) {
        prisma = new PrismaClient();
    }
    return prisma;
};

// Voyage AI configuration
const VOYAGE_API_KEY = process.env.VOYAGE_API_KEY;
const VOYAGE_MODEL = 'voyage-large-2-instruct';

async function generateEmbedding(text: string): Promise<number[]> {
    if (!VOYAGE_API_KEY) {
        throw new Error('VOYAGE_API_KEY is not set');
    }

    const response = await fetch('https://api.voyageai.com/v1/embeddings', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${VOYAGE_API_KEY}`,
        },
        body: JSON.stringify({
            input: [text],
            model: VOYAGE_MODEL,
            input_type: 'document',
        }),
    });

    if (!response.ok) {
        throw new Error(`Voyage AI API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data[0].embedding;
}

export const retrieveDocuments = ai.defineTool(
    {
        name: 'retrieveDocuments',
        description: 'Retrieve relevant documents from the knowledge base based on a query.',
        inputSchema: z.object({
            query: z.string().describe('The search query to find relevant documents.'),
            businessId: z.string().describe('The WhatsApp Business ID of the tenant.'),
            k: z.number().optional().default(3).describe('Number of documents to retrieve.'),
        }),
        outputSchema: z.array(
            z.object({
                content: z.string(),
                score: z.number(),
                metadata: z.record(z.any()),
            })
        ),
    },
    async ({ query, businessId, k }) => {
        try {
            const embedding = await generateEmbedding(query);
            const vectorString = `[${embedding.join(',')}]`;
            
            // Get Prisma client (lazy loaded)
            const prismaClient = await getPrisma();

            // Execute raw SQL for vector search
            // We search in 'document_chunk' table, filtering by 'organization' (via phoneNumberId)
            // Wait, 'document_chunk' has 'organizationId', but we have 'businessId' (phoneNumberId).
            // We need to join with Organization or find Organization first.
            // Actually, my schema has `phoneNumberId` in `Organization`.
            // So I can join `Organization` on `document_chunk.organizationId = Organization.id`.

            const results = await prismaClient.$queryRaw`
        SELECT 
          dc.content, 
          dc.metadata,
          1 - (dc.embedding <=> ${vectorString}::vector) as score
        FROM "document_chunk" dc
        JOIN "organization" o ON dc."organizationId" = o.id
        WHERE o."phoneNumberId" = ${businessId}
        ORDER BY dc.embedding <=> ${vectorString}::vector
        LIMIT ${k}
      `;

            // Cast results to expected type (Prisma returns unknown)
            return (results as unknown as Array<{ content: string; score: number; metadata: Record<string, unknown> }>).map(r => ({
                content: r.content,
                score: r.score,
                metadata: r.metadata,
            }));

        } catch (error) {
            console.error('Retrieval error:', error);
            return [];
        }
    }
);
